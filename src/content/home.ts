// All landing-page texts live here (not in markup, not in Storyblok). Russian values are fine;
// keys and identifiers stay English. Order and names mirror design/figma.json (page v2, frames Home-Desktop-1440 / Home-Mobile-390).

export const site = {
  brand: 'Ходи думай',
  title: 'Ольга Аксенова — психолог',
  description: 'Психологические консультации и терапия онлайн. Помогаю тем, кто выгорел, задолбался на работе или устал от эмиграции.',
  telegram: { handle: '@olyatka', url: 'https://t.me/olyatka' },
  email: 'olgaaxenova5103@mail.ru',
  offerUrl: '/oferta', // TODO: real URL of the public offer (the design has no address)
};

export const nav = [
  { label: 'Обо мне', href: '/#about' },
  { label: 'Образование', href: '/#education' },
  { label: 'Блог', href: '/blog' },
  { label: 'Услуги', href: '/#services' },
  { label: 'Контакты', href: '/#contacts' },
];

export const headerCta = { label: 'Записаться', href: site.telegram.url };

export const hero = {
  eyebrow: 'Психолог из digital-среды',
  title: ['Привет!', 'Я Ольга Аксенова'],
  lead: 'Помогаю тем, кто выгорел, задолбался на работе или устал от эмиграции. В блоге — статьи и видео о ментальном здоровье, ниже — обо мне и моём опыте.',
  primary: { label: 'Записаться на консультацию', href: site.telegram.url },
  secondary: { label: 'Читать блог', href: '/blog' },
};

export const about = {
  title: 'Кто такая Ольга Аксенова?',
  badges: [
    { title: 'Высшее образование', text: 'Подробнее — в блоке ниже' },
    { title: 'Опыт эмиграции', text: 'Сербия — третья страна для переезда' },
  ],
  roles: [
    { title: 'Психолог', description: 'Из digital-среды. Уже 5 лет помогаю выгоревшим, задолбавшимся и страдающим на работе.' },
    { title: 'Ex Flowwow', description: 'В прошлом — специалист по психологическому благополучию, поэтому хорошо понимаю внутрянку IT-компаний.' },
    { title: 'Авторка блога', description: 'Или скорее множества блогов: Telegram, YouTube, Instagram, TikTok. Подкасты «Алло, поддержка?!» и «В голове и в ленте».' },
    { title: 'Ведущая', description: 'Мероприятий для женщин в Белграде.' },
  ],
};

export const education = {
  title: 'Моё образование',
  subtitle: 'Базовое психологическое образование и профессиональные переподготовки',
  // On desktop the first diploma is rendered as Featured (DiplomaCard / Size=Featured)
  diplomas: [
    { kind: 'Бакалавриат «Психология»', organization: 'АНОВО ММУ', program: 'Психолог-консультант', year: '2018–2023', badge: 'Высшее образование', image: '/images/diploma-1.webp' },
    { kind: 'Профессиональная переподготовка', organization: 'Московский институт психоанализа', program: '«Мастер стратегического и краткосрочного системного консультирования», 600 часов', year: '2026', image: '/images/diploma-2.webp' },
    { kind: 'Профессиональная переподготовка', organization: 'Национальная академия дополнительного профессионального образования', program: '«Когнитивно-поведенческая терапия в практике психолога», 640 часов', year: '2025', image: '/images/diploma-3.webp' },
    { kind: 'Обучение', organization: 'Чистые когниции', program: '«Психология эмиграции для психологов», 10 часов', year: '2023', image: '/images/diploma-4.webp' },
    { kind: 'Повышение квалификации', organization: 'Академия дополнительного образования', program: '«Ориентированная на решение краткосрочная терапия», 72 часа', year: '2022', image: '/images/diploma-5.webp' },
  ],
};

export const blogTeaser = {
  title: 'Блог о ментальном здоровье',
  subtitle: 'Свежие апдейты: статьи, видео и пошаговые инструкции',
  allLabel: 'Все материалы →',
  ctaLabel: 'Перейти ко всем материалам',
  // Teaser cards come from Storyblok / local samples (see src/lib/posts.ts); only labels live here.
};

export const services = {
  title: 'Мои услуги',
  subtitle: 'Психологические консультации и терапия · онлайн · 4000 ₽ / 55 минут',
  cards: [
    {
      title: 'Если вы задолбались на работе, можно начать с:',
      image: '/images/service-1.webp',
      items: ['Я так больше не могу', 'Я ничего не хочу, меня всё бесит', 'Я не хочу этого делать, но сказать «нет» не могу', 'Когда меня уже заменит AI…', 'У всех получается, кроме меня'],
    },
    {
      title: 'Если вам хочется делать что-то своё, можно начать с:',
      image: '/images/service-2.webp',
      items: ['Боюсь, что никому не будет интересно', 'Я ненастоящий специалист / руководитель / художник / блогер', 'Надо мной будут смеяться, если узнают', 'Вот пройду обучение, тогда начну'],
    },
    {
      title: 'Если вы устали от эмиграции, можно начать с:',
      image: '/images/service-3.webp',
      items: ['Я устала / устал прощаться с людьми', 'Почему мне так плохо, если это было моё решение?!', 'Я больше нигде не чувствую себя «дома»', 'Когда я уже адаптируюсь?!'],
    },
  ],
  cta: { label: 'Записаться на консультацию', href: site.telegram.url },
};

export const contacts = {
  title: 'Контакты',
  subtitle: 'Удобнее всего написать в Telegram — отвечу и подберём время.',
  name: 'Аксенова Ольга Юрьевна',
  primary: { label: 'Записаться', href: site.telegram.url },
  offer: { label: 'Публичная оферта', href: site.offerUrl },
};

export const floatingContact = { label: 'Написать мне', href: site.telegram.url };

export const footer = {
  copyright: '© 2026 Ольга Аксенова, психолог',
  // Text as in Figma (it contains line breaks)
  legal: ['Психолог, (самозанятая)', 'ИНН: 250802262030', site.email],
  links: [
    { label: 'Telegram', href: site.telegram.url },
    { label: 'Email', href: `mailto:${site.email}` },
    { label: 'Публичная оферта', href: site.offerUrl },
  ],
};

export const mobileMenu = {
  contactsCaption: 'Связаться со мной',
  cta: headerCta,
};

// Accessibility labels and other small UI strings used by components.
export const ui = {
  mainNavigation: 'Основная навигация',
  mobileNavigation: 'Мобильная навигация',
  menuToggle: 'Меню',
  carouselPrev: 'Назад',
  carouselNext: 'Вперёд',
  portraitAlt: 'Ольга Аксенова',
};
