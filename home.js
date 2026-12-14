// 첫 화면(홈)의 소개 · 바로가기 버튼 · 연락처와 기록 수를 data/profile.json · credentials.json · activities.json 내용으로 채웁니다.
(() => {
  const copy = {
    ko: {
      info: '[소개]',
      go: '[바로가기]',
      tabs: { activities: '활동', credentials: '자격·수상', profile: '프로필', lab: 'LAB · 라이트업 · 공부 노트' },
      contact: '[연락]',
      count: (n) => `공개 기록 ${n}개`,
    },
    en: {
      info: '[info]',
      go: '[explore]',
      tabs: { activities: 'Activities', credentials: 'Credentials', profile: 'Profile', lab: 'LAB · write-ups · study notes' },
      contact: '[connect]',
      count: (n) => `${n} public records`,
    },
  };

  const $ = (selector) => document.querySelector(selector);
  const currentLang = () => (document.documentElement.lang === 'en' ? 'en' : 'ko');

  function renderAbout(lang) {
    const c = copy[lang];
    $('#about-info-h').textContent = c.info;
    $('#about-info').textContent = portfolioHome[lang].about;
    $('#about-intro').textContent = portfolioContent[lang].intro;
    $('#about-go-h').textContent = c.go;
    document.querySelectorAll('[data-tab]').forEach((el) => { el.textContent = c.tabs[el.dataset.tab]; });
    $('#about-contact-h').textContent = c.contact;

    const total = portfolioContent[lang].items.length + portfolioAwards.length +
      portfolioCertificates.length + portfolioLanguages.length + portfolioEducation.length;
    const counter = $('#record-count');
    counter.textContent = String(total).padStart(2, '0');
    counter.setAttribute('aria-label', c.count(total));
  }

  function renderHome() {
    const lang = currentLang();
    renderAbout(lang);
  }

  document.addEventListener('portfolio-languagechange', renderHome);
  renderHome();
})();
