-- SafeRoll: схема БД. Выполнить целиком в Supabase -> SQL Editor.
-- Скрипт можно запускать повторно: он пересоздаёт таблицы (данные будут стёрты).

drop table if exists checkins cascade;
drop table if exists events cascade;
drop table if exists students cascade;
drop table if exists classes cascade;
drop table if exists schools cascade;

-- ---------------------------------------------------------------- таблицы

create table schools (
  id   uuid primary key default gen_random_uuid(),
  name text not null
);

create table classes (
  id         uuid primary key default gen_random_uuid(),
  school_id  uuid not null references schools(id) on delete cascade,
  name       text not null,
  sort_order int  not null default 0
);

create table students (
  id          uuid primary key default gen_random_uuid(),
  class_id    uuid not null references classes(id) on delete cascade,
  name        text not null,
  parent_code text not null unique
);
create index students_class_idx on students(class_id);

create table events (
  id         uuid primary key default gen_random_uuid(),
  school_id  uuid not null references schools(id) on delete cascade,
  type       text not null check (type in ('alarm', 'drill')),
  started_at timestamptz not null default now(),
  ended_at   timestamptz
);
-- одновременно может идти только одно событие
create unique index events_one_active on events ((true)) where ended_at is null;

create table checkins (
  id                uuid primary key default gen_random_uuid(),
  event_id          uuid not null references events(id) on delete cascade,
  student_id        uuid not null references students(id) on delete cascade,
  status            text not null check (status in ('present', 'absent', 'missing')),
  room              text,
  checked_at        timestamptz not null default now(),
  class_reported_at timestamptz,
  unique (event_id, student_id)
);
create index checkins_event_idx on checkins(event_id);

-- ------------------------------------------------------------------- RLS
-- Анонимный ключ напрямую читает только checkins и events (нужно для Realtime).
-- Имена учеников и коды родителей напрямую недоступны: только через функции ниже.
-- Любые записи тоже только через функции.

alter table schools  enable row level security;
alter table classes  enable row level security;
alter table students enable row level security;
alter table events   enable row level security;
alter table checkins enable row level security;

create policy "read events"   on events   for select to anon, authenticated using (true);
create policy "read checkins" on checkins for select to anon, authenticated using (true);

grant usage on schema public to anon, authenticated;
revoke all on schools, classes, students, events, checkins from anon, authenticated;
grant select on events, checkins to anon, authenticated;

-- --------------------------------------------------------------- функции
-- Время всегда ставит сервер: таймер и время эвакуации не зависят от часов телефона.

-- Всё состояние одним запросом: событие (активное или последнее завершённое),
-- классы, ученики (без кодов родителей), отметки по событию, серверное время.
create or replace function get_state() returns jsonb
language sql stable security definer set search_path = public as $$
  with ev as (
    select * from events order by (ended_at is null) desc, started_at desc limit 1
  )
  select jsonb_build_object(
    'now',      now(),
    'event',    (select to_jsonb(ev) from ev),
    'classes',  coalesce((select jsonb_agg(
                  jsonb_build_object('id', c.id, 'name', c.name) order by c.sort_order, c.name)
                  from classes c), '[]'::jsonb),
    'students', coalesce((select jsonb_agg(
                  jsonb_build_object('id', s.id, 'name', s.name, 'class_id', s.class_id) order by s.name)
                  from students s), '[]'::jsonb),
    'checkins', coalesce((select jsonb_agg(jsonb_build_object(
                  'student_id', k.student_id, 'status', k.status, 'room', k.room,
                  'checked_at', k.checked_at, 'class_reported_at', k.class_reported_at))
                  from checkins k where k.event_id = (select id from ev)), '[]'::jsonb)
  );
$$;

-- Начать тревогу / учения. Если событие уже идёт, возвращает его.
create or replace function start_event(p_type text) returns events
language plpgsql security definer set search_path = public as $$
declare ev events;
begin
  if p_type not in ('alarm', 'drill') then
    raise exception 'bad type';
  end if;
  select * into ev from events where ended_at is null limit 1;
  if found then
    return ev;
  end if;
  insert into events (school_id, type)
    values ((select id from schools order by name limit 1), p_type)
    returning * into ev;
  return ev;
end $$;

-- Завершить текущее событие.
create or replace function end_event() returns void
language sql security definer set search_path = public as $$
  update events set ended_at = now() where ended_at is null;
$$;

-- Отметить ученика (учитель). Комнату передаём вместе с отметкой.
create or replace function mark_student(p_student uuid, p_status text, p_room text default null)
returns void
language plpgsql security definer set search_path = public as $$
declare ev_id uuid;
begin
  if p_status not in ('present', 'absent', 'missing') then
    raise exception 'bad status';
  end if;
  select id into ev_id from events where ended_at is null limit 1;
  if ev_id is null then
    raise exception 'no active event';
  end if;
  insert into checkins (event_id, student_id, status, room)
    values (ev_id, p_student, p_status, nullif(trim(p_room), ''))
  on conflict (event_id, student_id) do update
    set status     = excluded.status,
        checked_at = now(),
        room       = coalesce(excluded.room, checkins.room);
end $$;

-- Быстро отметить «На месте» всех неотмеченных учеников класса.
create or replace function mark_class_present(p_class uuid, p_room text default null)
returns void
language plpgsql security definer set search_path = public as $$
declare ev_id uuid;
begin
  select id into ev_id from events where ended_at is null limit 1;
  if ev_id is null then
    raise exception 'no active event';
  end if;
  insert into checkins (event_id, student_id, status, room)
    select ev_id, s.id, 'present', nullif(trim(p_room), '')
    from students s where s.class_id = p_class
  on conflict (event_id, student_id) do nothing;
end $$;

-- Записать кабинет, где был урок, во все отметки класса.
create or replace function set_class_room(p_class uuid, p_room text) returns void
language plpgsql security definer set search_path = public as $$
declare ev_id uuid;
begin
  select id into ev_id from events where ended_at is null limit 1;
  if ev_id is null then
    return;
  end if;
  update checkins set room = nullif(trim(p_room), '')
    where event_id = ev_id
      and student_id in (select id from students where class_id = p_class);
end $$;

-- «Класс отчитался»: неотмеченные ученики считаются «Не найден»,
-- всем отметкам класса ставится время отчёта (первое отчётное время сохраняется).
create or replace function report_class(p_class uuid, p_room text default null)
returns timestamptz
language plpgsql security definer set search_path = public as $$
declare ev_id uuid; t timestamptz := now();
begin
  select id into ev_id from events where ended_at is null limit 1;
  if ev_id is null then
    raise exception 'no active event';
  end if;
  insert into checkins (event_id, student_id, status, room)
    select ev_id, s.id, 'missing', nullif(trim(p_room), '')
    from students s where s.class_id = p_class
  on conflict (event_id, student_id) do nothing;

  update checkins
    set class_reported_at = coalesce(class_reported_at, t),
        room = coalesce(nullif(trim(p_room), ''), room)
    where event_id = ev_id
      and student_id in (select id from students where class_id = p_class);
  return t;
end $$;

-- Статус одного ребёнка по коду родителя. Данных о других детях не отдаёт.
create or replace function parent_status(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare st students; cl text; ev events; ck checkins;
begin
  select * into st from students where parent_code = upper(trim(p_code));
  if not found then
    return null;
  end if;
  select name into cl from classes where id = st.class_id;
  select * into ev from events order by (ended_at is null) desc, started_at desc limit 1;
  if found then
    select * into ck from checkins where event_id = ev.id and student_id = st.id;
  end if;
  return jsonb_build_object(
    'now',        now(),
    'name',       st.name,
    'class_name', cl,
    'event',      case when ev.id is null then null else
                    jsonb_build_object('type', ev.type, 'started_at', ev.started_at, 'ended_at', ev.ended_at) end,
    'status',     case when ck.id is null then null else ck.status end,
    'checked_at', case when ck.id is null then null else ck.checked_at end,
    'reported',   case when ck.id is null then false else ck.class_reported_at is not null end
  );
end $$;

-- «Сбросить демо»: удаляет все события и отметки, чтобы показать сценарий заново.
create or replace function reset_demo() returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from checkins where true;
  delete from events where true;
end $$;

grant execute on function
  get_state(), start_event(text), end_event(), mark_student(uuid, text, text),
  mark_class_present(uuid, text), set_class_room(uuid, text), report_class(uuid, text),
  parent_status(text), reset_demo()
to anon, authenticated;

-- ------------------------------------------------------------- Realtime
do $$
begin
  begin
    alter publication supabase_realtime add table public.checkins;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.events;
  exception when duplicate_object then null;
  end;
end $$;
