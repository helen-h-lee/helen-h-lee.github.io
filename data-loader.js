// data/*.json(Pages CMS에서 수정하는 내용)을 읽어 화면 스크립트가 쓰는 값으로 바꾼 뒤,
// data-scripts에 적힌 스크립트(app.js, home.js 등)를 순서대로 불러옵니다.
// JSON에 ko·en 두 언어가 함께 있으므로 언어를 바꿀 때 다시 읽지 않습니다.
let portfolioAwards = [];
let portfolioCertificates = [];
let portfolioLanguages = [];
let portfolioEducation = [];
let portfolioHome = { ko: { about: '', focus: [] }, en: { about: '', focus: [] } };

(() => {
  const loader = document.currentScript;
  const base = new URL('.', loader.src);
  const langs = ['ko', 'en'];
  const list = (value) => (Array.isArray(value) ? value : []);
  const text = (value) => (value == null ? '' : String(value));
  // { ko, en } 값을 언어별 문자열로 꺼냅니다. 영어를 비워 두면 한국어를 대신 보여 줍니다.
  const pick = (value, lang) => {
    if (value && typeof value === 'object') return text(value[lang] || value.ko || value.en);
    return text(value);
  };
  const both = (value) => ({ ko: pick(value, 'ko'), en: pick(value, 'en') });
  const doc = (entry) => ({ label: both(entry?.label), path: text(entry?.path) });
  const credential = (entry) => ({
    name: both(entry?.name),
    grade: both(entry?.grade),
    issuer: both(entry?.issuer),
    acquired: text(entry?.acquired),
    expires: text(entry?.expires) || null,
    documents: list(entry?.documents).map(doc).filter((d) => d.path),
  });

  async function readJson(name) {
    const response = await fetch(new URL(`data/${name}`, base), { cache: 'no-cache' });
    if (!response.ok) throw new Error(`${name}: ${response.status}`);
    return response.json();
  }

  function apply(profile, activities, credentials) {
    portfolioCertificates = list(credentials.certificates).map(credential);
    portfolioLanguages = list(credentials.languages).map(credential);
    portfolioAwards = list(credentials.awards).map((entry) => ({
      category: text(entry?.category),
      period: both(entry?.period),
      title: both(entry?.title),
      prize: both(entry?.prize),
    }));
    portfolioEducation = list(credentials.education).map((entry) => ({
      name: both(entry?.name),
      issuer: both(entry?.issuer),
      completed: text(entry?.completed),
      documents: list(entry?.documents).map(doc).filter((d) => d.path),
    }));
    for (const lang of langs) {
      const content = portfolioContent[lang];
      content.name = pick(profile.name, lang);
      content.school = pick(profile.school, lang);
      content.intro = pick(profile.intro, lang);
      content.email = text(profile.email);
      content.labels = list(profile.facts).map((fact) => pick(fact?.label, lang));
      content.values = list(profile.facts).map((fact) => pick(fact?.value, lang));
      content.items = list(activities).map((item) => ({
        title: pick(item?.title, lang),
        date: text(item?.date),
        role: pick(item?.role, lang),
        description: pick(item?.description, lang),
        tags: list(item?.tags).map(text).filter(Boolean),
        links: list(item?.links).map((link) => ({ label: pick(link?.label, lang), url: text(link?.url) })),
        images: list(item?.images).map((image) => ({
          src: text(image?.src),
          alt: pick(image?.caption, lang),
          caption: pick(image?.caption, lang),
        })),
      }));
      portfolioHome[lang] = {
        about: pick(profile.about, lang),
        focus: list(profile.focus).map((entry) => pick(entry, lang)).filter(Boolean),
      };
    }
  }

  function showError() {
    const message = location.protocol === 'file:'
      ? '내 컴퓨터에서 파일로 열면 내용(data/*.json)을 읽을 수 없습니다. README의 "내 컴퓨터에서 미리 보기"를 참고하세요.'
      : '내용을 불러오지 못했습니다. 잠시 후 새로고침해 주세요. · Could not load the content. Please refresh.';
    const note = document.createElement('p');
    note.className = 'data-error';
    note.setAttribute('role', 'alert');
    note.textContent = message;
    document.querySelector('#main')?.prepend(note);
  }

  function loadScripts(names) {
    return names.reduce((previous, name) => previous.then(() => new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL(name, loader.src).href;
      script.async = false;
      script.onload = resolve;
      script.onerror = reject;
      document.body.append(script);
    })), Promise.resolve());
  }

  Promise.all([readJson('profile.json'), readJson('activities.json'), readJson('credentials.json')])
    .then(([profile, activities, credentials]) => apply(profile, activities, credentials))
    .then(() => loadScripts((loader.dataset.scripts || '').split(/\s+/).filter(Boolean)))
    .catch((error) => {
      console.error(error);
      showError();
    });
})();
