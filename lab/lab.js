const portfolioLab = (() => {
  const key = 'haram-lab-writeups-v1';
  // The static site has no authentication service. The file copy is the local editor.
  const canWrite = location.protocol === 'file:';
  const categories = ['Web', 'Pwn', 'Reversing', 'Crypto', 'Forensics', 'Network', 'System', 'Misc'];
  const kinds = ['writeup', 'note'];
  const phrases = {
    ko: {
      heading: '라이트업 · 공부 노트', kind: '종류', kinds: '모든 글', writeup: '라이트업', note: '공부 노트', intro: '워게임 풀이 과정을 기록하고, 플랫폼과 분야별로 다시 찾아보세요.',
      create: '새 글 쓰기', import: '파일 가져오기', storage: '기록은 이 브라우저에 저장됩니다. Markdown으로 내려받아 보관할 수 있습니다.',
      search: '검색', all: '모든 분야', platforms: '모든 플랫폼', empty: '저장된 글이 없습니다.',
      noMatches: '검색 조건에 맞는 글이 없습니다.', title: '제목', platform: '플랫폼·출처', category: '분야',
      tags: '태그', tagsHint: '쉼표로 구분', link: '문제 링크', linkHint: 'https://', linkOpen: '문제 바로가기', linkInvalid: '문제 링크는 http:// 또는 https://로 시작해야 합니다.',
      draftSave: '임시저장', draftSaved: '임시저장됨', draftRestored: '임시저장본을 불러왔습니다', draftDiscard: '임시저장 버리기', draftResume: '임시저장 이어쓰기', draftBadge: '임시저장', draftFail: '임시저장할 수 없습니다. 브라우저 저장 공간을 확인해 주세요.', body: '본문 (Markdown)', save: '저장', cancel: '닫기', edit: '수정',
      export: 'Markdown 내려받기', created: '글을 저장했습니다.', fail: '기록을 저장할 수 없습니다. 브라우저 저장 공간을 확인하거나 파일로 내려받으세요.',
      loadFail: '저장된 기록을 읽을 수 없습니다. 기존 데이터 보호를 위해 저장을 중지했습니다.',
      importFail: 'Markdown 또는 텍스트 파일(최대 1 MB)을 선택해 주세요.',
      discard: '작성 중인 변경 내용을 닫을까요?', newTitle: '새 글', editTitle: '글 수정',
      required: '제목과 본문을 입력해 주세요. 라이트업은 플랫폼도 필요합니다.', recent: '최근 수정순', alphabetical: '제목순', sort: '정렬', count: '개 기록',
      copyLink: '링크 복사', copied: '링크를 복사했습니다', copyFail: '복사하지 못했습니다. 주소창의 링크를 복사해 주세요.', allPosts: '← 모든 글', notFound: '링크의 글을 찾을 수 없습니다. 삭제되었거나 비공개로 바뀌었을 수 있습니다.',
    },
    en: {
      heading: 'Write-ups · Study notes', kind: 'Type', kinds: 'All posts', writeup: 'Write-up', note: 'Study note', intro: 'Document your wargame solutions and find them by platform or category.',
      create: 'New post', import: 'Import a file', storage: 'Records are saved in this browser. Download Markdown to keep a copy.',
      search: 'Search', all: 'All categories', platforms: 'All platforms', empty: 'No saved posts yet.',
      noMatches: 'No posts match these filters.', title: 'Title', platform: 'Platform / source', category: 'Category',
      tags: 'Tags', tagsHint: 'Comma-separated', link: 'Challenge link', linkHint: 'https://', linkOpen: 'Open challenge', linkInvalid: 'The challenge link must start with http:// or https://.',
      draftSave: 'Save draft', draftSaved: 'Draft saved', draftRestored: 'Restored your saved draft', draftDiscard: 'Discard draft', draftResume: 'Resume draft', draftBadge: 'Draft', draftFail: 'Could not save the draft. Check browser storage.', body: 'Body (Markdown)', save: 'Save', cancel: 'Close', edit: 'Edit',
      export: 'Download Markdown', created: 'Post saved.', fail: 'Could not save the record. Check browser storage or download a copy.',
      loadFail: 'Saved records could not be read. Saving is disabled to protect the existing data.',
      importFail: 'Choose a Markdown or text file up to 1 MB.',
      discard: 'Close without saving your changes?', newTitle: 'New post', editTitle: 'Edit post',
      required: 'Enter a title and body. Write-ups also need a platform.', recent: 'Latest edits', alphabetical: 'Title', sort: 'Sort', count: 'records',
      copyLink: 'Copy link', copied: 'Link copied', copyFail: 'Could not copy. Copy the link from the address bar.', allPosts: '← All posts', notFound: 'The linked post could not be found. It may have been removed or made private.',
    },
  };

  const state = { query: '', kind: '', category: '', platform: '', order: 'recent', selected: '', draft: null, dirty: false };
  const blank = { kind: 'writeup', title: '', platform: '', link: '', category: 'Web', tags: '', body: '' };
  const fieldNames = Object.keys(blank);
  const draftKey = 'haram-lab-drafts-v1';
  const isLink = (value) => /^https?:\/\/\S+$/i.test(value);

  // 글마다 공유 링크: lab/?post=<id> 를 열면 그 글 하나만 보입니다.
  const sharedId = () => new URLSearchParams(location.search).get('post') || '';
  function postUrl(id) {
    const url = new URL(location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('post', id);
    return url.href;
  }
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch { copied = false; }
      area.remove();
      return copied;
    }
  }

  // 임시저장: 글마다(새 글은 'new') 마지막 작성 내용을 브라우저에 따로 보관합니다.
  function readDrafts() {
    try {
      const drafts = JSON.parse(localStorage.getItem(draftKey) ?? '{}');
      return drafts && typeof drafts === 'object' && !Array.isArray(drafts) ? drafts : {};
    } catch {
      return {};
    }
  }
  function storedDraft(slot) {
    const entry = readDrafts()[slot];
    if (!entry || typeof entry !== 'object' || !entry.draft || !Number.isFinite(Date.parse(entry.savedAt))) return null;
    const draft = {};
    for (const field of fieldNames) {
      draft[field] = typeof entry.draft[field] === 'string' ? entry.draft[field] : blank[field];
    }
    if (!kinds.includes(draft.kind)) draft.kind = blank.kind;
    if (!categories.includes(draft.category)) draft.category = blank.category;
    return { draft, savedAt: entry.savedAt };
  }
  function writeDraft(slot, draft) {
    const drafts = readDrafts();
    const copy = {};
    for (const field of fieldNames) copy[field] = draft[field] ?? '';
    drafts[slot] = { draft: copy, savedAt: new Date().toISOString() };
    try {
      localStorage.setItem(draftKey, JSON.stringify(drafts));
      return drafts[slot].savedAt;
    } catch {
      return '';
    }
  }
  function clearDraft(slot) {
    const drafts = readDrafts();
    if (!(slot in drafts)) return;
    delete drafts[slot];
    try {
      localStorage.setItem(draftKey, JSON.stringify(drafts));
    } catch {
      // The draft stays; it is harmless.
    }
  }

  // Records saved before study notes existed have no kind: they are write-ups.
  function normalize(records) {
    return records.map((record) => ({
      ...record,
      kind: kinds.includes(record.kind) ? record.kind : 'writeup',
      link: typeof record.link === 'string' && isLink(record.link) ? record.link : '',
    }));
  }

  function read() {
    try {
      const records = JSON.parse(localStorage.getItem(key) ?? '[]');
      const fields = ['id', 'title', 'platform', 'category', 'tags', 'body', 'updated'];
      if (!Array.isArray(records) || !records.every((record) =>
        record && fields.every((field) => typeof record[field] === 'string') &&
        Number.isFinite(Date.parse(record.updated))
      )) throw new Error('Invalid write-up data');
      return normalize(records);
    } catch {
      return null;
    }
  }

  function element(tag, value, className) {
    const node = document.createElement(tag);
    if (value) node.textContent = value;
    if (className) node.className = className;
    return node;
  }

  function button(label, callback, primary = false) {
    const control = element('button', label, `btn btn--${primary ? 'primary' : 'secondary'}`);
    control.type = 'button';
    control.addEventListener('click', callback);
    return control;
  }

  // 간단한 Markdown 렌더러: 제목(#~######), 구분선(---), 굵게/기울임/취소선, `코드`, 코드 블록,
  // 목록(-, *, 1.), 인용(>), 링크. HTML은 해석하지 않고 글자 그대로 보여 줍니다.
  const safeHref = (value) => /^(https?:|mailto:|#|\.{0,2}\/)/i.test(value) || !/^[a-z][\w+.-]*:/i.test(value);
  function inline(text, parent) {
    const rules = [
      [/\\([\\`*_~[\]()#>+.!-])/, (m) => m[1]],
      [/`([^`]+)`/, (m) => element('code', m[1])],
      [/\*\*(?=\S)([\s\S]*?\S)\*\*|__(?=\S)([\s\S]*?\S)__(?!\w)/, (m) => inline(m[1] ?? m[2], element('strong'))],
      [/~~(?=\S)([\s\S]*?\S)~~/, (m) => inline(m[1], element('del'))],
      [/\*(?=[^\s*])([\s\S]*?[^\s*])\*|(?<![\w])_(?=\S)([\s\S]*?\S)_(?!\w)/, (m) => inline(m[1] ?? m[2], element('em'))],
      [/\[([^\]]+)\]\(\s*<?([^\s)>]+)>?\s*\)/, (m) => {
        if (!safeHref(m[2])) return m[0];
        const link = inline(m[1], element('a'));
        link.href = m[2];
        if (/^https?:/i.test(m[2])) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
        return link;
      }],
      [/<(https?:\/\/[^\s>]+)>|(?<![("'\w])(https?:\/\/[^\s<]*[^\s<.,:;!?)'"])/, (m) => {
        const url = m[1] ?? m[2];
        const link = element('a', url);
        link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
        return link;
      }],
    ];
    while (text) {
      let best = null;
      for (const [pattern, make] of rules) {
        const m = pattern.exec(text);
        if (m && (!best || m.index < best.m.index)) best = { m, make };
      }
      if (!best) { parent.append(text); break; }
      if (best.m.index) parent.append(text.slice(0, best.m.index));
      parent.append(best.make(best.m));
      text = text.slice(best.m.index + best.m[0].length);
    }
    return parent;
  }

  function solutionNotes(markdown) {
    const notes = element('div', '', 'lab-body');
    const lines = markdown.replace(/\t/g, '    ').split(/\r?\n/);
    const isHr = (line) => /^ {0,3}([-*_])( *\1){2,} *$/.test(line);
    const listItem = (line) => line.match(/^( *)([-*+]|\d{1,9}[.)]) +(.*)$/);
    const isBlockStart = (line) => /^ {0,3}(```|~~~|#{1,6}(\s|$)|>)/.test(line) || isHr(line) || listItem(line);

    function blocks(source, target) {
      let i = 0;
      while (i < source.length) {
        const line = source[i];
        const fence = line.match(/^ *(```+|~~~+)\s*([\w+#.-]*)/);
        if (fence) {
          const body = [];
          i += 1;
          while (i < source.length && !source[i].trimStart().startsWith(fence[1])) body.push(source[i++]);
          i += 1;
          const block = element('pre');
          const code = element('code', body.join('\n'));
          if (fence[2]) code.dataset.lang = fence[2];
          block.append(code);
          target.append(block);
        } else if (/^ {0,3}#{1,6}(\s|$)/.test(line)) {
          const level = line.trim().match(/^#+/)[0].length;
          // 글 제목이 h2이므로 본문의 # 는 h3 부터 시작합니다.
          const heading = element(`h${Math.min(level + 2, 6)}`, '', `lab-h${level}`);
          inline(line.trim().replace(/^#+\s*/, '').replace(/\s+#+\s*$/, ''), heading);
          target.append(heading);
          i += 1;
        } else if (isHr(line)) {
          target.append(element('hr'));
          i += 1;
        } else if (/^ {0,3}>/.test(line)) {
          const quoted = [];
          while (i < source.length && /^ {0,3}>/.test(source[i])) quoted.push(source[i++].replace(/^ {0,3}> ?/, ''));
          target.append(blocks(quoted, element('blockquote')));
        } else if (listItem(line)) {
          const first = listItem(line);
          const ordered = /\d/.test(first[2]);
          const list = element(ordered ? 'ol' : 'ul');
          if (ordered && parseInt(first[2], 10) !== 1) list.start = parseInt(first[2], 10);
          const indent = first[1].length;
          while (i < source.length) {
            const item = listItem(source[i]);
            if (!item || item[1].length !== indent || /\d/.test(item[2]) !== ordered) break;
            const content = [item[3]];
            const width = item[1].length + item[2].length + 1;
            i += 1;
            while (i < source.length) {
              const next = source[i];
              const nested = listItem(next);
              if (!next.trim()) {
                if (i + 1 < source.length && /^ {2,}\S/.test(source[i + 1]) && source[i + 1].search(/\S/) > indent) { content.push(''); i += 1; continue; }
                break;
              }
              if (nested && nested[1].length <= indent) break;
              if (!nested && next.search(/\S/) <= indent && isBlockStart(next)) break;
              content.push(next.search(/\S/) >= width ? next.slice(width) : next.trimStart());
              i += 1;
            }
            const li = element('li');
            const simple = content.length === 1 || content.slice(1).every((part) => part && !isBlockStart(part));
            if (simple) inline(content.join('\n'), li);
            else blocks(content, li);
            list.append(li);
            while (i < source.length && !source[i].trim() && listItem(source[i + 1] || '')?.[1].length === indent) i += 1;
          }
          target.append(list);
        } else if (!line.trim()) {
          i += 1;
        } else {
          const paragraph = [];
          while (i < source.length && source[i].trim() && !(paragraph.length && isBlockStart(source[i]))) paragraph.push(source[i++].trim());
          target.append(inline(paragraph.join('\n'), element('p')));
        }
      }
      return target;
    }
    return blocks(lines, notes);
  }

  function download(record) {
    const metadata = JSON.stringify({
      kind: record.kind, title: record.title, platform: record.platform, link: record.link || '', category: record.category, tags: record.tags,
    }).replace(/--/g, '\\u002d\\u002d');
    const blob = new Blob([`<!-- portfolio-lab ${metadata} -->\n`, record.body], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${record.title.replace(/[<>:"/\\|?*\x00-\x1f]/g, '-').slice(0, 90) || record.kind}.md`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function importDraft(file) {
    if (!/\.(md|markdown|txt)$/i.test(file.name) || file.size > 1024 * 1024) throw new Error('Unsupported file');
    let body = (await file.text()).replace(/^\uFEFF/, '');
    const metadata = body.match(/^<!-- portfolio-lab (.+) -->\r?\n/);
    const draft = { ...blank, title: body.match(/^#\s+(.+)$/m)?.[1] || file.name.replace(/\.[^.]+$/, '') };
    if (metadata) {
      try {
        const parsed = JSON.parse(metadata[1]);
        for (const field of ['title', 'platform', 'tags']) {
          if (typeof parsed[field] === 'string') draft[field] = parsed[field];
        }
        if (typeof parsed.link === 'string' && isLink(parsed.link)) draft.link = parsed.link;
        if (categories.includes(parsed.category)) draft.category = parsed.category;
        if (kinds.includes(parsed.kind)) draft.kind = parsed.kind;
        body = body.slice(metadata[0].length);
      } catch {
        // Keep the full document when its metadata cannot be read.
      }
    }
    return { ...draft, body };
  }

  function render(host, language) {
    const t = phrases[language];
    const records = canWrite ? read() : normalize(publishedPosts);
    const lab = element('div', '', 'route-page wrap lab');
    const heading = element('header', '', 'lab-heading');
    const intro = element('div');
    intro.append(element('h1', 'LAB'), element('p', t.heading, 'lab-intro'));
    const label = (record) => [t[record.kind], record.platform, record.category].filter(Boolean).join(' / ');
    const status = element('p', records ? '' : t.loadFail, 'lab-status');
    status.setAttribute('role', 'status');

    const dialog = element('dialog', '', 'lab-dialog');
    dialog.setAttribute('aria-labelledby', 'lab-editor-title');
    const fileInput = element('input');
    fileInput.type = 'file';
    fileInput.accept = '.md,.markdown,.txt';
    fileInput.hidden = true;
    const actions = element('div', '', 'lab-actions');
    const create = button(t.create, () => openEditor(blank), true);
    actions.append(create, button(t.import, () => fileInput.click()), fileInput);
    const drafts = canWrite ? readDrafts() : {};
    const latestSlot = Object.keys(drafts)
      .filter((slot) => storedDraft(slot))
      .sort((a, b) => drafts[b].savedAt.localeCompare(drafts[a].savedAt))[0];
    if (latestSlot) {
      const draftCount = Object.keys(drafts).filter((slot) => storedDraft(slot)).length;
      actions.append(button(`${t.draftResume} (${draftCount})`, () => {
        const original = latestSlot === 'new' ? null : (records ?? []).find((record) => record.id === latestSlot);
        openEditor(original ?? { ...blank, id: latestSlot === 'new' ? undefined : latestSlot });
      }));
    }
    heading.append(intro);
    if (canWrite) heading.append(actions);
    fileInput.addEventListener('change', async () => {
      const [file] = fileInput.files;
      fileInput.value = '';
      if (!file) return;
      try {
        const draft = await importDraft(file);
        if (lab.isConnected && !dialog.open) openEditor(draft, true);
      } catch {
        status.textContent = t.importFail;
      }
    });

    function select(label, options, value) {
      const control = element('select');
      control.setAttribute('aria-label', label);
      for (const [id, name] of options) control.add(new Option(name, id));
      control.value = value;
      return control;
    }

    const tools = element('div', '', 'lab-tools');
    const search = element('input');
    search.type = 'search';
    search.placeholder = t.search;
    search.setAttribute('aria-label', t.search);
    search.value = state.query;
    const kind = select(t.kind, [['', t.kinds], ...kinds.map((item) => [item, t[item]])], state.kind);
    const category = select(t.category, [['', t.all], ...categories.map((item) => [item, item])], state.category);
    const platforms = [...new Set((records ?? []).map((record) => record.platform))].sort();
    if (!platforms.includes(state.platform)) state.platform = '';
    const platform = select(t.platform, [['', t.platforms], ...platforms.map((item) => [item, item])], state.platform);
    const order = select(t.sort, [['recent', t.recent], ['title', t.alphabetical]], state.order);
    tools.append(search, kind, platform, category);
    if (records?.length) tools.append(order);

    const count = element('p', '', 'lab-count');
    count.setAttribute('role', 'status');
    const layout = element('div', '', 'lab-layout');
    const list = element('div', '', 'lab-library');
    const reader = element('article', '', 'lab-reader');
    layout.append(list, reader);

    function showRecord(record, moveFocus = false) {
      state.selected = record.id;
      list.querySelectorAll('button').forEach((row) => {
        if (row.dataset.record === record.id) row.setAttribute('aria-current', 'true');
        else row.removeAttribute('aria-current');
      });
      const title = element('h2', record.title);
      title.tabIndex = -1;
      const meta = element('p', label(record), 'lab-label');
      const tags = element('p', record.tags, 'lab-tags');
      const extras = [];
      if (record.link && isLink(record.link)) {
        const link = element('a', `${t.linkOpen} ↗`, 'lab-link');
        link.href = record.link;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        let host = '';
        try { host = new URL(record.link).host; } catch { host = ''; }
        if (host) link.append(element('span', host, 'lab-link__host'));
        extras.push(link);
      }
      const controls = element('div', '', 'lab-actions');
      if (canWrite) controls.append(button(t.edit, () => openEditor(record), true), button(t.export, () => download(record)));
      else {
        // 공개 사이트에서만: 내 컴퓨터 파일 주소는 다른 사람이 열 수 없습니다.
        const share = button(t.copyLink, async () => {
          const copied = await copyText(postUrl(record.id));
          share.textContent = copied ? `${t.copied} ✓` : t.copyLink;
          shareStatus.textContent = copied ? '' : t.copyFail;
          clearTimeout(share.reset);
          share.reset = setTimeout(() => { share.textContent = t.copyLink; }, 2000);
        });
        share.classList.add('lab-share');
        controls.append(share);
      }
      const shareStatus = element('p', '', 'lab-status');
      shareStatus.setAttribute('role', 'status');
      controls.append(shareStatus);
      const body = solutionNotes(record.body);
      reader.replaceChildren(meta, title, tags, ...extras, controls, body);
      reader.hidden = false;
      if (moveFocus) title.focus();
    }

    // 공유 링크로 열었을 때: 목록·검색 없이 그 글 하나만 보여 줍니다.
    const wanted = sharedId();
    const shared = wanted ? (records ?? []).find((record) => record.id === wanted) : null;
    if (shared) {
      const back = element('a', t.allPosts, 'lab-all');
      back.href = './';
      lab.classList.add('lab--single');
      lab.append(heading, back, status, reader);
      if (canWrite) lab.append(dialog);
      host.replaceChildren(lab);
      showRecord(shared);
      document.title = `${shared.title} · LAB`;
      if (state.draft) openEditor(state.draft, state.dirty);
      return;
    }
    if (wanted && records) status.textContent = t.notFound;

    function updateLibrary() {
      const query = state.query.trim().toLocaleLowerCase();
      const filtered = (records ?? []).filter((record) =>
        (!state.kind || record.kind === state.kind) &&
        (!state.platform || record.platform === state.platform) &&
        (!state.category || record.category === state.category) &&
        [record.title, record.platform, record.category, record.tags, record.body].join(' ').toLocaleLowerCase().includes(query)
      ).sort((a, b) => state.order === 'title'
        ? a.title.localeCompare(b.title, language)
        : b.updated.localeCompare(a.updated));
      count.textContent = language === 'en' && filtered.length === 1
        ? '1 record'
        : `${filtered.length}${language === 'ko' ? '' : ' '}${t.count}`;
      list.replaceChildren();
      reader.hidden = true;
      if (!filtered.length) {
        const empty = canWrite ? t.empty : language === 'ko' ? '아직 공개된 글이 없습니다.' : 'No published posts yet.';
        list.append(element('p', records?.length ? t.noMatches : empty, 'lab-empty'));
        return;
      }
      for (const record of filtered) {
        const row = element('button', '', 'lab-row');
        row.type = 'button';
        row.dataset.record = record.id;
        const rowLabel = element('span', label(record), 'lab-label');
        if (canWrite && storedDraft(record.id)) rowLabel.append(element('span', t.draftBadge, 'lab-draft-badge'));
        row.append(rowLabel, element('strong', record.title),
          element('time', new Intl.DateTimeFormat(language, { dateStyle: 'medium' }).format(new Date(record.updated))));
        row.addEventListener('click', () => showRecord(record, true));
        list.append(row);
      }
      showRecord(filtered.find((record) => record.id === state.selected) ?? filtered[0]);
    }

    for (const [control, field] of [[search, 'query'], [kind, 'kind'], [category, 'category'], [platform, 'platform'], [order, 'order']]) {
      control.addEventListener(control === search ? 'input' : 'change', () => {
        state[field] = control.value;
        updateLibrary();
      });
    }

    function closeEditor() {
      let drafted = false;
      if (state.dirty && state.draft) {
        drafted = Boolean(writeDraft(state.draft.id || 'new', state.draft));
        if (!drafted && !window.confirm(t.discard)) return;
      }
      state.draft = null;
      state.dirty = false;
      dialog.close();
      if (drafted) render(host, language);
    }

    function openEditor(record, keepDirty = false) {
      if (!canWrite) return;
      const slot = record.id || 'new';
      const stored = keepDirty ? null : storedDraft(slot);
      const source = stored ? { ...blank, ...record, ...stored.draft, id: record.id } : { ...blank, ...record };
      state.draft = { ...source };
      state.dirty = keepDirty;
      record = source;
      const form = element('form', '', 'lab-form');
      const title = element('h2', record.id ? t.editTitle : t.newTitle);
      title.id = 'lab-editor-title';
      form.append(title);
      const draftNote = element('div', '', 'lab-draft-note');
      const draftTime = element('span');
      draftNote.append(draftTime);
      const formatTime = (iso) => new Intl.DateTimeFormat(language, { dateStyle: 'short', timeStyle: 'medium' }).format(new Date(iso));
      const showSaved = (label, iso) => { draftTime.textContent = `${label} · ${formatTime(iso)}`; draftNote.hidden = false; };
      draftNote.hidden = true;
      if (stored) {
        showSaved(t.draftRestored, stored.savedAt);
        draftNote.append(button(t.draftDiscard, () => {
          clearTimeout(autosave);
          clearDraft(slot);
          state.dirty = false;
          dialog.close();
          openEditor(record.id ? (records ?? []).find((item) => item.id === record.id) ?? { ...blank } : blank);
        }));
      }
      form.append(draftNote);
      let autosave = 0;
      const saveDraftNow = () => {
        clearTimeout(autosave);
        const savedAt = writeDraft(slot, state.draft);
        if (savedAt) showSaved(t.draftSaved, savedAt);
        else { draftTime.textContent = t.draftFail; draftNote.hidden = false; }
      };
      for (const field of ['kind', 'title', 'platform', 'link', 'category', 'tags', 'body']) {
        const label = element('label', t[field]);
        const input = field === 'category'
          ? select(t.category, categories.map((item) => [item, item]), record.category)
          : field === 'kind'
            ? select(t.kind, kinds.map((item) => [item, t[item]]), record.kind)
            : element(field === 'body' ? 'textarea' : 'input');
        input.name = field;
        input.value = record[field];
        input.required = ['title', 'body'].includes(field);
        if (field === 'tags') input.placeholder = t.tagsHint;
        if (field === 'link') {
          input.type = 'url';
          input.placeholder = t.linkHint;
          input.maxLength = 500;
          input.autocomplete = 'off';
        }
        if (field === 'body') input.rows = 12;
        else if (!['category', 'kind', 'link'].includes(field)) input.maxLength = 180;
        input.addEventListener(input.tagName === 'SELECT' ? 'change' : 'input', () => {
          state.draft[field] = input.value;
          state.dirty = true;
          clearTimeout(autosave);
          autosave = setTimeout(saveDraftNow, 800);
        });
        label.append(input);
        form.append(label);
      }
      const feedback = element('p', '', 'lab-status');
      feedback.setAttribute('role', 'status');
      const controls = element('div', '', 'lab-actions');
      const save = element('button', t.save, 'btn btn--primary');
      save.type = 'submit';
      controls.append(save, button(t.draftSave, saveDraftNow), button(t.export, () => download(state.draft)), button(t.cancel, closeEditor));
      form.append(feedback, controls);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const draft = state.draft;
        if (![draft.title, draft.body].every((field) => field.trim()) || (draft.kind === 'writeup' && !draft.platform.trim())) {
          feedback.textContent = t.required;
          return;
        }
        if (draft.link.trim() && !isLink(draft.link.trim())) {
          feedback.textContent = t.linkInvalid;
          return;
        }
        const latest = read();
        if (!latest) {
          feedback.textContent = t.loadFail;
          return;
        }
        const saved = {
          ...draft,
          id: draft.id || crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          title: draft.title.trim(),
          platform: draft.platform.trim(),
          link: draft.link.trim(),
          tags: [...new Set(draft.tags.split(',').map((tag) => tag.trim()).filter(Boolean))].join(', '),
          updated: new Date().toISOString(),
        };
        try {
          localStorage.setItem(key, JSON.stringify([saved, ...latest.filter((item) => item.id !== saved.id)]));
        } catch {
          feedback.textContent = t.fail;
          return;
        }
        clearTimeout(autosave);
        clearDraft(slot);
        state.selected = saved.id;
        state.query = state.kind = state.category = state.platform = '';
        state.draft = null;
        state.dirty = false;
        dialog.close();
        render(host, language);
        const notice = host.querySelector('.lab-status');
        notice.textContent = t.created;
        host.querySelector('.lab-reader h2')?.focus();
      });
      dialog.replaceChildren(form);
      dialog.showModal();
      form.elements.title.focus();
    }

    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeEditor();
    });
    lab.append(heading);
    if (canWrite) lab.append(element('p', t.storage, 'lab-storage'));
    lab.append(status, tools, count, layout);
    if (canWrite) lab.append(dialog);
    host.replaceChildren(lab);
    updateLibrary();
    if (state.draft) openEditor(state.draft, state.dirty);
  }

  return { render };
})();
