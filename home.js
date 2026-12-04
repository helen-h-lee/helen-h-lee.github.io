// 첫 화면(홈)의 소개 칼럼과 기록 수를 content.js 내용으로 채웁니다.
(() => {
  const copy = {
    ko: {
      info: '[소개]',
      infoText: '청주대학교 디지털 보안학과에 재학 중인 이하람입니다.',
      focus: '[활동 분야]',
      focusItems: ['정보보호 학술 연구 · K-PQC', '해킹 캠프 운영 지원', '사이버 보안 · 회복력 국제 교육'],
      certs: '[자격·어학]',
      contact: '[연락]',
      lab: 'LAB -> 라이트업 · 공부 노트',
      count: (n) => `공개 기록 ${n}개`,
    },
    en: {
      info: '[info]',
      infoText: 'Haram Lee, an undergraduate in Digital Security at Cheongju University.',
      focus: '[areas]',
      focusItems: ['Security research · K-PQC', 'Hacking camp staff', 'Cyber security & resilience, abroad'],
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
    $('#about-info').textContent = c.infoText;
    $('#about-intro').textContent = portfolioContent[lang].intro;
    $('#about-focus-h').textContent = c.focus;
    $('#about-focus').innerHTML = c.focusItems.map((text) => `<li>${esc(text)}</li>`).join('');
    $('#about-certs-h').textContent = c.certs;
    $('#about-certs').innerHTML = [...portfolioCertificates, ...portfolioLanguages]
      .map((cert) => `<li>${esc(cert.name[lang])} · ${esc(cert.grade[lang])}</li>`).join('');
    $('#about-contact-h').textContent = c.contact;
    $('#about-lab').textContent = c.lab;

    const total = portfolioContent[lang].items.length + portfolioAwards.length +
      portfolioCertificates.length + portfolioLanguages.length;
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
