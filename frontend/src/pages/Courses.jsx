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
    xpVariant: 'course-card__xp--tertiary',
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
    xpVariant: 'course-card__xp--primary',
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
    xpVariant: 'course-card__xp--tertiary',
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
    xpVariant: 'course-card__xp--primary',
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
    xpVariant: 'course-card__xp--tertiary',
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
    xpVariant: 'course-card__xp--tertiary',
    price: '990 ₽',
    priceNote: 'Входит в тариф Pro',
  },
];

const FAQ = [
  {
    icon: 'timer',
    iconVariant: 'courses-faq-card__icon--primary',
    question: 'Как проходят занятия?',
    answer:
      'Все курсы разбиты на микро-уроки по 15 минут в день. Вы смотрите наглядные видео, проходите интерактивные тренажеры и закрепляете материал на реальных практических заданиях.',
    footIcon: 'check_circle',
    footVariant: 'courses-faq-card__foot--primary',
    footText: 'Учитесь в комфортном ритме',
  },
  {
    icon: 'workspace_premium',
    iconVariant: 'courses-faq-card__icon--tertiary',
    question: 'Выдаётся ли сертификат?',
    answer:
      'Да, после успешного прохождения всех модулей и финального проекта вы получаете именной цифровой сертификат с уникальным ID для портфолио и резюме на HeadHunter или LinkedIn.',
    footIcon: 'verified_user',
    footVariant: 'courses-faq-card__foot--tertiary',
    footText: 'Официальное подтверждение',
  },
  {
    icon: 'replay',
    iconVariant: 'courses-faq-card__icon--primary',
    question: 'Можно ли вернуть деньги?',
    answer:
      'Мы уверены в качестве наших программ. Если курс вам не подойдет, вы можете запросить полный возврат средств в течение первых 14 дней с момента оплаты — без лишних вопросов и анкет.',
    footIcon: 'shield',
    footVariant: 'courses-faq-card__foot--primary',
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
    <main className="courses-page">
      <div className="stack-full">
        <div className="courses-hero">
          <div className="courses-hero__blob" />

          <section className="courses-hero__inner">
            <div className="courses-breadcrumbs">
              <Link className="courses-breadcrumbs__link" to="/">
                <span className="material-symbols-outlined mi-16">home</span>
                Главная
              </Link>
              <span className="material-symbols-outlined mi-14 icon-outline">chevron_right</span>
              <span className="courses-breadcrumbs__current">Каталог курсов</span>
            </div>

            <div className="courses-hero__row">
              <div className="courses-hero__copy">
                <div className="courses-hero__eyebrow">
                  <span className="material-symbols-outlined mi-18">verified</span>
                  <span className="eyebrow-label">Европейский стандарт EdTech</span>
                </div>
                <h1 className="courses-hero__title">Каталог курсов</h1>
                <p className="courses-hero__desc">
                  Осваивайте востребованные навыки в IT, языках и школьной программе через геймификацию и микро-уроки
                  без выгорания.
                </p>
              </div>

              <div className="courses-search-wrap">
                <form className="courses-search-form" onSubmit={(e) => e.preventDefault()}>
                  <div className="courses-search-inner">
                    <span className="material-symbols-outlined courses-search-icon">search</span>
                    <input
                      className="courses-search-input"
                      placeholder="Чему хотите научиться?"
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                    <button className="courses-search-btn" type="submit">
                      <span>Найти</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <div className="courses-category-row">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`courses-category-chip ${activeCategory === cat.id ? 'courses-category-chip--active' : ''}`}
                >
                  <span className="material-symbols-outlined mi-18">{cat.icon}</span>
                  {cat.label}
                </button>
              ))}
            </div>
          </section>
        </div>

        <main className="courses-main">
          <div className="courses-filter-bar">
            <div className="courses-filter-bar__levels">
              <span className="courses-filter-bar__levels-label">Уровень:</span>
              <div className="courses-level-group">
                {LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setActiveLevel(level)}
                    className={`courses-level-btn ${activeLevel === level ? 'courses-level-btn--active' : ''}`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div className="courses-filter-bar__right">
              <span className="courses-count-label">
                Найдено <strong className="courses-count-highlight">{filteredCourses.length} курса</strong>
              </span>
              <div className="courses-sort-wrap">
                <label className="sr-only" htmlFor="sort-select">
                  Сортировка
                </label>
                <div className="courses-sort-box">
                  <span className="material-symbols-outlined mi-18 icon-outline">swap_vert</span>
                  <select
                    className="courses-sort-select"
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

          <div className="courses-grid">
            {filteredCourses.map((course) => (
              <article key={course.id} className="course-card group">
                <div className="course-card__media">
                  <img className="course-card__img" src={course.image} alt={course.title} />
                  <div className="course-card__scrim" />
                  <div className="course-card__badge-row">
                    <span className="course-card__badge">{course.badge}</span>
                  </div>
                  <div className="course-card__media-foot">
                    <span className="course-card__duration">
                      <span className="material-symbols-outlined mi-16 icon-tertiary-fixed">schedule</span>
                      {course.duration}
                    </span>
                    <span className="course-card__level-tag">{course.level}</span>
                  </div>
                </div>

                <div className="course-card__body">
                  <div>
                    <div className="course-card__rating-row">
                      <div className="course-card__rating">
                        <span className="material-symbols-outlined icon-fill mi-18">star</span>
                        <span className="course-card__rating-value">{course.rating}</span>
                        <span className="course-card__rating-count">({course.reviews} отзывов)</span>
                      </div>
                    </div>
                    <h3 className="course-card__title">{course.title}</h3>
                    <p className="course-card__desc">{course.desc}</p>
                    <div className="course-card__pill">
                      <div className="course-card__pill-left">
                        <div className="course-card__pill-icon">
                          <span className="material-symbols-outlined mi-16">{course.pillIcon}</span>
                        </div>
                        <div className="stack">
                          <span className="course-card__pill-label">{course.pillLabel}</span>
                          <span className="course-card__pill-value">{course.pillValue}</span>
                        </div>
                      </div>
                      <span className={`course-card__xp ${course.xpVariant}`}>{course.xp}</span>
                    </div>
                  </div>

                  <div className="course-card__footer">
                    <div className="stack">
                      <span className="course-card__price-label">Стоимость</span>
                      <div className="course-card__price-row">
                        <span className="course-card__price">{course.price}</span>
                        <span className="course-card__price-period">/мес</span>
                      </div>
                      <span className="course-card__price-note">{course.priceNote}</span>
                    </div>
                    <Link className="course-card__cta" to="/register">
                      <span>Начать</span>
                      <span className="material-symbols-outlined mi-18">arrow_forward</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}

            {filteredCourses.length === 0 && (
              <div className="courses-empty">По вашему запросу ничего не найдено. Попробуйте изменить фильтры.</div>
            )}
          </div>

          <section className="courses-promo">
            <div className="courses-promo__blob" />
            <div className="courses-promo__watermark">
              <span className="material-symbols-outlined mi-240">auto_stories</span>
            </div>
            <div className="courses-promo__content">
              <div className="courses-promo__eyebrow">
                <span className="material-symbols-outlined mi-16">lightbulb</span>
                <span className="eyebrow-label">Индивидуальный трек</span>
              </div>
              <h2 className="courses-promo__title">Не знаете, с чего начать свой путь?</h2>
              <p className="courses-promo__desc">
                Пройдите короткий 3-минутный тест на определение склонностей и получите персональный план обучения со
                скидкой 20% на первую программу.
              </p>
              <div className="courses-promo__actions">
                <button type="button" className="courses-promo__btn">
                  <span className="material-symbols-outlined mi-20">assignment</span>
                  <span>Пройти тест профориентации</span>
                </button>
                <span className="courses-promo__hint">
                  <span className="material-symbols-outlined mi-16">timelapse</span>
                  Займет не более 3 минут
                </span>
              </div>
            </div>
          </section>

          <section className="courses-faq">
            <div className="courses-faq__head">
              <span className="courses-faq__eyebrow">Частые вопросы</span>
              <h2 className="courses-faq__title">Все, что нужно знать перед стартом</h2>
            </div>
            <div className="courses-faq__grid">
              {FAQ.map((item) => (
                <div key={item.question} className="courses-faq-card">
                  <div>
                    <div className={`courses-faq-card__icon ${item.iconVariant}`}>
                      <span className="material-symbols-outlined mi-24">{item.icon}</span>
                    </div>
                    <h3 className="courses-faq-card__question">{item.question}</h3>
                    <p className="courses-faq-card__answer">{item.answer}</p>
                  </div>
                  <div className={`courses-faq-card__foot ${item.footVariant}`}>
                    <span className="material-symbols-outlined mi-18">{item.footIcon}</span>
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
