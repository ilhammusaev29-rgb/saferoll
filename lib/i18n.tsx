"use client";

// Простой словарь переводов без внешних библиотек: қазақша / русский / English.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Lang = "kk" | "ru" | "en";
export const LANGS: { code: Lang; label: string }[] = [
  { code: "kk", label: "ҚАЗ" },
  { code: "ru", label: "РУС" },
  { code: "en", label: "ENG" },
];

const ru = {
  tagline: "Перекличка при эвакуации: быстро, без бумажных списков",
  back: "На главную",
  loading: "Загрузка…",
  retry: "Повторить",
  "err.config": "Supabase не настроен. Добавьте ключи в .env.local (см. README).",
  "err.load": "Не удалось загрузить данные",

  "home.title": "Перекличка при эвакуации без бумажных списков",
  "home.lead":
    "Учитель отмечает учеников на месте сбора, директор видит всю школу в реальном времени, родитель видит статус своего ребёнка.",
  "role.teacher": "Я учитель",
  "role.teacher.desc": "Отметить класс на месте сбора",
  "role.director": "Я директор",
  "role.director.desc": "Вся школа в реальном времени",
  "role.parent": "Я родитель",
  "role.parent.desc": "Узнать, где ваш ребёнок",
  "start.alarm": "Начать тревогу",
  "start.drill": "Начать учения",
  "start.hint": "Запускает таймер и открывает панель директора",
  "active.alarm": "Идёт тревога",
  "active.drill": "Идут учения",
  "active.open": "Открыть панель директора",
  "demo.reset": "Сбросить демо",
  "demo.reset.confirm": "Точно сбросить? Все отметки и события будут удалены.",
  "demo.reset.yes": "Да, сбросить",
  "demo.reset.no": "Отмена",
  "demo.note": "Демо-версия без входа: роль выбирается на главной. В реальной версии роли защищены авторизацией.",

  "event.alarm": "Тревога",
  "event.drill": "Учения",
  "event.none": "Сейчас тревоги нет",
  "event.none.hint": "Когда начнётся тревога или учения, здесь появится список класса.",
  "event.alarm.ended": "Тревога завершена",
  "event.drill.ended": "Учения завершены",

  "teacher.pickClass": "Выберите свой класс",
  "teacher.students": "Учеников: {n}",
  "teacher.changeClass": "Сменить класс",
  "teacher.room": "Кабинет, где был урок",
  "teacher.room.ph": "например, 305",
  "status.present": "На месте",
  "status.absent": "Отсутствует сегодня",
  "status.missing": "Не найден",
  "teacher.progress": "Отмечено {done} из {total}",
  "teacher.allPresent": "Все неотмеченные: «На месте»",
  "teacher.report": "Класс отчитался",
  "teacher.reported": "Класс отчитался в {time}",
  "teacher.reportedIn": "Время эвакуации класса: {dur}",
  "teacher.confirm.title": "Не отмечено: {n}",
  "teacher.confirm.text": "Они будут записаны как «Не найден». Продолжить?",
  "teacher.confirm.yes": "Да, отчитаться",
  "teacher.confirm.no": "Вернуться к списку",
  "teacher.saveError": "Не удалось сохранить. Попробуйте ещё раз.",

  "dash.title": "Панель директора",
  "dash.total": "Всего учеников",
  "dash.evacuated": "Эвакуировано",
  "dash.absent": "Отсутствуют",
  "dash.missing": "Не найдены",
  "dash.pending": "Ещё не отмечены: {n}",
  "dash.elapsed": "С начала",
  "dash.classes": "Классы",
  "dash.class.waiting": "Не отчитался",
  "dash.class.reported": "Отчитался",
  "dash.class.missing": "Есть ненайденные",
  "dash.missingBlock": "Не найдены",
  "dash.missing.none": "Ненайденных нет",
  "dash.col.name": "Ученик",
  "dash.col.class": "Класс",
  "dash.col.room": "Кабинет",
  "dash.room.unknown": "кабинет не указан",
  "dash.end.alarm": "Завершить тревогу",
  "dash.end.drill": "Завершить учения",
  "dash.end.confirm": "Точно завершить?",
  "dash.idle.title": "Тревоги нет",
  "dash.idle.text": "Запустите тревогу или учения, чтобы начать перекличку.",
  "dash.live": "Онлайн",
  "dash.polling": "Обновление каждые 3 с",
  "dash.reportedAfter": "через {dur}",

  "report.title.drill": "Отчёт об учениях",
  "report.title.alarm": "Итоги тревоги",
  "report.total": "Итоговое время по школе",
  "report.byClass": "Время эвакуации по классам",
  "report.slowest": "Самые медленные классы",
  "report.notReported": "не отчитался",
  "report.stillMissing": "Не найдено на момент завершения: {n}",
  "report.summary": "Эвакуировано: {n} из {total}",

  "parent.title": "Статус вашего ребёнка",
  "parent.enter": "Введите код ученика",
  "parent.hint": "Код выдаёт школа. Для демо: {code}",
  "parent.open": "Показать статус",
  "parent.notFound": "Код не найден. Проверьте и попробуйте ещё раз.",
  "parent.class": "Класс {c}",
  "parent.calm": "Тревоги нет",
  "parent.calm.sub": "Школа работает в обычном режиме.",
  "parent.pending": "Идёт эвакуация. Статус пока не подтверждён",
  "parent.pending.sub": "Учитель ещё не отметил вашего ребёнка. Страница обновится сама.",
  "parent.present": "Эвакуирован, на месте сбора",
  "parent.present.time": "Отмечен в {time}",
  "parent.absent": "Отмечен как отсутствующий сегодня",
  "parent.absent.sub": "Учитель отметил, что ребёнка сегодня нет в школе. Если это не так, срочно свяжитесь со школой.",
  "parent.missing": "Ищем вашего ребёнка",
  "parent.missing.sub":
    "Ребёнок пока не найден на месте сбора. Школа ведёт поиск, страница обновится, как только статус изменится. Свяжитесь со школой.",
  "parent.drill": "Учебная тревога: реальной опасности нет",
  "parent.auto": "Обновляется автоматически",
};

export type Key = keyof typeof ru;
type Dict = Record<Key, string>;

const kk: Dict = {
  tagline: "Эвакуация кезіндегі санақ: жылдам, қағаз тізімсіз",
  back: "Басты бетке",
  loading: "Жүктелуде…",
  retry: "Қайталау",
  "err.config": "Supabase бапталмаған. Кілттерді .env.local файлына қосыңыз (README қараңыз).",
  "err.load": "Деректерді жүктеу мүмкін болмады",

  "home.title": "Эвакуация кезінде қағаз тізімсіз санақ",
  "home.lead":
    "Мұғалім жиналу орнында оқушыларды белгілейді, директор бүкіл мектепті нақты уақытта көреді, ата-ана баласының мәртебесін көреді.",
  "role.teacher": "Мен мұғаліммін",
  "role.teacher.desc": "Сыныпты жиналу орнында белгілеу",
  "role.director": "Мен директормын",
  "role.director.desc": "Бүкіл мектеп нақты уақытта",
  "role.parent": "Мен ата-анамын",
  "role.parent.desc": "Балаңыздың қайда екенін біліңіз",
  "start.alarm": "Дабылды бастау",
  "start.drill": "Жаттығуды бастау",
  "start.hint": "Таймерді қосып, директор панелін ашады",
  "active.alarm": "Дабыл жүріп жатыр",
  "active.drill": "Жаттығу жүріп жатыр",
  "active.open": "Директор панелін ашу",
  "demo.reset": "Демоны тазалау",
  "demo.reset.confirm": "Шынымен тазалау керек пе? Барлық белгілер мен оқиғалар жойылады.",
  "demo.reset.yes": "Иә, тазалау",
  "demo.reset.no": "Бас тарту",
  "demo.note": "Кірусіз демо-нұсқа: рөл басты бетте таңдалады. Нақты нұсқада рөлдер авторизациямен қорғалады.",

  "event.alarm": "Дабыл",
  "event.drill": "Жаттығу",
  "event.none": "Қазір дабыл жоқ",
  "event.none.hint": "Дабыл немесе жаттығу басталғанда, мұнда сынып тізімі пайда болады.",
  "event.alarm.ended": "Дабыл аяқталды",
  "event.drill.ended": "Жаттығу аяқталды",

  "teacher.pickClass": "Сыныбыңызды таңдаңыз",
  "teacher.students": "Оқушылар: {n}",
  "teacher.changeClass": "Сыныпты ауыстыру",
  "teacher.room": "Сабақ өткен кабинет",
  "teacher.room.ph": "мысалы, 305",
  "status.present": "Орнында",
  "status.absent": "Бүгін жоқ",
  "status.missing": "Табылмады",
  "teacher.progress": "Белгіленді: {done} / {total}",
  "teacher.allPresent": "Белгіленбегендердің бәрі: «Орнында»",
  "teacher.report": "Сынып есеп берді",
  "teacher.reported": "Сынып {time} кезінде есеп берді",
  "teacher.reportedIn": "Сыныптың эвакуациялану уақыты: {dur}",
  "teacher.confirm.title": "Белгіленбеген: {n}",
  "teacher.confirm.text": "Олар «Табылмады» деп жазылады. Жалғастырасыз ба?",
  "teacher.confirm.yes": "Иә, есеп беру",
  "teacher.confirm.no": "Тізімге оралу",
  "teacher.saveError": "Сақталмады. Қайта көріңіз.",

  "dash.title": "Директор панелі",
  "dash.total": "Барлық оқушы",
  "dash.evacuated": "Эвакуацияланды",
  "dash.absent": "Жоқтар",
  "dash.missing": "Табылмағандар",
  "dash.pending": "Әлі белгіленбеген: {n}",
  "dash.elapsed": "Басталғаннан бері",
  "dash.classes": "Сыныптар",
  "dash.class.waiting": "Есеп бермеді",
  "dash.class.reported": "Есеп берді",
  "dash.class.missing": "Табылмағандар бар",
  "dash.missingBlock": "Табылмағандар",
  "dash.missing.none": "Табылмағандар жоқ",
  "dash.col.name": "Оқушы",
  "dash.col.class": "Сынып",
  "dash.col.room": "Кабинет",
  "dash.room.unknown": "кабинет көрсетілмеген",
  "dash.end.alarm": "Дабылды аяқтау",
  "dash.end.drill": "Жаттығуды аяқтау",
  "dash.end.confirm": "Шынымен аяқтау керек пе?",
  "dash.idle.title": "Дабыл жоқ",
  "dash.idle.text": "Санақты бастау үшін дабыл немесе жаттығуды іске қосыңыз.",
  "dash.live": "Онлайн",
  "dash.polling": "Әр 3 секунд сайын жаңарады",
  "dash.reportedAfter": "{dur} өткенде",

  "report.title.drill": "Жаттығу есебі",
  "report.title.alarm": "Дабыл қорытындысы",
  "report.total": "Мектеп бойынша жалпы уақыт",
  "report.byClass": "Сыныптар бойынша эвакуациялану уақыты",
  "report.slowest": "Ең баяу сыныптар",
  "report.notReported": "есеп бермеді",
  "report.stillMissing": "Аяқталған кезде табылмаған: {n}",
  "report.summary": "Эвакуацияланды: {n} / {total}",

  "parent.title": "Балаңыздың мәртебесі",
  "parent.enter": "Оқушы кодын енгізіңіз",
  "parent.hint": "Кодты мектеп береді. Демо үшін: {code}",
  "parent.open": "Мәртебені көрсету",
  "parent.notFound": "Код табылмады. Тексеріп, қайта көріңіз.",
  "parent.class": "{c} сынып",
  "parent.calm": "Дабыл жоқ",
  "parent.calm.sub": "Мектеп әдеттегі режимде жұмыс істеп тұр.",
  "parent.pending": "Эвакуация жүріп жатыр. Мәртебе әлі расталмаған",
  "parent.pending.sub": "Мұғалім балаңызды әлі белгілемеді. Бет өзі жаңарады.",
  "parent.present": "Эвакуацияланды, жиналу орнында",
  "parent.present.time": "Белгіленген уақыты: {time}",
  "parent.absent": "Бүгін жоқ деп белгіленді",
  "parent.absent.sub":
    "Мұғалім баланың бүгін мектепте жоқ екенін белгіледі. Олай болмаса, мектеппен дереу байланысыңыз.",
  "parent.missing": "Балаңызды іздеп жатырмыз",
  "parent.missing.sub":
    "Бала жиналу орнында әлі табылған жоқ. Мектеп іздестіру жүргізуде, мәртебе өзгерісімен бет жаңарады. Мектеппен байланысыңыз.",
  "parent.drill": "Оқу дабылы: нақты қауіп жоқ",
  "parent.auto": "Автоматты түрде жаңарады",
};

const en: Dict = {
  tagline: "Evacuation roll call: fast, no paper lists",
  back: "Home",
  loading: "Loading…",
  retry: "Retry",
  "err.config": "Supabase is not configured. Add your keys to .env.local (see README).",
  "err.load": "Could not load data",

  "home.title": "Evacuation roll call without paper lists",
  "home.lead":
    "Teachers check students in at the assembly point, the principal sees the whole school in real time, and parents see their own child's status.",
  "role.teacher": "I'm a teacher",
  "role.teacher.desc": "Check in your class at the assembly point",
  "role.director": "I'm the principal",
  "role.director.desc": "The whole school in real time",
  "role.parent": "I'm a parent",
  "role.parent.desc": "Find out where your child is",
  "start.alarm": "Start alarm",
  "start.drill": "Start drill",
  "start.hint": "Starts the timer and opens the principal's dashboard",
  "active.alarm": "Alarm in progress",
  "active.drill": "Drill in progress",
  "active.open": "Open principal's dashboard",
  "demo.reset": "Reset demo",
  "demo.reset.confirm": "Reset for real? All check-ins and events will be deleted.",
  "demo.reset.yes": "Yes, reset",
  "demo.reset.no": "Cancel",
  "demo.note": "Demo version without login: the role is picked on the home page. A real version needs role-based sign-in.",

  "event.alarm": "Alarm",
  "event.drill": "Drill",
  "event.none": "No alarm right now",
  "event.none.hint": "The class list will appear here when an alarm or a drill starts.",
  "event.alarm.ended": "Alarm ended",
  "event.drill.ended": "Drill ended",

  "teacher.pickClass": "Choose your class",
  "teacher.students": "Students: {n}",
  "teacher.changeClass": "Change class",
  "teacher.room": "Room where the lesson was",
  "teacher.room.ph": "e.g. 305",
  "status.present": "Here",
  "status.absent": "Absent today",
  "status.missing": "Not found",
  "teacher.progress": "Checked {done} of {total}",
  "teacher.allPresent": "All unchecked: “Here”",
  "teacher.report": "Class reported",
  "teacher.reported": "Class reported at {time}",
  "teacher.reportedIn": "Class evacuation time: {dur}",
  "teacher.confirm.title": "Not checked: {n}",
  "teacher.confirm.text": "They will be recorded as “Not found”. Continue?",
  "teacher.confirm.yes": "Yes, report",
  "teacher.confirm.no": "Back to the list",
  "teacher.saveError": "Could not save. Please try again.",

  "dash.title": "Principal's dashboard",
  "dash.total": "Total students",
  "dash.evacuated": "Evacuated",
  "dash.absent": "Absent",
  "dash.missing": "Not found",
  "dash.pending": "Not checked yet: {n}",
  "dash.elapsed": "Elapsed",
  "dash.classes": "Classes",
  "dash.class.waiting": "Not reported",
  "dash.class.reported": "Reported",
  "dash.class.missing": "Students missing",
  "dash.missingBlock": "Not found",
  "dash.missing.none": "Nobody is missing",
  "dash.col.name": "Student",
  "dash.col.class": "Class",
  "dash.col.room": "Room",
  "dash.room.unknown": "room not set",
  "dash.end.alarm": "End alarm",
  "dash.end.drill": "End drill",
  "dash.end.confirm": "End it for real?",
  "dash.idle.title": "No alarm",
  "dash.idle.text": "Start an alarm or a drill to begin the roll call.",
  "dash.live": "Live",
  "dash.polling": "Refreshes every 3 s",
  "dash.reportedAfter": "after {dur}",

  "report.title.drill": "Drill report",
  "report.title.alarm": "Alarm summary",
  "report.total": "Total school evacuation time",
  "report.byClass": "Evacuation time by class",
  "report.slowest": "Slowest classes",
  "report.notReported": "did not report",
  "report.stillMissing": "Not found when it ended: {n}",
  "report.summary": "Evacuated: {n} of {total}",

  "parent.title": "Your child's status",
  "parent.enter": "Enter the student code",
  "parent.hint": "The school gives you the code. For the demo: {code}",
  "parent.open": "Show status",
  "parent.notFound": "Code not found. Check it and try again.",
  "parent.class": "Class {c}",
  "parent.calm": "No alarm",
  "parent.calm.sub": "The school is running as usual.",
  "parent.pending": "Evacuation in progress. Status not confirmed yet",
  "parent.pending.sub": "The teacher has not checked your child in yet. This page updates by itself.",
  "parent.present": "Evacuated, at the assembly point",
  "parent.present.time": "Checked in at {time}",
  "parent.absent": "Marked as absent today",
  "parent.absent.sub":
    "The teacher noted that your child is not at school today. If that is wrong, contact the school right away.",
  "parent.missing": "We are looking for your child",
  "parent.missing.sub":
    "Your child has not been found at the assembly point yet. The school is searching, and this page updates as soon as the status changes. Please contact the school.",
  "parent.drill": "Drill: there is no real danger",
  "parent.auto": "Updates automatically",
};

const dicts: Record<Lang, Dict> = { ru, kk, en };

type Vars = Record<string, string | number>;
type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (key: Key, vars?: Vars) => string };

const LangContext = createContext<Ctx>({ lang: "ru", setLang: () => {}, t: (k) => k });

const STORAGE_KEY = "saferoll.lang";

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ru");

  // язык читаем после гидрации, чтобы не ломать серверный рендер
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved === "kk" || saved === "ru" || saved === "en") setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem(STORAGE_KEY, l);
  }, []);

  const t = useCallback(
    (key: Key, vars?: Vars) => {
      let s = dicts[lang][key] ?? ru[key] ?? key;
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
      return s;
    },
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useT = () => useContext(LangContext);
