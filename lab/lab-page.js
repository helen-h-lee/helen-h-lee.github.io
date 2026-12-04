(() => {
  const languageStorageKey = 'portfolio-language';
  const copy = {
    ko: { back: '← 포트폴리오', title: 'LAB · 이하람', skip: '본문으로 건너뛰기' },
    en: { back: '← Portfolio', title: 'LAB · Haram Lee', skip: 'Skip to content' },
  };
  const root = document.querySelector('#lab-root');
  const back = document.querySelector('.lab-back');
  const skip = document.querySelector('.skip-link');
  const buttons = document.querySelectorAll('[data-lang]');
  let lang = 'ko';
  try {
    const saved = localStorage.getItem(languageStorageKey);
    if (Object.hasOwn(copy, saved)) lang = saved;
  } catch {
    // Use Korean when storage is unavailable.
  }

  function render() {
    document.documentElement.lang = lang;
    document.title = copy[lang].title;
    back.textContent = copy[lang].back;
    skip.textContent = copy[lang].skip;
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.lang === lang)));
    portfolioLab.render(root, lang);
  }

  buttons.forEach((button) => button.addEventListener('click', () => {
    if (lang === button.dataset.lang) return;
    lang = button.dataset.lang;
    try {
      localStorage.setItem(languageStorageKey, lang);
    } catch {
      // Language switching remains available for this visit.
    }
    render();
  }));
  render();
})();
