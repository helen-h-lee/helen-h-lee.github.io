// 다크/라이트 모드. <head>에서 바로 실행해 첫 화면부터 맞는 색으로 그립니다.
// 직접 고른 모드는 localStorage에 저장하고, 고른 적이 없으면 운영체제(브라우저) 설정을 따릅니다.
(() => {
  const storageKey = 'portfolio-theme';
  const root = document.documentElement;
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const copy = {
    ko: { light: '라이트 모드로 전환', dark: '다크 모드로 전환' },
    en: { light: 'Switch to light mode', dark: 'Switch to dark mode' },
  };

  function saved() {
    try {
      const value = localStorage.getItem(storageKey);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  function apply(theme) {
    root.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'light' ? '#f2f0eb' : '#121417';
    document.dispatchEvent(new CustomEvent('portfolio-themechange', { detail: { theme } }));
  }

  apply(saved() || (systemDark.matches ? 'dark' : 'light'));
  systemDark.addEventListener('change', (e) => {
    if (!saved()) apply(e.matches ? 'dark' : 'light');
  });

  const ICONS = {
    // 지금 다크일 때는 해(라이트로), 라이트일 때는 달(다크로)
    light: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6 13 13M3 13l1.4-1.4M11.6 4.4 13 3" stroke="currentColor" stroke-width="1.3"/></svg>',
    dark: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M13.5 10.2A5.8 5.8 0 0 1 5.8 2.5a5.8 5.8 0 1 0 7.7 7.7z" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
  };

  function mountToggle() {
    const host = document.querySelector('.topbar__right');
    if (!host || host.querySelector('.theme-toggle')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    const render = () => {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      const lang = root.lang === 'en' ? 'en' : 'ko';
      button.innerHTML = `${ICONS[next]}<span lang="en">${next}</span>`;
      button.setAttribute('aria-label', copy[lang][next]);
      button.title = copy[lang][next];
    };
    button.addEventListener('click', () => {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      try {
        localStorage.setItem(storageKey, next);
      } catch {
        // 저장이 막혀 있어도 이번 방문 동안은 전환됩니다.
      }
      apply(next);
    });
    document.addEventListener('portfolio-themechange', render);
    new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ['lang'] });
    render();
    const languages = host.querySelector('.languages');
    host.insertBefore(button, languages ? languages.nextSibling : null);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountToggle);
  else mountToggle();
})();
