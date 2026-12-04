const routes = ['home', 'activities', 'credentials', 'profile'];
const languageStorageKey = 'portfolio-language';
const main = document.querySelector('#main');
const routeContent = document.querySelector('#route-content');
const hero = document.querySelector('#home-hero');
const brand = document.querySelector('.brand');
const nav = document.querySelector('#nav');
const languageButtons = document.querySelectorAll('[data-lang]');
const pageCopy = {
  ko: {
    skip: '본문으로 건너뛰기',
    homeIntro: '이하람 개인 페이지',
    hero: '이하람 개인 페이지',
    contact: '연락처',
    navLabel: '메인 메뉴',
    home: '홈',
    headings: ['홈', '활동', '자격·수상', '프로필'],
  },
  en: {
    skip: 'Skip to content',
    homeIntro: 'Personal website',
    hero: 'Haram Lee · Personal website',
    contact: 'Contact',
    navLabel: 'Main navigation',
    home: 'Home',
    headings: ['Home', 'Activities', 'Credentials', 'Profile'],
  },
};

let lang = 'ko';
try {
  const savedLanguage = localStorage.getItem(languageStorageKey);
  if (Object.hasOwn(pageCopy, savedLanguage)) lang = savedLanguage;
} catch {
  // Use Korean when storage is unavailable.
}

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function koreanDateKey(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const value = (type) => parts.find((part) => part.type === type).value;
  return `${value('year')}-${value('month')}-${value('day')}`;
}

// ---------- 공통 조각 ----------
const ui = {
  ko: {
    kicker: ['', 'SYS // 01 — ACTIVITIES', 'SYS // 02 — CREDENTIALS', 'SYS // 03 — PROFILE'],
    period: '기간', role: '역할', detail: '[상세]', index: '[목록]',
    valid: '유효', completed: '이수', expired: '만료', validThrough: '유효기간', noExpiry: '유효기간 없음',
    groups: { certs: '자격증', awards: '수상', languages: '어학', education: '교육 이수', past: '지난 자격' },
    eduSlot: '교육 이수 내역 추가 예정',
    photoSlot: '사진 자리',
    intro: '[소개]', facts: '[기본 정보]', skills: '[기술 · 관심 분야]', skillsSlot: ['기술 스택 자리', '관심 분야 자리', '사용 도구 자리'],
    contact: '[연락]', labLink: 'LAB -> 라이트업 · 공부 노트',
  },
  en: {
    kicker: ['', 'SYS // 01 — ACTIVITIES', 'SYS // 02 — CREDENTIALS', 'SYS // 03 — PROFILE'],
    period: 'Period', role: 'Role', detail: '[detail]', index: '[index]',
    valid: 'Valid', completed: 'Completed', expired: 'Expired', validThrough: 'Valid through', noExpiry: 'No expiration date',
    groups: { certs: 'Certifications', awards: 'Awards', languages: 'Languages', education: 'Education', past: 'Past qualifications' },
    eduSlot: 'Courses to be added',
    photoSlot: 'Photo slot',
    intro: '[info]', facts: '[facts]', skills: '[skills · interests]', skillsSlot: ['Tech stack slot', 'Interests slot', 'Tools slot'],
    contact: '[connect]', labLink: 'LAB -> write-ups · study notes',
  },
};
const slot = (text, extra = '') => `<div class="wf-slot ${extra}"><span>${escapeText(text)}</span></div>`;
const pad2 = (n) => String(n).padStart(2, '0');

// ---------- 활동: 왼쪽 목록 + 오른쪽 상세 ----------
let selectedActivity = 0;
function activityDetail(content, index) {
  const t = ui[lang];
  const item = content.items[index];
  if (!item) return '';
  return `<p class="wf-label">${t.detail} ${pad2(index + 1)} / ${pad2(content.items.length)}</p>
    <h2 class="act-title">${escapeText(item.title)}</h2>
    <dl class="wf-facts">
      <div><dt>${t.period}</dt><dd>${escapeText(item.date)}</dd></div>
      <div><dt>${t.role}</dt><dd>${escapeText(item.role)}</dd></div>
    </dl>
    <p class="act-desc">${escapeText(item.description)}</p>
    ${activityExtras(item)}`;
}
// data/activities.json 활동 항목에 images · links · tags를 넣었을 때만 표시합니다. 없으면 아무 칸도 만들지 않습니다.
const safeUrl = (value) => /^(https?:\/\/|\/?assets\/)/i.test(String(value || '')) ? String(value) : '';
function activityExtras(item) {
  const images = (Array.isArray(item.images) ? item.images : []).filter((image) => safeUrl(image?.src));
  const links = (Array.isArray(item.links) ? item.links : []).filter((link) => safeUrl(link?.url));
  const tags = (Array.isArray(item.tags) ? item.tags : []).filter(Boolean);
  const parts = [];
  if (images.length) {
    parts.push(`<div class="act-media">${images.map((image) => `<figure>
      <img src="${escapeText(encodeURI(safeUrl(image.src)))}" alt="${escapeText(image.alt || '')}" loading="lazy">
      ${image.caption ? `<figcaption>${escapeText(image.caption)}</figcaption>` : ''}
    </figure>`).join('')}</div>`);
  }
  if (links.length) {
    parts.push(`<div class="act-links">${links.map((link) =>
      `<a class="link" href="${escapeText(encodeURI(safeUrl(link.url)))}" target="_blank" rel="noopener noreferrer">${escapeText(link.label || link.url)} ↗</a>`).join('')}</div>`);
  }
  if (tags.length) parts.push(`<p class="act-tags">${tags.map((tag) => `<span>#${escapeText(tag)}</span>`).join('')}</p>`);
  return parts.join('');
}
function activities(content) {
  const t = ui[lang];
  if (selectedActivity >= content.items.length) selectedActivity = 0;
  const rows = content.items.map((item, i) => `
    <li><button type="button" class="act-row" data-activity="${i}" aria-pressed="${i === selectedActivity}" aria-controls="act-detail">
      <span class="act-row__no">${pad2(i + 1)}</span>
      <span class="act-row__date">${escapeText(item.date)}</span>
      <span class="act-row__title">${escapeText(item.title)}</span>
      <span class="act-row__role">${escapeText(item.role)}</span>
    </button></li>`).join('');
  return `<div class="wf-activities">
    <section class="act-index"><p class="wf-label">${t.index}</p><ol>${rows}</ol></section>
    <article class="act-detail wf-panel" id="act-detail" aria-live="polite">${activityDetail(content, selectedActivity)}</article>
  </div>`;
}

// ---------- 자격·수상: 요약 수치 + 분류별 카드 ----------
function certCard(entry, today) {
  const t = ui[lang];
  const expired = entry.expires && entry.expires < today;
  const docs = docLinks(entry.documents);
  return `<article class="cred-card${expired ? ' is-expired' : ''}">
    <header><span class="cred-status">${expired ? t.expired : t.valid}</span><time datetime="${escapeText(entry.acquired)}">${escapeText(entry.acquired)}</time></header>
    <h3>${escapeText(entry.name[lang])}</h3>
    <p class="cred-grade">${escapeText(entry.grade[lang])}</p>
    <p class="cred-issuer">${escapeText(entry.issuer[lang])}</p>
    <p class="cred-valid">${entry.expires ? `${t.validThrough} · ${escapeText(entry.expires)}` : t.noExpiry}</p>
    <div class="cred-docs">${docs}</div>
  </article>`;
}
function docLinks(documents) {
  return documents.map((d) =>
    `<a class="link" href="${escapeText(encodeURI(d.path))}" target="_blank" rel="noopener noreferrer">${escapeText(d.label[lang])} · PDF</a>`).join('');
}
function educationCard(entry) {
  return `<article class="cred-card">
    <header><span class="cred-status">${escapeText(ui[lang].completed)}</span>${entry.completed ? `<time datetime="${escapeText(entry.completed)}">${escapeText(entry.completed)}</time>` : ''}</header>
    <h3>${escapeText(entry.name[lang])}</h3>
    <p class="cred-issuer">${escapeText(entry.issuer[lang])}</p>
    ${entry.documents.length ? `<div class="cred-docs">${docLinks(entry.documents)}</div>` : ''}
  </article>`;
}
function credGroup(id, title, cards) {
  return `<section class="cred-group" id="cred-${id}">
    <h2>[${escapeText(title)}] <span>${pad2(cards.count)}</span></h2>
    <div class="cred-grid">${cards.html}</div>
  </section>`;
}
function credentials() {
  const t = ui[lang];
  const today = koreanDateKey();
  const active = portfolioCertificates.filter(({ expires }) => !expires || expires >= today);
  const past = portfolioCertificates.filter(({ expires }) => expires && expires < today);
  const awardCards = portfolioAwards.map((a) => `<article class="cred-card cred-card--award">
      <header><span class="cred-status">${escapeText(a.prize[lang])}</span><span>${escapeText(a.period[lang])}</span></header>
      <h3>${escapeText(a.title[lang])}</h3>
    </article>`).join('');
  const stats = [
    ['certs', t.groups.certs, active.length],
    ['awards', t.groups.awards, portfolioAwards.length],
    ['languages', t.groups.languages, portfolioLanguages.length],
    ['education', t.groups.education, portfolioEducation.length],
  ];
  return `<div class="cred-summary">${stats.map(([id, label, n]) =>
      `<button type="button" class="cred-stat" data-jump="cred-${id}"><span class="cred-stat__n">${pad2(n)}</span><span>${escapeText(label)}</span></button>`).join('')}</div>
    ${credGroup('certs', t.groups.certs, { count: active.length, html: active.map((c) => certCard(c, today)).join('') })}
    ${credGroup('awards', t.groups.awards, { count: portfolioAwards.length, html: awardCards })}
    ${credGroup('languages', t.groups.languages, { count: portfolioLanguages.length, html: portfolioLanguages.map((c) => certCard(c, today)).join('') })}
    ${credGroup('education', t.groups.education, portfolioEducation.length
      ? { count: portfolioEducation.length, html: portfolioEducation.map(educationCard).join('') }
      : { count: 0, html: slot(t.eduSlot, 'wf-slot--card') })}
    ${past.length ? credGroup('past', t.groups.past, { count: past.length, html: past.map((c) => certCard(c, today)).join('') }) : ''}`;
}

// ---------- 프로필: ID 카드 + 정보 ----------
function profile(content, labels) {
  const t = ui[lang];
  const facts = content.labels.map((label, i) =>
    `<div><dt>${escapeText(label)}</dt><dd>${escapeText(content.values[i] || '')}</dd></div>`).join('');
  return `<div class="wf-profile">
    <aside class="id-card wf-panel">
      ${slot(t.photoSlot, 'wf-slot--photo')}
      <p class="id-card__name" lang="en">HARAM LEE</p>
      <p class="id-card__ko" lang="ko">이하람 · HELEN</p>
      <p class="id-card__role">${escapeText(content.school)}</p>
      <p class="id-card__code" aria-hidden="true">ID // HLEE-2026 · CHEONGJU-UNIV</p>
      <div class="id-card__bars" aria-hidden="true"></div>
    </aside>
    <div class="profile-main">
      <section class="wf-panel"><h2>${t.intro}</h2><p>${escapeText(content.intro)}</p></section>
      <section class="wf-panel"><h2>${t.facts}</h2><dl class="wf-facts wf-facts--rows">${facts}</dl></section>
      <section class="wf-panel"><h2>${t.skills}</h2><div class="wf-slot-row">${t.skillsSlot.map((s) => slot(s)).join('')}</div></section>
      <section class="wf-panel site-contact"><h2>${t.contact}</h2>
        <div class="contact-links" role="group" aria-label="${labels.contact}">
          <a href="https://github.com/helen-h-lee" target="_blank" rel="noopener noreferrer">GitHub -&gt; helen-h-lee</a>
          <a href="mailto:${escapeText(content.email)}">Mail -&gt; ${escapeText(content.email)}</a>
          <a href="lab/">${t.labLink}</a>
        </div>
      </section>
    </div>
  </div>`;
}

function translate(labels) {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-copy]').forEach((element) => {
    element.textContent = labels[element.dataset.copy];
  });
  nav.setAttribute('aria-label', labels.navLabel);
  hero.querySelector('.contact-links').setAttribute('aria-label', labels.contact);
  const mail = hero.querySelector('a[href^="mailto:"]');
  mail.href = `mailto:${portfolioContent[lang].email}`;
  mail.textContent = `Mail -> ${portfolioContent[lang].email}`;
  languageButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
  });

}

function currentRoute() {
  const hash = location.hash.slice(1);
  const view = new URLSearchParams(location.search).get('view');
  // 페이지 안 이동용 #앵커(#cred-certs 등)는 화면 이름으로 보지 않습니다.
  const hashRoute = routes.includes(hash) ? hash : '';
  return hashRoute || view || 'home';
}

let activeRoute = 'home';
function render() {
  const labels = pageCopy[lang];
  const content = portfolioContent[lang];
  const route = currentRoute();
  const isHome = route === 'home';
  const index = routes.indexOf(route);
  const title = isHome ? labels.hero : labels.headings[index] || content.notFound;
  activeRoute = route;
  document.body.dataset.view = route;

  for (const [i, link] of [...nav.querySelectorAll('a')].entries()) {
    link.textContent = labels.headings[i + 1];
    if (i + 1 === index) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  brand.setAttribute('aria-label', `H.LEE · ${labels.home}`);
  if (isHome) brand.setAttribute('aria-current', 'page');
  else brand.removeAttribute('aria-current');

  document.title = isHome ? title : `${title} · ${content.name}`;
  hero.hidden = !isHome;
  routeContent.hidden = isHome;
  if (isHome) return;

  const views = {
    activities: () => activities(content),
    credentials,
    profile: () => profile(content, labels),
  };
  const body = Object.hasOwn(views, route) ? views[route]() : `
    <p>${escapeText(content.notFoundDescription)}</p>
    <a class="btn btn--primary" href="index.html">${escapeText(content.backHome)} →</a>`;
  const subtitle = [null, content.activities, content.credentials, content.profile][index] || '';
  routeContent.innerHTML = `<div class="route-page route-page--${escapeText(route)}">
    <header class="page-heading">
      <p class="page-kicker" aria-hidden="true">${ui[lang].kicker[index] || 'SYS // 404'}</p>
      <h1>${escapeText(title)}</h1>
      ${subtitle ? `<p class="page-sub">${escapeText(subtitle)}</p>` : ''}
    </header>
    ${body}
  </div>`;
}

function navigate() {
  if (activeRoute === currentRoute()) return;
  render();
  window.scrollTo(0, 0);
  const heading = (activeRoute === 'home' ? hero : routeContent).querySelector('h1');
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

languageButtons.forEach((button) => button.addEventListener('click', () => {
  if (lang === button.dataset.lang) return;
  lang = button.dataset.lang;
  try {
    localStorage.setItem(languageStorageKey, lang);
  } catch {
    // Language switching remains available for this visit.
  }
  translate(pageCopy[lang]);
  render();
  document.dispatchEvent(new Event('portfolio-languagechange'));
}));

document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
      event.ctrlKey || event.shiftKey || event.altKey || !event.target.closest) return;
  const link = event.target.closest('a[href]');
  if (!link || link.target || link.hasAttribute('download')) return;
  const href = link.getAttribute('href');
  if (href !== 'index.html' && !/^\?view=(activities|credentials|profile)$/.test(href)) return;
  const url = new URL(href, location.href);
  if (url.href === location.href) {
    event.preventDefault();
    return;
  }
  try {
    history.pushState(null, '', url);
  } catch {
    return;
  }
  event.preventDefault();
  navigate();
});
routeContent.addEventListener('click', (event) => {
  const jump = event.target.closest('[data-jump]');
  if (jump) {
    const target = routeContent.querySelector(`#${CSS.escape(jump.dataset.jump)}`);
    if (target) {
      target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      const heading = target.querySelector('h2');
      if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    }
    return;
  }
  const row = event.target.closest('[data-activity]');
  if (!row) return;
  selectedActivity = Number(row.dataset.activity);
  routeContent.querySelectorAll('[data-activity]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button === row));
  });
  const detail = routeContent.querySelector('#act-detail');
  if (detail) detail.innerHTML = activityDetail(portfolioContent[lang], selectedActivity);
});
window.addEventListener('popstate', navigate);
window.addEventListener('hashchange', navigate);

let lastCertificateDate = koreanDateKey();
function refreshDate() {
  const today = koreanDateKey();
  if (today === lastCertificateDate) return;
  lastCertificateDate = today;
  if (activeRoute === 'credentials') render();
}

translate(pageCopy[lang]);
render();
setInterval(refreshDate, 60000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshDate();
});
