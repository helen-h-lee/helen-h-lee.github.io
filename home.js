// 첫 화면(홈)의 소개 칼럼과 기록 수를 data/profile.json · credentials.json · activities.json 내용으로 채웁니다.
(() => {
  const copy = {
    ko: {
      info: '[소개]',
      focus: '[활동 분야]',
      certs: '[자격·어학]',
      contact: '[연락]',
      lab: 'LAB -> 라이트업 · 공부 노트',
      count: (n) => `공개 기록 ${n}개`,
    },
    en: {
      info: '[info]',
      focus: '[areas]',
      certs: '[credentials]',
      contact: '[connect]',
      lab: 'LAB -> write-ups · study notes',
      count: (n) => `${n} public records`,
    },
  };

  const $ = (selector) => document.querySelector(selector);
  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[c]);

  const currentLang = () => (document.documentElement.lang === 'en' ? 'en' : 'ko');

  function renderAbout(lang) {
    const c = copy[lang];
    $('#about-info-h').textContent = c.info;
    $('#about-info').textContent = portfolioHome[lang].about;
    $('#about-intro').textContent = portfolioContent[lang].intro;
    $('#about-focus-h').textContent = c.focus;
    $('#about-focus').innerHTML = portfolioHome[lang].focus.map((text) => `<li>${esc(text)}</li>`).join('');
    $('#about-certs-h').textContent = c.certs;
    $('#about-certs').innerHTML = [...portfolioCertificates, ...portfolioLanguages]
      .map((cert) => `<li>${esc(cert.name[lang])} · ${esc(cert.grade[lang])}</li>`).join('');
    $('#about-contact-h').textContent = c.contact;
    $('#about-lab').textContent = c.lab;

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
