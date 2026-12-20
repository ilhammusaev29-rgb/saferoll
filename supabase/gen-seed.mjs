// Генератор supabase/seed.sql. Запуск: node supabase/gen-seed.mjs
// Данные полностью вымышленные. Генератор детерминированный: коды родителей всегда одни и те же.
import { writeFileSync } from "node:fs";

const boysKz = ["Алихан", "Нурбек", "Ерлан", "Данияр", "Арман", "Темирлан", "Мирас", "Расул", "Бексултан", "Аслан", "Диас", "Санжар", "Адиль", "Ермек", "Жандос"];
const girlsKz = ["Айгерим", "Томирис", "Амина", "Дана", "Аружан", "Малика", "Меруерт", "Акерке", "Раушан", "Алия", "Жанель", "Аяулым", "Мадина", "Айым", "Зарина"];
const boysRu = ["Артём", "Максим", "Иван", "Дмитрий", "Никита", "Егор", "Кирилл", "Андрей", "Михаил", "Роман"];
const girlsRu = ["Анастасия", "Мария", "Полина", "София", "Елизавета", "Виктория", "Ксения", "Дарья", "Анна", "Алиса"];
// фамилии: [мужская, женская]
const surKz = [["Сейткалиев", "Сейткалиева"], ["Нургалиев", "Нургалиева"], ["Жумабаев", "Жумабаева"], ["Касымов", "Касымова"], ["Оспанов", "Оспанова"], ["Бекенов", "Бекенова"], ["Тулегенов", "Тулегенова"], ["Амиров", "Амирова"], ["Ахметов", "Ахметова"], ["Омаров", "Омарова"], ["Садыков", "Садыкова"], ["Абдрахманов", "Абдрахманова"], ["Даулетов", "Даулетова"], ["Серикбаев", "Серикбаева"]];
const surRu = [["Иванов", "Иванова"], ["Смирнов", "Смирнова"], ["Кузнецов", "Кузнецова"], ["Соколов", "Соколова"], ["Лебедев", "Лебедева"], ["Новиков", "Новикова"], ["Морозов", "Морозова"], ["Волков", "Волкова"], ["Орлов", "Орлова"], ["Захаров", "Захарова"], ["Фёдоров", "Фёдорова"], ["Крылов", "Крылова"]];

// простой детерминированный генератор случайных чисел
let seed = 20260124;
function rnd() {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = (a) => a[Math.floor(rnd() * a.length)];

const classes = [["9А", 17], ["9Б", 18], ["10А", 16], ["10Б", 19], ["11А", 17], ["11Б", 16]];
const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const codes = new Set();
const names = new Set();
const code = () => {
  for (;;) {
    let c = "";
    for (let i = 0; i < 6; i++) c += alphabet[Math.floor(rnd() * alphabet.length)];
    if (!codes.has(c)) { codes.add(c); return c; }
  }
};

const rows = [];
for (const [cls, n] of classes) {
  let i = 0;
  while (i < n) {
    const kz = rnd() < 0.6;
    const girl = rnd() < 0.5;
    const first = pick(kz ? (girl ? girlsKz : boysKz) : (girl ? girlsRu : boysRu));
    const sur = pick(rnd() < 0.7 ? (kz ? surKz : surRu) : (kz ? surRu : surKz))[girl ? 1 : 0];
    const full = `${sur} ${first}`;
    if (names.has(full)) continue;
    names.add(full);
    rows.push([cls, full, code()]);
    i++;
  }
}

const q = (s) => `'${s.replace(/'/g, "''")}'`;
let sql = `-- SafeRoll: демо-данные (сгенерировано supabase/gen-seed.mjs). Все имена вымышленные.
-- Выполнить в Supabase -> SQL Editor ПОСЛЕ schema.sql.

truncate schools cascade;

insert into schools (id, name) values ('00000000-0000-0000-0000-000000000001', 'Школа-гимназия №42 (демо)');

insert into classes (school_id, name, sort_order) values
${classes.map(([c], i) => `  ('00000000-0000-0000-0000-000000000001', ${q(c)}, ${i + 1})`).join(",\n")};

insert into students (class_id, name, parent_code)
select c.id, v.name, v.code
from (values
${rows.map(([c, n, k]) => `  (${q(c)}, ${q(n)}, ${q(k)})`).join(",\n")}
) as v(cls, name, code)
join classes c on c.name = v.cls;
`;
writeFileSync(new URL("./seed.sql", import.meta.url), sql);
console.log(`students: ${rows.length}`);
for (const [cls] of classes) {
  const r = rows.find((x) => x[0] === cls);
  console.log(cls, r[1], r[2]);
}
