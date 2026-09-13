import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

const CATEGORIES = [
  { id: 'all', label: 'Все направления', icon: 'grid_view' },
  { id: 'it', label: 'Программирование & IT', icon: 'terminal' },
  { id: 'design', label: 'Дизайн & UX', icon: 'palette' },
  { id: 'languages', label: 'Английский & Языки', icon: 'translate' },
  { id: 'school', label: 'Школа & ОГЭ/ЕГЭ', icon: 'school' },
  { id: 'productivity', label: 'Личная продуктивность', icon: 'bolt' },
];

const LEVELS = ['Все уровни', 'Для начинающих', 'Продолжающий', 'Продвинутый'];

const COURSES = [
  {
    id: 1,
    category: 'it',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCYddZU2eujrJ2a7nxUhatqzEXefQNnE422pwzWd2Y2CH3s-DKcp7CzZNinWnrNBbdqN_ufANTGZ2Bm7mxmu8FIkoGTZEsHA6cxXQBFon2cjSM6Uf-hw1recdjdCDo2NdKqMnNZ43EYgKcktO5mxWtACLa-UnCOx7sXTrpOzURonMWXd_f1GQrXYxrsiaea-8uSXmbUmcxBkfoWhiWcK9hW-gHQuOJm7sovgLr-D4R8eI9zvFF9TYxY6g',
    badge: 'IT & Разработка',
    duration: '4 месяца • 40 уроков',
    level: 'Для начинающих',
    rating: '4.9',
    reviews: 420,
    title: 'Python с нуля до Junior: веб и алгоритмы',
    desc: 'Основы синтаксиса, структуры данных, алгоритмы и создание первых Telegram-ботов и web-приложений.',
    pillIcon: 'military_tech',
    pillLabel: 'Бейдж курса',
    pillValue: '«Код без лени»',
    xp: '+1 200 XP',
    xpColor: 'text-tertiary-container',
    price: '3 490 ₽',
    priceNote: '7 дней бесплатно',
  },
  {
    id: 2,
    category: 'it',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDom4af70o-XtlQwPP_pVCXZm2tmxmlrE40hvEaHZxnPfgVXC-LSuMpyTVtqit8pD7kM6rMhSLh9Wa5vN40AkoYylSx16R2R7st0Fo20tBdzdNkgfXZ6fEli2RkEvwCQmwo_ayiHA-IhTNYLUdwVOzEA8EXfz8ht3W6q89OoK3aQeL66Mo6_6ByrDRKSN-a_AxqUkZDbJcui1U7-TBlwRkqu9QQ2jZ3T8h1dD1-VE7tfhwLw-fvTf1F6g',
    badge: 'Веб-дизайн & Код',
    duration: '5 месяцев • 52 урока',
    level: 'Для новичков',
    rating: '4.85',
    reviews: 310,
    title: 'Веб-разработка: HTML, CSS, JavaScript и React',
    desc: 'Верстка современных адаптивных сайтов, интерактивность на JS и разработка приложений на React.',
    pillIcon: 'folder_special',
    pillLabel: 'Результат курса',
    pillValue: 'Портфолио из 4 проектов',
    xp: '+1 500 XP',
    xpColor: 'text-primary',
    price: '3 990 ₽',
    priceNote: 'Тестовый доступ 0 ₽',
  },
  {
    id: 3,
    category: 'languages',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuA88nCVda3OUXzeLRK_vSXH7486v_-64El4nd121T9GuSPBljTO79BBcFKBjJOEUAaFzB0hUU6tZDuYxq84iqpsB4T2FVP06dcJJj3Osn6f3hHF9-LWDe3KFSqf24styItIwG0W2QZUu1la2H6uVsQ-zoj0K6kMiUhC_RyI5MJ_rqphnbS2sQ5SN7W3Ny6c3V9gPTccYg1p202xqR0MoLCLnrFBYmK-S7NMleusunyKBVurfQ03UNSeEA',
    badge: 'Иностранные языки',
    duration: '3 месяца • 36 уроков',
    level: 'Средний (B1–B2)',
    rating: '4.95',
    reviews: 580,
    title: 'Разговорный английский: преодолей языковой барьер',
    desc: 'Практика живой речи в разговорных клубах с носителями, разбор сериалов и снятие страха ошибок.',
    pillIcon: 'record_voice_over',
    pillLabel: 'Формат',
    pillValue: 'Спикинг-клубы 2 раза в нед.',
    xp: '+950 XP',
    xpColor: 'text-tertiary-container',
    price: '2 990 ₽',
    priceNote: 'Пробный урок 0 ₽',
  },
  {
    id: 4,
    category: 'design',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAMBquLooHdigSOmDD32trEe9NffQ5VJ2tCV_8ZUZ2633geBXNJDJe_pcD7S4rfjbFwpm9TWKwd8bnDwgT1QBYVwKS34MVyjP_hPKV2XFCxUTZMk0GxzuLNjg9Lpd0pGGoSEuiwudzYvnqcSR3vBVhx5Wf53GyNfiweXVh9S55HA9uECzGYGI13DfEuSK5saO5_6ghbDMTV0iobExlqNJjbGwmyHM5CPhRWH7q_Urke1fONMFmYoVf1vw',
    badge: 'Дизайн',
    duration: '3.5 месяца • 32 урока',
    level: 'С нуля',
    rating: '4.80',
    reviews: 190,
    title: 'UI/UX дизайн интерфейсов в Figma',
    desc: 'Создание дизайн-систем, мобильных приложений и веб-сервисов с реальной проверкой арт-директором.',
    pillIcon: 'rate_review',
    pillLabel: 'Обратная связь',
    pillValue: 'Разборы арт-директора',
    xp: '+1 100 XP',
    xpColor: 'text-primary',
    price: '3 200 ₽',
    priceNote: 'Рассрочка 0%',
  },
  {
    id: 5,
    category: 'school',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCYHoZAn0-uEdq5SmFvxnhqO8dj7mnZUFmSx-HM5RuMMQuRny9ovY0PBH1fdGtHHM4RgnZDMIB-yJTeaSe40NJlKbDWOoAI7pa1CWFquiJ2mnc0DSfTw7USjZ5uIb8lZRlBa0PX1FPLWXJHgFAl7S5Bo-19jjdqA6YOwc-eH2JXRhUuqOfsAqcKohM0irKkEo1tlMpC4zsuxe_r6-BEsetgzGxtxUfgA5c5gxGepu4CJ13St17bIBQLfw',
    badge: 'Экзамены',
    duration: '8 месяцев • 72 урока',
    level: '9–11 класс',
    rating: '4.90',
    reviews: 740,
    title: 'Подготовка к ОГЭ и ЕГЭ: Математика на максимум',
    desc: 'Разбор сложных задач второй части, интерактивные тренажеры и персональный ментор-куратор.',
    pillIcon: 'psychology',
    pillLabel: 'Куратор',
    pillValue: 'Персональный наставник',
    xp: 'Цель 85+ баллов',
    xpColor: 'text-tertiary-container',
    price: '2 790 ₽',
    priceNote: 'Гарантия результата',
  },
  {
    id: 6,
    category: 'productivity',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCDPwcWXWg-vMGEakBnAeAoca3AUhYf7M6jO6jDj-vNvt5UeDkuED6v7ddc3jXlXbQ1UUOX4oUCXT5dOMI0TrmDIn8M-HNSxGlfQOsq8kCRxnv9MRzG74zTbhOJedjIJm6-qSoMWRljDcqywxs-qVz3W46AYO87BZx1HYSMzcspT2f-NnrmCxizbBFYPakOJgmiJy6CO5GFjJcaUuPj7Vo9_vRe4SXmlV6aQfI88eF2M9BYa-xTwiYB6w',
    badge: 'Продуктивность & Soft Skills',
    duration: '3 недели • 15 микро-уроков',
    level: 'Для всех',
    rating: '4.92',
    reviews: 350,
    title: 'Тайм-менеджмент и фокус: победа над прокрастинацией',
    desc: 'Научно доказанные методики распределения внимания, борьба с цифровой усталостью и выстраивание привычек.',
    pillIcon: 'self_improvement',
    pillLabel: 'Методология',
    pillValue: 'Анти-прокрастинация',
    xp: '+600 XP',
    xpColor: 'text-tertiary-container',
    price: '990 ₽',
    priceNote: 'Входит в тариф Pro',
  },
];

const FAQ = [
  {
    icon: 'timer',
    iconBg: 'bg-surface-container-high',
    iconColor: 'text-primary',
    question: 'Как проходят занятия?',
    answer:
      'Все курсы разбиты на микро-уроки по 15 минут в день. Вы смотрите наглядные видео, проходите интерактивные тренажеры и закрепляете материал на реальных практических заданиях.',
    footIcon: 'check_circle',
    footColor: 'text-primary',
    footText: 'Учитесь в комфортном ритме',
  },
  {
    icon: 'workspace_premium',
    iconBg: 'bg-tertiary-fixed',
    iconColor: 'text-tertiary',
    question: 'Выдаётся ли сертификат?',
    answer:
      'Да, после успешного прохождения всех модулей и финального проекта вы получаете именной цифровой сертификат с уникальным ID для портфолио и резюме на HeadHunter или LinkedIn.',
    footIcon: 'verified_user',
    footColor: 'text-tertiary',
    footText: 'Официальное подтверждение',
  },
  {
    icon: 'replay',
    iconBg: 'bg-surface-container-high',
    iconColor: 'text-primary',
    question: 'Можно ли вернуть деньги?',
    answer:
      'Мы уверены в качестве наших программ. Если курс вам не подойдет, вы можете запросить полный возврат средств в течение первых 14 дней с момента оплаты — без лишних вопросов и анкет.',
    footIcon: 'shield',
    footColor: 'text-primary',
    footText: '14 дней 100% гарантии',
  },
];

export default function Courses() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeLevel, setActiveLevel] = useState(LEVELS[0]);
  const [sort, setSort] = useState('popular');
  const [query, setQuery] = useState('');

  const filteredCourses = useMemo(() => {
    let list = COURSES;
    if (activeCategory !== 'all') {
      list = list.filter((c) => c.category === activeCategory);
    }
    if (activeLevel !== LEVELS[0]) {
      list = list.filter((c) => c.level.toLowerCase().includes(activeLevel.toLowerCase().split(' ')[0]));
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter((c) => c.title.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q));
    }
    if (sort === 'rating') {
      list = [...list].sort((a, b) => Number(b.rating) - Number(a.rating));
    } else if (sort === 'new') {
      list = [...list].sort((a, b) => b.id - a.id);
    }
    return list;
  }, [activeCategory, activeLevel, sort, query]);

  return (
    <main className="w-full pt-20 bg-surface min-h-[calc(100vh-140px)]">
      <div className="flex flex-col w-full">
        <div className="w-full relative overflow-hidden">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[780px] h-[360px] bg-gradient-to-b from-primary-fixed-dim/40 via-surface-container-high/30 to-transparent blur-3xl pointer-events-none rounded-full" />

          <section className="relative max-w-[1280px] w-full mx-auto px-gutter pt-space-xl pb-space-lg">
            <div className="flex items-center gap-space-xs text-on-surface-variant mb-space-sm">
              <Link className="font-label-md text-label-md hover:text-primary transition-colors flex items-center gap-1" to="/">
                <span className="material-symbols-outlined text-[16px]">home</span>
                Главная
              </Link>
              <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
              <span className="font-label-md text-label-md text-primary font-semibold">Каталог курсов</span>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded-full bg-surface-container-high text-primary mb-space-xs">
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                  <span className="font-label-caps text-label-caps uppercase tracking-wider">Европейский стандарт EdTech</span>
                </div>
                <h1 className="font-display-lg text-display-lg-mobile lg:text-display-lg text-on-surface tracking-tight">
                  Каталог курсов
                </h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant mt-space-xs max-w-2xl leading-relaxed">
                  Осваивайте востребованные навыки в IT, языках и школьной программе через геймификацию и микро-уроки
                  без выгорания.
                </p>
              </div>

              <div className="w-full lg:w-[420px]">
                <form className="relative flex items-center" onSubmit={(e) => e.preventDefault()}>
                  <div className="relative w-full">
                    <span className="material-symbols-outlined absolute left-space-md top-1/2 -translate-y-1/2 text-outline pointer-events-none">
                      search
                    </span>
                    <input
                      className="w-full h-12 pl-12 pr-28 rounded-xl bg-surface-container-lowest text-on-surface placeholder:text-outline font-body-md text-body-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:bg-surface transition-all"
                      placeholder="Чему хотите научиться?"
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                    <button
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 px-space-md bg-primary text-on-primary font-label-lg text-label-lg rounded-lg hover:bg-secondary transition-all flex items-center gap-1 shadow-sm active:scale-95"
                      type="submit"
                    >
                      <span>Найти</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <div className="mt-space-xl flex items-center gap-space-xs overflow-x-auto pb-space-xs">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex items-center gap-2 px-space-md py-2.5 rounded-full font-label-lg text-label-lg transition-all whitespace-nowrap ${
                    activeCategory === cat.id
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">{cat.icon}</span>
                  {cat.label}
                </button>
              ))}
            </div>
          </section>
        </div>

        <main className="max-w-[1280px] w-full mx-auto px-gutter pb-space-3xl">
          <div className="w-full bg-surface-container-lowest rounded-2xl p-space-md shadow-sm mb-space-xl flex flex-col md:flex-row md:items-center justify-between gap-space-md">
            <div className="flex items-center gap-space-xs flex-wrap">
              <span className="font-label-md text-label-md text-on-surface-variant mr-space-xs">Уровень:</span>
              <div className="inline-flex p-1 bg-surface-container-low rounded-xl">
                {LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setActiveLevel(level)}
                    className={`px-space-md py-1.5 rounded-lg font-label-md text-label-md transition-colors ${
                      activeLevel === level
                        ? 'bg-surface-container-lowest text-primary shadow-xs font-semibold'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between md:justify-end gap-space-lg">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Найдено <strong className="text-on-surface font-semibold">{filteredCourses.length} курса</strong>
              </span>
              <div className="relative inline-flex items-center">
                <label className="sr-only" htmlFor="sort-select">
                  Сортировка
                </label>
                <div className="flex items-center gap-2 bg-surface-container-low px-space-md py-2 rounded-xl text-on-surface cursor-pointer hover:bg-surface-container transition-colors">
                  <span className="material-symbols-outlined text-[18px] text-outline">swap_vert</span>
                  <select
                    className="bg-transparent font-label-lg text-label-lg text-on-surface focus:outline-none cursor-pointer pr-2"
                    id="sort-select"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    <option value="popular">По популярности</option>
                    <option value="rating">По рейтингу</option>
                    <option value="new">Сначала новые</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg">
            {filteredCourses.map((course) => (
              <article
                key={course.id}
                className="flex flex-col bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 group"
              >
                <div className="relative h-48 w-full overflow-hidden bg-surface-container">
                  <img
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    src={course.image}
                    alt={course.title}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-on-surface/80 via-on-surface/20 to-transparent" />
                  <div className="absolute top-space-md left-space-md flex items-center gap-2">
                    <span className="px-space-sm py-1 rounded-full bg-surface-container-lowest/90 backdrop-blur-md text-primary font-label-md text-label-md shadow-xs">
                      {course.badge}
                    </span>
                  </div>
                  <div className="absolute bottom-space-md left-space-md right-space-md flex items-center justify-between text-surface-container-lowest">
                    <span className="font-label-md text-label-md flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-tertiary-fixed">schedule</span>
                      {course.duration}
                    </span>
                    <span className="font-label-md text-label-md px-2 py-0.5 rounded bg-surface-container-lowest/20 backdrop-blur-sm">
                      {course.level}
                    </span>
                  </div>
                </div>

                <div className="flex-1 p-space-lg flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-space-2xs">
                      <div className="flex items-center gap-1 text-tertiary">
                        <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                          star
                        </span>
                        <span className="font-title-md text-title-md font-bold text-on-surface">{course.rating}</span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">({course.reviews} отзывов)</span>
                      </div>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-xs line-clamp-2">
                      {course.desc}
                    </p>
                    <div className="mt-space-md p-space-sm rounded-xl bg-surface-container-low flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-tertiary-fixed text-tertiary flex items-center justify-center">
                          <span className="material-symbols-outlined text-[16px]">{course.pillIcon}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">
                            {course.pillLabel}
                          </span>
                          <span className="font-label-md text-label-md font-semibold text-on-surface">{course.pillValue}</span>
                        </div>
                      </div>
                      <span className={`font-label-md text-label-md font-bold ${course.xpColor} bg-tertiary-fixed/60 px-2 py-1 rounded-md`}>
                        {course.xp}
                      </span>
                    </div>
                  </div>

                  <div className="mt-space-lg pt-space-md flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="font-label-caps text-label-caps uppercase text-outline">Стоимость</span>
                      <div className="flex items-baseline gap-1">
                        <span className="font-headline-sm text-headline-sm text-on-surface font-bold">{course.price}</span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">/мес</span>
                      </div>
                      <span className="font-label-md text-label-md text-primary font-medium">{course.priceNote}</span>
                    </div>
                    <Link
                      className="px-space-md py-2.5 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg hover:bg-secondary transition-all active:scale-95 shadow-xs flex items-center gap-1.5"
                      to="/register"
                    >
                      <span>Начать</span>
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}

            {filteredCourses.length === 0 && (
              <div className="col-span-full text-center py-space-xl text-on-surface-variant font-body-md text-body-md">
                По вашему запросу ничего не найдено. Попробуйте изменить фильтры.
              </div>
            )}
          </div>

          <section className="mt-space-3xl relative rounded-3xl overflow-hidden bg-gradient-to-r from-primary via-secondary to-primary-container p-space-xl md:p-space-2xl text-on-primary shadow-lg">
            <div className="absolute -right-16 -top-16 w-80 h-80 bg-white/10 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute right-10 bottom-0 opacity-10 pointer-events-none hidden lg:block">
              <span className="material-symbols-outlined text-[240px]">auto_stories</span>
            </div>
            <div className="relative z-10 max-w-2xl flex flex-col items-start gap-space-md">
              <div className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full bg-white/15 text-white backdrop-blur-md">
                <span className="material-symbols-outlined text-[16px]">lightbulb</span>
                <span className="font-label-caps text-label-caps uppercase tracking-wider">Индивидуальный трек</span>
              </div>
              <h2 className="font-headline-xl text-headline-xl text-on-primary font-bold leading-tight">
                Не знаете, с чего начать свой путь?
              </h2>
              <p className="font-body-lg text-body-lg text-white/90 leading-relaxed">
                Пройдите короткий 3-минутный тест на определение склонностей и получите персональный план обучения со
                скидкой 20% на первую программу.
              </p>
              <div className="flex flex-wrap items-center gap-space-md pt-space-xs">
                <button
                  type="button"
                  className="px-space-xl py-3.5 rounded-xl bg-surface-container-lowest text-primary font-label-lg text-label-lg font-bold hover:bg-surface-container-high transition-all shadow-md active:scale-95 flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[20px]">assignment</span>
                  <span>Пройти тест профориентации</span>
                </button>
                <span className="font-label-md text-label-md text-white/80 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">timelapse</span>
                  Займет не более 3 минут
                </span>
              </div>
            </div>
          </section>

          <section className="mt-space-3xl">
            <div className="text-center max-w-xl mx-auto mb-space-xl">
              <span className="font-label-caps text-label-caps text-primary uppercase tracking-wider">Частые вопросы</span>
              <h2 className="font-headline-lg text-headline-lg text-on-surface mt-1">Все, что нужно знать перед стартом</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
              {FAQ.map((item) => (
                <div key={item.question} className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between">
                  <div>
                    <div className={`w-12 h-12 rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center mb-space-md`}>
                      <span className="material-symbols-outlined text-[24px]">{item.icon}</span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface mb-space-xs">{item.question}</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{item.answer}</p>
                  </div>
                  <div className={`mt-space-md pt-space-md flex items-center gap-2 ${item.footColor} font-label-md text-label-md`}>
                    <span className="material-symbols-outlined text-[18px]">{item.footIcon}</span>
                    <span>{item.footText}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </main>
  );
}
