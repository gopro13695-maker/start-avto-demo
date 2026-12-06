const $ = (selector, root = document) => root.querySelector(selector);
const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

let SITE = null;

async function loadSite() {
  try {
    const response = await fetch('/api/content', { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Content API unavailable');
    SITE = await response.json();
  } catch {
    const response = await fetch('data/site.json');
    if (!response.ok) throw new Error('Не удалось загрузить содержимое сайта');
    SITE = await response.json();
  }
  SITE.settings ||= {};
  SITE.services ||= [];
  SITE.advantages ||= [];
  SITE.gallery ||= [];
  SITE.reviews ||= [];
  SITE.prices ||= [];
  refreshLegacyDefaultCopy();
  return SITE;
}

const LEGACY_DEFAULT_COPY = {
  diagnostika: {
    short: 'Проверка электронных систем и считывание кодов неисправностей.',
    description: 'Компьютерная диагностика помогает определить ошибки электронных блоков управления и наметить дальнейший порядок проверки.',
    nextShort: 'Считывание ошибок электронных блоков и проверка систем, на которые указывают симптомы.',
    nextDescription: 'Компьютерный сканер показывает сохранённые ошибки, но не всегда сам по себе объясняет причину неисправности. Результаты нужно сопоставить с поведением автомобиля и дополнительными проверками.'
  },
  engine: {
    short: 'Диагностика неисправностей и ремонт двигателя.',
    description: 'Работы с двигателем начинаются с диагностики симптомов и согласования объёма ремонта. Состав работ зависит от марки автомобиля и характера неисправности.',
    nextShort: 'Если двигатель работает неровно, теряет тягу, дымит или появились посторонние звуки — важно найти источник проблемы.',
    nextDescription: 'Работы с двигателем начинаются с оценки симптомов и доступных результатов проверки. Перечень ремонта зависит от состояния конкретного узла и согласуется после диагностики.'
  },
  suspension: {
    short: 'Проверка узлов подвески, поиск стуков и люфтов.',
    description: 'Осмотр ходовой части помогает выявить износ и неисправности элементов подвески. Перечень необходимых работ определяется после проверки.',
    nextShort: 'Стуки на неровностях, увод автомобиля и неравномерный износ шин — поводы проверить ходовую часть.',
    nextDescription: 'Проверка подвески помогает определить состояние амортизаторов, шарниров, сайлентблоков и других элементов. Замена деталей без осмотра может не решить исходную проблему.'
  },
  oil: {
    short: 'Плановая замена масла и эксплуатационных жидкостей.',
    description: 'Подбор расходных материалов выполняется с учётом рекомендаций производителя и характеристик автомобиля. Стоимость зависит от выбранных материалов и объёма работ.',
    nextShort: 'Замена моторного масла, фильтров и технических жидкостей с учётом требований автомобиля.',
    nextDescription: 'Для правильного подбора важно знать марку, модель, год выпуска и тип двигателя. Интервал замены и спецификацию масла сверяют с рекомендациями производителя.'
  },
  brakes: {
    short: 'Осмотр и обслуживание тормозных механизмов.',
    description: 'Проверка тормозной системы и определение необходимых работ. При появлении посторонних звуков или изменении поведения тормозов рекомендуется своевременная диагностика.',
    nextShort: 'Проверка тормозных механизмов, поиск причин шума, вибрации и изменения педали тормоза.',
    nextDescription: 'Тормозную систему проверяют при появлении скрипа, биения, увода при торможении или увеличении тормозного пути. Состав работ зависит от состояния дисков, колодок и других элементов.'
  },
  electrics: {
    short: 'Поиск неисправностей электропроводки и оборудования.',
    description: 'Диагностика электрических цепей и автомобильного оборудования. Конкретный объём работ определяется после проверки неисправности.',
    nextShort: 'Поиск неисправностей электропроводки, датчиков и автомобильного оборудования.',
    nextDescription: 'При проблемах с запуском, освещением, зарядкой или периодических ошибках важно последовательно проверить цепи и соединения. Одна и та же ошибка на панели может иметь разные причины.'
  },
  tires: {
    short: 'Сезонная смена колёс и шиномонтажные работы.',
    description: 'Шиномонтажные работы для легковых автомобилей. Доступность услуг, размеры колёс и стоимость уточняются при записи.',
    nextShort: 'Сезонная смена колёс и шиномонтажные работы для легковых автомобилей.',
    nextDescription: 'Перед записью полезно уточнить размер колёс и тип шин. Доступность работ и стоимость зависят от размера, состояния колёс и необходимого объёма операций.'
  },
  maintenance: {
    short: 'Регламентные работы для поддержания автомобиля в порядке.',
    description: 'Плановое техническое обслуживание с учётом пробега, состояния автомобиля и рекомендаций производителя.',
    nextShort: 'Плановое обслуживание по пробегу, состоянию автомобиля и регламенту производителя.',
    nextDescription: 'Состав технического обслуживания зависит от модели, двигателя и истории предыдущих работ. При обращении полезно сообщить пробег и дату последнего ТО, если они известны.'
  }
};

function refreshLegacyDefaultCopy() {
  // Older versions of this project stored longer, template-like descriptions.
  // Only replace exact defaults; text edited by the workshop owner is preserved.
  const previousDefaults = {
    diagnostika: {
      short: 'Считывание ошибок электронных блоков и проверка систем, на которые указывают симптомы.',
      description: 'Компьютерный сканер показывает сохранённые ошибки, но не всегда сам по себе объясняет причину неисправности. Результаты нужно сопоставить с поведением автомобиля и дополнительными проверками.'
    },
    engine: {
      short: 'Если двигатель работает неровно, теряет тягу, дымит или появились посторонние звуки — важно найти источник проблемы.',
      description: 'Работы с двигателем начинаются с оценки симптомов и доступных результатов проверки. Перечень ремонта зависит от состояния конкретного узла и согласуется после диагностики.'
    },
    suspension: {
      short: 'Стуки на неровностях, увод автомобиля и неравномерный износ шин — поводы проверить ходовую часть.',
      description: 'Проверка подвески помогает определить состояние амортизаторов, шарниров, сайлентблоков и других элементов. Замена деталей без осмотра может не решить исходную проблему.'
    },
    oil: {
      short: 'Замена масла и технических жидкостей с учётом требований автомобиля.',
      description: 'Для правильного подбора важно знать марку, модель, год выпуска и тип двигателя. Интервал замены масла и спецификацию нужно сверять с руководством производителя.'
    },
    brakes: {
      short: 'Проверка тормозных механизмов, поиск причин шума, вибрации и изменения педали тормоза.',
      description: 'Тормозную систему проверяют при появлении скрипа, биения, увода при торможении или увеличении тормозного пути. Состав работ зависит от состояния дисков, колодок и других элементов.'
    },
    electrics: {
      short: 'Поиск неисправностей электропроводки, датчиков и автомобильного оборудования.',
      description: 'При проблемах с запуском, освещением, зарядкой или периодических ошибках важно последовательно проверить цепи и соединения. Одна и та же ошибка на панели может иметь разные причины.'
    },
    tires: {
      short: 'Сезонная смена колёс и шиномонтажные работы для легковых автомобилей.',
      description: 'Перед записью полезно уточнить размер колёс и тип шин. Доступность работ и стоимость зависят от размера, состояния колёс и необходимого объёма операций.'
    },
    maintenance: {
      short: 'Плановое обслуживание по пробегу, состоянию автомобиля и регламенту производителя.',
      description: 'Состав технического обслуживания зависит от модели, двигателя и истории предыдущих работ. При обращении полезно сообщить пробег и дату последнего ТО, если они известны.'
    }
  };
  const currentDefaults = {
    diagnostika: ['Считываем ошибки электронных блоков и проверяем системы, на которые указывают симптомы.', 'Компьютерная диагностика показывает сохранённые ошибки и помогает определить, какие системы проверить дальше. Коды ошибок оцениваются вместе с симптомами и результатами осмотра.'],
    engine: ['Диагностика причин неровной работы, потери тяги и посторонних звуков.', 'Сначала проверяем двигатель и уточняем причину неисправности. Перечень ремонта зависит от состояния узлов и результатов диагностики.'],
    suspension: ['Проверка подвески при стуках, люфтах, вибрации и неравномерном износе шин.', 'Осматриваем элементы ходовой части и определяем источник стука, люфта или вибрации. Необходимость замены деталей зависит от состояния конкретных узлов.'],
    oil: ['Замена моторного масла, фильтров и технических жидкостей.', 'Подбираем масло и расходные материалы с учётом двигателя и требований производителя. Для уточнения понадобится марка, модель и год выпуска автомобиля.'],
    brakes: ['Проверка колодок, дисков и других элементов тормозной системы.', 'Проверяем тормозные механизмы при скрипе, вибрации, уводе автомобиля или изменении педали. Состав работ определяется по результатам осмотра.'],
    electrics: ['Поиск проблем с запуском, зарядкой, освещением, датчиками и проводкой.', 'Проверяем электрические цепи и оборудование, чтобы найти причину проблем с запуском, зарядкой, освещением или датчиками.'],
    tires: ['Смена колёс и шиномонтаж легковых автомобилей.', 'Перед записью уточняем размер колёс и объём работ. Доступность и стоимость зависят от размера и состояния колёс.'],
    maintenance: ['Плановые работы по пробегу и регламенту конкретного автомобиля.', 'Состав технического обслуживания зависит от модели, двигателя и пробега. При обращении полезно сообщить дату последнего ТО, если она известна.']
  };
  for (const service of SITE.services) {
    const old = previousDefaults[service.slug];
    const fresh = currentDefaults[service.slug];
    const legacy = LEGACY_DEFAULT_COPY[service.slug];
    if (!fresh) continue;
    if (service.short === old?.short || service.short === legacy?.short) service.short = fresh[0];
    if (service.description === old?.description || service.description === legacy?.description) service.description = fresh[1];
  }
}

const pageLinks = [
  ['index.html', 'Главная', 'home'],
  ['services.html', 'Услуги', 'services'],
  ['prices.html', 'Цены', 'prices'],
  ['works.html', 'Работы', 'works'],
  ['about.html', 'О нас', 'about'],
  ['contacts.html', 'Контакты', 'contacts']
];

function nav() {
  const currentPage = document.body.dataset.page;
  const settings = SITE.settings;
  const brandName = esc(settings.name || 'Автосервис');
  const cityName = esc(settings.city || 'Лобня');
  const links = pageLinks.map(([url, label, key]) =>
    `<a class="${currentPage === key ? 'active' : ''}" href="${url}"${currentPage === key ? ' aria-current="page"' : ''}>${label}</a>`
  ).join('');

  $('#site-header').innerHTML = `
    <div class="topline"><div class="container topline-inner"><span><i class="topline-pin">●</i> ${cityName}</span><span>Диагностика · ремонт · техническое обслуживание</span>${settings.phone ? `<a href="tel:${esc(settings.phone)}">${esc(settings.phoneDisplay || settings.phone)}</a>` : '<span>Запись через форму на сайте</span>'}</div></div>
    <header class="topbar topbar-v2">
      <div class="container nav">
        <a class="brand" href="index.html" aria-label="${brandName} — главная">
          <span class="brand-mark" aria-hidden="true"><span>АС</span></span>
          <span><b class="brand-name">${brandName}</b><small>Автосервис · ${cityName}</small></span>
        </a>
        <button class="menu-toggle" type="button" aria-label="Открыть меню" aria-expanded="false"><span></span><span></span><span></span></button>
        <nav class="nav-links" aria-label="Основная навигация">${links}</nav>
        <div class="nav-actions">
          ${settings.phone ? `<a class="phone-top" href="tel:${esc(settings.phone)}"><small>Запись по телефону</small>${esc(settings.phoneDisplay || settings.phone)}</a>` : ''}
          <a class="btn btn-primary btn-small" href="index.html#appointment">Оставить заявку <span>→</span></a>
        </div>
      </div>
    </header>`;

  const toggle = $('.menu-toggle');
  toggle?.addEventListener('click', () => {
    const menu = $('.nav-links');
    const isOpen = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
  });
  document.querySelectorAll('.nav-links a').forEach(link => link.addEventListener('click', () => {
    $('.nav-links')?.classList.remove('open');
    toggle?.setAttribute('aria-expanded', 'false');
    toggle?.classList.remove('is-open');
  }));

  $('#site-footer').innerHTML = `
    <footer class="footer footer-v2">
      <div class="container footer-grid">
        <a class="brand" href="index.html"><span class="brand-mark"><span>АС</span></span><span><b class="brand-name">${brandName}</b><small>Ремонт и обслуживание</small></span></a>
        <nav class="footer-links" aria-label="Навигация в подвале">${links}</nav>
        <div class="footer-end"><a href="admin.html">Вход для администратора</a><small>© ${new Date().getFullYear()} ${brandName}</small></div>
      </div>
      <div class="container footer-bottom"><span>Сайт автосервиса в Лобне</span><span>Фото для оформления: Pexels · не являются фото работ мастерской</span></div>
    </footer>`;

  const floating = document.querySelector('.floating-call');
  if (floating) floating.remove();
  const action = document.createElement('a');
  action.className = 'floating-call';
  action.href = settings.phone ? `tel:${settings.phone}` : 'index.html#appointment';
  action.setAttribute('aria-label', settings.phone ? 'Позвонить в автосервис' : 'Оставить заявку');
  action.innerHTML = settings.phone ? '<span aria-hidden="true">☎</span> Позвонить' : '<span aria-hidden="true">↗</span> Запись';
  document.body.appendChild(action);
}

function publicAboutShort() {
  const value = String(SITE.settings.aboutShort || '').trim();
  const legacyValues = [
    'Помогаем поддерживать автомобиль в исправном состоянии: от диагностики до планового технического обслуживания.',
    'Когда автомобиль ведёт себя непривычно, не всегда понятно, какую услугу выбрать. Опишите симптомы — это поможет определить, с чего начать проверку.'
  ];
  if (!value || legacyValues.includes(value)) {
    return 'Диагностика, ремонт и техническое обслуживание автомобилей. Состав работ зависит от состояния машины и уточняется после проверки.';
  }
  return value;
}

const SERVICE_PHOTOS = {
  diagnostika: 'https://images.pexels.com/photos/8985448/pexels-photo-8985448.jpeg?auto=compress&cs=tinysrgb&w=1000',
  engine: 'https://images.pexels.com/photos/8985455/pexels-photo-8985455.jpeg?auto=compress&cs=tinysrgb&w=1000',
  suspension: 'https://images.pexels.com/photos/8986032/pexels-photo-8986032.jpeg?auto=compress&cs=tinysrgb&w=1000',
  oil: 'https://images.pexels.com/photos/13065690/pexels-photo-13065690.jpeg?auto=compress&cs=tinysrgb&w=1000',
  brakes: 'https://images.pexels.com/photos/6870299/pexels-photo-6870299.jpeg?auto=compress&cs=tinysrgb&w=1000',
  electrics: 'https://images.pexels.com/photos/8478264/pexels-photo-8478264.jpeg?auto=compress&cs=tinysrgb&w=1000',
  tires: 'https://images.pexels.com/photos/8985660/pexels-photo-8985660.jpeg?auto=compress&cs=tinysrgb&w=1000',
  maintenance: 'https://images.pexels.com/photos/8986138/pexels-photo-8986138.jpeg?auto=compress&cs=tinysrgb&w=1000'
};
const OLD_DEFAULT_IMAGES = {
  diagnostika: 'https://images.unsplash.com/photo-1581092918056-0c4c3f6a2d4a?auto=format&fit=crop&w=900&q=82',
  engine: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=82',
  suspension: 'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=900&q=82',
  oil: 'https://images.unsplash.com/photo-1600861194942-f883de0dfe96?auto=format&fit=crop&w=900&q=82',
  brakes: 'https://images.unsplash.com/photo-1486006920555-c77dcf18193c?auto=format&fit=crop&w=900&q=82',
  electrics: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=900&q=82',
  tires: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=82',
  maintenance: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=82'
};

const PREVIOUS_DEMO_IMAGES = {
  diagnostika: 'https://images.pexels.com/photos/8985917/pexels-photo-8985917.jpeg?auto=compress&cs=tinysrgb&w=1000',
  oil: 'https://images.pexels.com/photos/32152039/pexels-photo-32152039/free-photo-of-car-maintenance-in-a-modern-auto-repair-shop.jpeg?auto=compress&cs=tinysrgb&w=1000',
  brakes: 'https://images.pexels.com/photos/15489247/pexels-photo-15489247/free-photo-of-mechanics-at-a-car-garage.jpeg?auto=compress&cs=tinysrgb&w=1000',
  electrics: 'https://images.pexels.com/photos/12185933/pexels-photo-12185933.jpeg?auto=compress&cs=tinysrgb&w=1000',
  tires: 'https://images.pexels.com/photos/31097241/pexels-photo-31097241/free-photo-of-mechanic-working-on-car-tire-in-workshop.jpeg?auto=compress&cs=tinysrgb&w=1000'
};

function servicePhoto(service) {
  const fallback = SERVICE_PHOTOS[service.slug] || SERVICE_PHOTOS.maintenance;
  const knownDemoImages = [OLD_DEFAULT_IMAGES[service.slug], PREVIOUS_DEMO_IMAGES[service.slug]].filter(Boolean);
  if (!service.image || knownDemoImages.includes(service.image)) return fallback;
  return service.image;
}

function serviceCard(service, index) {
  const number = String(index + 1).padStart(2, '0');
  const description = service.short || service.description || 'Подробности можно уточнить при обращении.';
  return `
    <article class="service-card">
      <a class="service-card-link" href="service.html?slug=${encodeURIComponent(service.slug)}" aria-label="Подробнее: ${esc(service.title)}">
        <div class="service-card-photo"><img src="${esc(servicePhoto(service))}" alt="${esc(service.title)} — автомобиль в процессе обслуживания" loading="lazy" decoding="async"><span class="service-card-index">${number}</span></div>
        <div class="service-card-body"><h3>${esc(service.title)}</h3><p>${esc(description)}</p>${service.price ? `<span class="service-card-price">от ${esc(service.price)}</span>` : ''}<span class="service-card-more">Подробнее <i>→</i></span></div>
      </a>
    </article>`;
}

function allPrices() {
  const prices = new Map();
  (SITE.services || []).forEach(service => {
    if (String(service.price || '').trim()) {
      prices.set(String(service.title).toLowerCase(), { title: service.title, price: service.price });
    }
  });
  (SITE.prices || []).forEach(item => {
    if (String(item.price || '').trim()) {
      const title = item.title || item.name || 'Услуга';
      prices.set(String(title).toLowerCase(), { title, price: item.price });
    }
  });
  return [...prices.values()];
}

function priceList(items) {
  const rows = (items || [])
    .filter(item => String(item.price || '').trim())
    .map(item => `<div class="price-row"><span>${esc(item.title || item.name || 'Услуга')}</span><span class="price-value">${esc(item.price)}</span></div>`)
    .join('');
  return rows || '<div class="empty-state">Прайс пока не заполнен. Не публикуем примерные суммы, чтобы не вводить в заблуждение. Уточните стоимость по конкретному автомобилю.</div>';
}

function gallery(items) {
  if (!items?.length) return '<div class="empty-state">Фотографии появятся здесь после того, как мастерская добавит реальные примеры работ.</div>';
  return items.map(item => `
    <article class="gallery-item">
      <img src="${esc(item.image)}" alt="${esc(item.caption || 'Фотография выполненной работы')}" loading="lazy">
      ${item.caption ? `<div class="gallery-caption">${esc(item.caption)}</div>` : ''}
    </article>`).join('');
}

function reviews(items) {
  if (!items?.length) return '<div class="empty-state">Пока нет опубликованных отзывов.</div>';
  return items.map(item => `
    <article class="review-card">
      <p>«${esc(item.text)}»</p>
      <div class="review-author">${esc(item.author || 'Клиент')}</div>
    </article>`).join('');
}

function contactLines(settings) {
  const rows = [];
  if (settings.address) rows.push(`<div class="contact-line"><span class="contact-icon" aria-hidden="true">⌖</span><div><small>Адрес</small><strong>${esc(settings.address)}</strong></div></div>`);
  if (settings.phone) rows.push(`<div class="contact-line"><span class="contact-icon" aria-hidden="true">☎</span><div><small>Телефон</small><strong><a href="tel:${esc(settings.phone)}">${esc(settings.phoneDisplay || settings.phone)}</a></strong></div></div>`);
  if (settings.hours) rows.push(`<div class="contact-line"><span class="contact-icon" aria-hidden="true">◷</span><div><small>Режим работы</small><strong>${esc(settings.hours)}</strong></div></div>`);
  if (settings.email) rows.push(`<div class="contact-line"><span class="contact-icon" aria-hidden="true">✉</span><div><small>Email</small><strong><a href="mailto:${esc(settings.email)}">${esc(settings.email)}</a></strong></div></div>`);
  if (settings.whatsapp || settings.telegram || settings.vk) {
    const links = [];
    if (settings.whatsapp) links.push(`<a href="${esc(settings.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a>`);
    if (settings.telegram) links.push(`<a href="${esc(settings.telegram)}" target="_blank" rel="noopener">Telegram</a>`);
    if (settings.vk) links.push(`<a href="${esc(settings.vk)}" target="_blank" rel="noopener">ВКонтакте</a>`);
    rows.push(`<div class="contact-line"><span class="contact-icon" aria-hidden="true">↗</span><div><small>Мессенджеры</small><strong>${links.join(' · ')}</strong></div></div>`);
  }
  return rows.length ? rows.join('') : '<div class="empty-state">Контактные данные ещё не добавлены. Пока можно оставить заявку через форму на сайте.</div>';
}

function mapBlock(settings) {
  if (settings.mapUrl) {
    return `<iframe src="${esc(settings.mapUrl)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Карта расположения автосервиса"></iframe>`;
  }
  if (settings.address) {
    return `<iframe src="https://yandex.ru/map-widget/v1/?text=${encodeURIComponent(settings.address)}" loading="lazy" title="Карта расположения автосервиса"></iframe>`;
  }
  return '<div class="map-placeholder"><div class="pin" aria-hidden="true">⌖</div><h3>Точный адрес пока не указан</h3><p>Карта появится после того, как владелец добавит подтверждённый адрес в панели управления.</p></div>';
}

function fillServiceSelect() {
  document.querySelectorAll('select[name="service"]').forEach(select => {
    const selected = select.value;
    select.innerHTML = '<option value="">Выберите направление</option>' + SITE.services
      .map(service => `<option value="${esc(service.title)}">${esc(service.title)}</option>`).join('');
    select.value = selected;
  });
}

function bindForms() {
  document.querySelectorAll('form#lead-form').forEach(form => {
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const status = $('.form-status', form);
      const button = $('button[type="submit"]', form);
      button.disabled = true;
      button.textContent = 'Отправляем…';
      status.classList.remove('error');
      status.style.display = 'block';
      status.textContent = 'Отправляем заявку…';

      const data = Object.fromEntries(new FormData(form).entries());
      try {
        const response = await fetch('/api/lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data)
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || 'Не удалось отправить заявку');
        form.reset();
        status.textContent = 'Заявка отправлена. Спасибо!';
      } catch (error) {
        status.classList.add('error');
        status.textContent = `Не удалось отправить заявку: ${error.message}. Проверьте подключение сервера и базы данных.`;
      } finally {
        button.disabled = false;
        button.innerHTML = 'Отправить заявку <span aria-hidden="true">→</span>'; 
      }
    });
  });
}

function renderHome() {
  $('#home-services').innerHTML = SITE.services.map(serviceCard).join('');
  $('#about-short').textContent = publicAboutShort();

  const gallerySection = $('#home-gallery-section');
  if (SITE.gallery.length) {
    $('#home-gallery').innerHTML = gallery(SITE.gallery.slice(0, 3));
    gallerySection?.classList.remove('is-hidden');
  }

  const reviewSection = $('#home-reviews-section');
  if (SITE.reviews.length) {
    $('#home-reviews').innerHTML = reviews(SITE.reviews.slice(0, 3));
    reviewSection?.classList.remove('is-hidden');
  }

  $('#home-prices').innerHTML = priceList(allPrices().slice(0, 6));
  $('#home-contacts').innerHTML = contactLines(SITE.settings);
  $('#home-map').innerHTML = mapBlock(SITE.settings);
  const hasContactDetails = Boolean(SITE.settings.address || SITE.settings.phone || SITE.settings.hours || SITE.settings.email || SITE.settings.telegram || SITE.settings.whatsapp);
  if (!hasContactDetails) $('#home-contacts-section')?.classList.add('is-hidden');

  fillServiceSelect();
  bindForms();
  document.querySelectorAll('[data-select-service]').forEach(link => {
    link.addEventListener('click', () => {
      const select = document.querySelector('select[name="service"]');
      if (select) select.value = link.dataset.selectService;
    });
  });
}

function renderServices() {
  $('#services-list').innerHTML = SITE.services.map(serviceCard).join('');
}

function renderService() {
  const slug = new URLSearchParams(location.search).get('slug');
  const service = SITE.services.find(item => item.slug === slug) || SITE.services[0];
  if (!service) {
    $('#service-detail').innerHTML = '<section class="section"><div class="container">Услуги не найдены.</div></section>';
    return;
  }
  document.title = `${service.title} — автосервис в Лобне`;
  $('#service-detail').innerHTML = `
    <section class="page-hero"><div class="container">
      <div class="breadcrumbs"><a href="index.html">Главная</a> / <a href="services.html">Услуги</a> / ${esc(service.title)}</div>
      <div class="page-head"><span class="eyebrow">Направление работ</span><h1>${esc(service.title)} <span class="accent">в Лобне</span></h1><p>${esc(service.short || '')}</p></div>
    </div></section>
    <section class="section"><div class="container detail-layout">
      <div class="detail-copy"><img class="detail-photo" src="${esc(servicePhoto(service))}" alt="${esc(service.title)} — фотография автомобиля в сервисе"><h2>Что входит в работу</h2><p>${esc(service.description || service.short || 'Состав работ уточняется при обращении.')}</p><p>Перечень и стоимость работ обсуждаются после проверки автомобиля.</p><a class="btn btn-primary" href="index.html#appointment">Обсудить задачу <span aria-hidden="true">↗</span></a></div>
      <aside class="detail-aside"><h3>Уточнить детали</h3><p>Укажите марку и модель автомобиля, опишите симптомы — этого достаточно, чтобы начать разговор о проблеме.</p>${service.price ? `<p><strong>Цена: ${esc(service.price)}</strong></p>` : ''}<a class="text-link" href="index.html#appointment">Оставить заявку <span aria-hidden="true">↗</span></a></aside>
    </div></section>`;
}

function renderPrices() {
  $('#prices-full').innerHTML = priceList(allPrices());
}

function renderWorks() {
  $('#works-gallery').innerHTML = gallery(SITE.gallery);
  $('#works-reviews').innerHTML = reviews(SITE.reviews);
}

function renderAbout() {
  const fullText = SITE.settings.aboutFull || '';
  const isPlaceholder = fullText.startsWith('Расскажите здесь о вашей мастерской');
  const shortText = publicAboutShort();
  const text = !isPlaceholder && fullText ? fullText : shortText;
  $('#about-full').innerHTML = text
    ? `<p>${esc(text)}</p>`
    : '<div class="empty-state">Описание мастерской пока не опубликовано. Здесь можно рассказать о специализации, команде и опыте — только о том, что действительно относится к вашей мастерской.</div>';
  if (SITE.settings.guaranteeText) {
    $('#about-full').insertAdjacentHTML('beforeend', `<p><strong>${esc(SITE.settings.guaranteeText)}</strong></p>`);
  }
}

function renderContacts() {
  $('#contacts-full').innerHTML = contactLines(SITE.settings);
  $('#contacts-map').innerHTML = mapBlock(SITE.settings);
  $('#route-button').innerHTML = SITE.settings.address
    ? `<a class="btn btn-primary" target="_blank" rel="noopener" href="https://yandex.ru/maps/?text=${encodeURIComponent(SITE.settings.address)}">Построить маршрут <span aria-hidden="true">↗</span></a>`
    : '';
  fillServiceSelect();
  bindForms();
}

(async function init() {
  try {
    await loadSite();
    nav();
    const renderers = {
      home: renderHome,
      services: renderServices,
      service: renderService,
      prices: renderPrices,
      works: renderWorks,
      about: renderAbout,
      contacts: renderContacts,
      privacy: () => {}
    };
    (renderers[document.body.dataset.page] || (() => {}))();
  } catch (error) {
    console.error(error);
  }
})();
