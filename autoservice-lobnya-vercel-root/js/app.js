const $ = (s, root=document) => root.querySelector(s);
const esc = (v='') => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let SITE = null;

async function loadSite(){
  try { const r=await fetch('/api/content'); if(!r.ok) throw new Error('api'); SITE=await r.json(); }
  catch { const r=await fetch('data/site.json'); SITE=await r.json(); }
  return SITE;
}
function nav(){
  const page=document.body.dataset.page;
  const links=[['index.html','Главная','home'],['services.html','Услуги','services'],['prices.html','Цены','prices'],['works.html','Наши работы','works'],['about.html','О компании','about'],['contacts.html','Контакты','contacts']];
  const s=SITE.settings;
  $('#site-header').innerHTML=`<header class="topbar"><div class="container nav"><a class="brand" href="index.html"><span class="brand-mark"></span><span>${esc(s.name||'Автосервис')}<small>${esc(s.city||'В ЛОБНЕ')}</small></span></a><button class="menu-toggle" aria-label="Открыть меню" aria-expanded="false">☰</button><nav class="nav-links">${links.map(([url,label,key])=>`<a class="${page===key?'active':''}" href="${url}">${label}</a>`).join('')}</nav><div class="nav-actions">${s.phone?`<a class="phone-top" href="tel:${esc(s.phone)}">${esc(s.phoneDisplay||s.phone)}<small>Связаться с нами</small></a>`:''}<a class="btn btn-primary btn-small" href="index.html#appointment">Записаться</a></div></div></header>`;
  const toggle=$('.menu-toggle'); toggle?.addEventListener('click',()=>{const menu=$('.nav-links');const open=menu.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'×':'☰'});
  $('#site-footer').innerHTML=`<footer class="footer"><div class="container footer-grid"><a class="brand" href="index.html"><span class="brand-mark"></span><span>${esc(s.name||'Автосервис')}<small>${esc(s.city||'В ЛОБНЕ')}</small></span></a><div class="footer-links">${links.map(([url,label])=>`<a href="${url}">${label}</a>`).join('')}</div><small>© ${new Date().getFullYear()} ${esc(s.name||'Автосервис')}. Информация о компании редактируется владельцем.</small></div></footer>`;
  document.querySelectorAll('[data-phone-link]').forEach(a=>{a.href=s.phone?`tel:${s.phone}`:'index.html#appointment';if(!s.phone)a.textContent='↗ Оставить заявку'});
  const float=document.createElement('a'); float.className='floating-call'; float.innerHTML='☎'; float.setAttribute('aria-label',s.phone?'Позвонить':'Оставить заявку'); float.href=s.phone?`tel:${s.phone}`:'index.html#appointment'; document.body.appendChild(float);
}
function serviceCard(x){return `<article class="service-card"><img src="${esc(x.image||'')}" alt="${esc(x.title)}" loading="lazy"><div class="service-card-body"><h3>${esc(x.title)}</h3><p>${esc(x.short||x.description||'')}</p><a class="text-link" href="service.html?slug=${encodeURIComponent(x.slug)}">Подробнее →</a></div></article>`}
function allPrices(){const map=new Map();(SITE.services||[]).forEach(x=>{if(String(x.price||'').trim())map.set(String(x.title).toLowerCase(),{title:x.title,price:x.price})});(SITE.prices||[]).forEach(x=>{if(String(x.price||'').trim())map.set(String(x.title||x.name||'').toLowerCase(),{title:x.title||x.name,price:x.price})});return [...map.values()]}
function priceList(items){
  const rows=(items||[]).filter(x=>String(x.price||'').trim()).map(x=>`<div class="price-row"><span>${esc(x.title||x.name||'Услуга')}</span><span class="price-value">${esc(x.price)}</span></div>`).join('');
  return rows||`<div class="empty-state">Прайс-лист пока не опубликован. Уточните стоимость у администратора после описания задачи.</div>`;
}
function gallery(items){return items?.length?items.map(x=>`<article class="gallery-item"><img src="${esc(x.image)}" alt="${esc(x.caption||'Работа автосервиса')}" loading="lazy"><div class="gallery-caption">${esc(x.caption||'Выполненная работа')}</div></article>`).join(''):`<div class="empty-state" style="grid-column:1/-1">Фотографии реальных работ пока не добавлены. Владелец может загрузить их через панель управления.</div>`}
function reviews(items){return items?.length?items.map(x=>`<article class="review-card"><p>“${esc(x.text)}”</p><div class="review-author"><span class="review-avatar">✦</span><span>${esc(x.author||'Клиент')}</span></div></article>`).join(''):`<div class="empty-state" style="grid-column:1/-1">Здесь будут опубликованы настоящие отзывы клиентов. Вымышленные отзывы и рейтинги не используются.</div>`}
function contactLines(s){
  const rows=[];
  if(s.address) rows.push(`<div class="contact-line"><span class="contact-icon">⌖</span><div><small>Адрес</small><strong>${esc(s.address)}</strong></div></div>`);
  if(s.phone) rows.push(`<div class="contact-line"><span class="contact-icon">☎</span><div><small>Телефон</small><strong><a href="tel:${esc(s.phone)}">${esc(s.phoneDisplay||s.phone)}</a></strong></div></div>`);
  if(s.hours) rows.push(`<div class="contact-line"><span class="contact-icon">◷</span><div><small>Режим работы</small><strong>${esc(s.hours)}</strong></div></div>`);
  if(s.email) rows.push(`<div class="contact-line"><span class="contact-icon">✉</span><div><small>Email</small><strong><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></strong></div></div>`);
  if(s.whatsapp||s.telegram||s.vk){const links=[]; if(s.whatsapp)links.push(`<a href="${esc(s.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a>`);if(s.telegram)links.push(`<a href="${esc(s.telegram)}" target="_blank" rel="noopener">Telegram</a>`);if(s.vk)links.push(`<a href="${esc(s.vk)}" target="_blank" rel="noopener">ВКонтакте</a>`);rows.push(`<div class="contact-line"><span class="contact-icon">↗</span><div><small>Мессенджеры и соцсети</small><strong>${links.join(' · ')}</strong></div></div>`)}
  return rows.length?rows.join(''):`<div class="empty-state">Контактные данные пока не заполнены. Владелец может добавить адрес, телефон и график работы в панели управления.</div>`;
}
function mapBlock(s){
  if(s.mapUrl){return `<iframe src="${esc(s.mapUrl)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Карта расположения автосервиса"></iframe>`}
  if(s.address){return `<iframe src="https://www.google.com/maps?q=${encodeURIComponent(s.address)}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Карта расположения автосервиса"></iframe>`}
  return `<div class="map-placeholder"><div class="pin">⌖</div><h3>Расположение автосервиса</h3><p>Добавьте подтверждённый адрес в панели управления, чтобы показать карту и ссылку для построения маршрута.</p></div>`;
}
function fillServiceSelect(){document.querySelectorAll('select[name="service"]').forEach(sel=>{const selected=sel.value;sel.innerHTML='<option value="">Выберите услугу</option>'+SITE.services.map(x=>`<option>${esc(x.title)}</option>`).join('');sel.value=selected})}
function bindForms(){
 document.querySelectorAll('#lead-form').forEach(form=>form.addEventListener('submit',async e=>{
  e.preventDefault(); const status=$('.form-status',form);const btn=$('button[type="submit"]',form);btn.disabled=true;btn.textContent='Отправляем…';
  const data=Object.fromEntries(new FormData(form).entries());
  try{const r=await fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await r.json();if(!r.ok)throw new Error(result.error||'Не удалось отправить заявку');form.reset();status.textContent='Спасибо! Заявка принята. Администратор свяжется с вами.';status.style.display='block';}
  catch(err){status.textContent='Не удалось отправить заявку: '+err.message+'. Проверьте подключение базы данных и настройки API.';status.style.display='block';status.style.color='#ffb18b';}
  finally{btn.disabled=false;btn.textContent='Отправить заявку →'}
 }));
}
function renderHome(){
 $('#home-services').innerHTML=SITE.services.slice(0,8).map(serviceCard).join('');
 $('#home-advantages').innerHTML=SITE.advantages?.length?SITE.advantages.map(x=>`<article class="advantage"><div class="adv-icon">${esc(x.icon||'✦')}</div><h3>${esc(x.title)}</h3><p>${esc(x.text||'')}</p></article>`).join(''):`<div class="empty-state" style="grid-column:1/-1">Подтверждённые преимущества автосервиса появятся здесь после заполнения в панели управления.</div>`;
 $('#about-short').textContent=SITE.settings.aboutShort||'';
 $('#home-gallery').innerHTML=gallery((SITE.gallery||[]).slice(0,3));$('#home-reviews').innerHTML=reviews((SITE.reviews||[]).slice(0,3));
 $('#home-prices').innerHTML=priceList(allPrices().slice(0,6));
 $('#home-contacts').innerHTML=contactLines(SITE.settings);$('#home-map').innerHTML=mapBlock(SITE.settings);fillServiceSelect();bindForms();
}
function renderServices(){$('#services-list').innerHTML=SITE.services.map(serviceCard).join('')}
function renderService(){const slug=new URLSearchParams(location.search).get('slug');const x=SITE.services.find(s=>s.slug===slug)||SITE.services[0];if(!x){$('#service-detail').innerHTML='<section class="section"><div class="container">Услуги не найдены.</div></section>';return}document.title=`${x.title} — автосервис в Лобне`;$('#service-detail').innerHTML=`<section class="page-hero"><div class="container"><div class="breadcrumbs"><a href="index.html">Главная</a> / <a href="services.html">Услуги</a> / ${esc(x.title)}</div><div class="page-head"><span class="eyebrow">Услуга автосервиса</span><h1>${esc(x.title)} <span class="accent">в Лобне</span></h1><p>${esc(x.short||'')}</p></div></div></section><section class="section"><div class="container detail-layout"><div class="detail-copy"><img src="${esc(x.image)}" alt="${esc(x.title)}" loading="lazy"><h2 style="margin-top:28px">Об услуге</h2><p>${esc(x.description||x.short||'')}</p><a class="btn btn-primary" href="index.html#appointment">Записаться на услугу →</a></div><aside class="detail-aside"><h3>Уточнить стоимость и сроки</h3><p>Объём и стоимость работ зависят от автомобиля и результатов диагностики. Оставьте заявку, чтобы обсудить задачу.</p>${x.price?`<p><strong>Цена: ${esc(x.price)}</strong></p>`:''}<a class="btn btn-primary" href="index.html#appointment">Оставить заявку</a></aside></div></section>`}
function renderPrices(){$('#prices-full').innerHTML=priceList(allPrices())}
function renderWorks(){$('#works-gallery').innerHTML=gallery(SITE.gallery);$('#works-reviews').innerHTML=reviews(SITE.reviews)}
function renderAbout(){$('#about-full').innerHTML=`<p>${esc(SITE.settings.aboutFull||SITE.settings.aboutShort||'')}</p>${SITE.settings.guaranteeText?`<p><strong>${esc(SITE.settings.guaranteeText)}</strong></p>`:''}`}
function renderContacts(){$('#contacts-full').innerHTML=contactLines(SITE.settings);$('#contacts-map').innerHTML=mapBlock(SITE.settings);$('#route-button').innerHTML=SITE.settings.address?`<a class="btn btn-primary" target="_blank" rel="noopener" href="https://yandex.ru/maps/?text=${encodeURIComponent(SITE.settings.address)}">Построить маршрут →</a>`:'';fillServiceSelect();bindForms()}
(async()=>{try{await loadSite();nav();const page=document.body.dataset.page;({home:renderHome,services:renderServices,service:renderService,prices:renderPrices,works:renderWorks,about:renderAbout,contacts:renderContacts,privacy:()=>{}}[page]||(()=>{}))()}catch(e){console.error(e)}})();
