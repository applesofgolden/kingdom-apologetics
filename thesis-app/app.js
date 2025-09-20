(async function () {
  const state = { manifest: null, items: [], current: null };
  const sidebarEl = document.getElementById('sidebar');
  const viewerEl = document.getElementById('viewer');
  const searchEl = document.getElementById('search');
  const titleEl = document.getElementById('currentTitle');
  const openExternalEl = document.getElementById('openExternal');

  function addSectionTitle(text) {
    const h = document.createElement('div');
    h.className = 'section-title';
    h.textContent = text;
    sidebarEl.appendChild(h);
  }

  function addGroupTitle(text) {
    const h = document.createElement('div');
    h.className = 'group-title';
    h.textContent = text;
    const wrap = document.createElement('div');
    wrap.className = 'group';
    wrap.appendChild(h);
    sidebarEl.appendChild(wrap);
    return wrap;
  }

  function renderManifest(m) {
    sidebarEl.innerHTML = '';
    state.items.length = 0;

    m.parts.forEach(part => {
      addSectionTitle(part.title);

      if (part.children) {
        part.children.forEach(group => {
          const wrap = addGroupTitle(group.title);
          group.items.forEach(it => {
            const btn = document.createElement('button');
            btn.className = 'item';
            btn.textContent = it.title;
            btn.dataset.path = it.path;
            btn.title = it.title;
            wrap.appendChild(btn);
            state.items.push({ title: it.title, path: it.path, el: btn });
            btn.addEventListener('click', () => select(it.path, it.title, true));
          });
        });
      } else if (part.items) {
        part.items.forEach(it => addItem(it.title, it.path));
      }
    });
  }

  function addItem(title, path) {
    const btn = document.createElement('button');
    btn.className = 'item';
    btn.textContent = title;
    btn.dataset.path = path;
    btn.title = title;
    sidebarEl.appendChild(btn);
    state.items.push({ title, path, el: btn });
    btn.addEventListener('click', () => select(path, title, true));
  }

  function select(path, title, setHash) {
    // Update selected state
    state.items.forEach(i => i.el.classList.toggle('active', i.path === path));

    // Load PDF
    viewerEl.src = encodeURI(path);

    // Toolbar
    titleEl.textContent = title || '';
    openExternalEl.href = path;

    // State + deep-linking
    state.current = { path, title };
    if (setHash) {
      location.hash = 'path=' + encodeURIComponent(path);
    }
  }

  function initSearch() {
    searchEl.addEventListener('input', () => {
      const q = searchEl.value.trim().toLowerCase();
      state.items.forEach(i => {
        const show = !q || i.title.toLowerCase().includes(q);
        i.el.style.display = show ? '' : 'none';
      });
    });
  }

  function tryRestoreFromHash() {
    const m = location.hash.match(/path=([^&]+)/);
    if (m) {
      const p = decodeURIComponent(m[1]);
      const item = state.items.find(i => i.path === p);
      if (item) {
        select(item.path, item.title, false);
        return true;
      }
    }
    return false;
  }

  window.addEventListener('hashchange', () => {
    tryRestoreFromHash();
  });

  // Boot
  const res = await fetch('manifest.json');
  state.manifest = await res.json();
  renderManifest(state.manifest);
  initSearch();

  if (!tryRestoreFromHash() && state.items.length) {
    const first = state.items[0];
    select(first.path, first.title, true);
  }
})();

