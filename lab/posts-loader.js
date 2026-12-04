// LAB 공개 글은 data/lab-posts.json에 있으며 Pages CMS(app.pagescms.org)의 "LAB 글"에서 쓰고 고칩니다.
// '비공개(초안)'에 체크한 글은 사이트에 보이지 않습니다. 단, 저장소가 공개라 GitHub에서는 누구나 볼 수 있습니다.
// 이 파일은 JSON을 읽어 lab.js가 쓰는 publishedPosts로 바꾼 뒤 data-scripts의 스크립트를 순서대로 불러옵니다.
let publishedPosts = [];

(() => {
  const loader = document.currentScript;
  const text = (value) => (value == null ? '' : String(value));
  const tags = (value) => (Array.isArray(value) ? value.map(text).filter(Boolean).join(', ') : text(value));

  function toPost(entry, index) {
    const updated = text(entry?.updated);
    return {
      id: text(entry?.id) || `post-${index + 1}`,
      kind: text(entry?.kind),
      title: text(entry?.title),
      platform: text(entry?.platform),
      link: text(entry?.link),
      category: text(entry?.category),
      tags: tags(entry?.tags),
      body: text(entry?.body),
      updated: Number.isFinite(Date.parse(updated)) ? updated : '1970-01-01',
    };
  }

  async function readPosts() {
    // 내 컴퓨터에서 파일로 연 LAB은 브라우저 저장 글만 쓰는 로컬 편집기라 JSON을 읽지 않습니다.
    if (location.protocol === 'file:') return [];
    const response = await fetch(new URL('../data/lab-posts.json', loader.src), { cache: 'no-cache' });
    if (!response.ok) throw new Error(`lab-posts.json: ${response.status}`);
    const entries = await response.json();
    return (Array.isArray(entries) ? entries : [])
      .filter((entry) => entry && !entry.draft && entry.title && entry.body)
      .map(toPost);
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

  readPosts()
    .catch((error) => {
      console.error(error);
      return [];
    })
    .then((posts) => { publishedPosts = posts; })
    .then(() => loadScripts((loader.dataset.scripts || '').split(/\s+/).filter(Boolean)));
})();
