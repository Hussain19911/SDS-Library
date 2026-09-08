(function(){
  const OWNER = 'Hussain19911';
  const REPO = 'SDS-Library';
  const BRANCH = 'main';
  const API = `https://api.github.com/repos/${OWNER}/${REPO}/git/trees/${BRANCH}?recursive=1`;
  const RAW = (path) => `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${path}`;

  const el = (id) => document.getElementById(id);
  const searchInput = el('search');
  const typeFilter = el('typeFilter');
  const refreshBtn = el('refresh');
  const browser = el('browser');
  const stats = el('stats');

  let tree = [];

  function fileType(path){
    const ext = path.split('.').pop().toLowerCase();
    if (ext === 'pdf') return 'pdf';
    if (ext === 'md' || ext === 'markdown') return 'md';
    if (['png','jpg','jpeg','gif','svg','webp'].includes(ext)) return 'img';
    return 'other';
  }

  function buildTree(items){
    const root = {};
    items.forEach(it => {
      if (it.type !== 'blob') return;
      const parts = it.path.split('/');
      let node = root;
      parts.forEach((p, idx) => {
        if (!node[p]) node[p] = { __meta: null, __children: {} };
        if (idx === parts.length -1){
          node[p].__meta = { path: it.path, size: it.size, mode: it.mode };
        }
        node = node[p].__children;
      });
    });
    return root;
  }

  function renderNode(node, container, prefix=''){
    const ul = document.createElement('ul');
    ul.className = 'tree';
    Object.keys(node).sort().forEach(key => {
      if (key === '__meta' || key === '__children') return;
      const item = node[key];
      const li = document.createElement('li');
      const isFile = item.__meta && Object.keys(item.__children).length === 0;
      if (!isFile){
        const toggle = document.createElement('span');
        toggle.className = 'toggle';
        toggle.textContent = '▸';
        const folder = document.createElement('span');
        folder.className = 'folder';
        folder.textContent = key;
        li.appendChild(toggle);
        li.appendChild(folder);
        const childWrap = document.createElement('div');
        childWrap.style.display = 'none';
        childWrap.style.paddingLeft = '1rem';
        renderNode(item.__children, childWrap, prefix + key + '/');
        toggle.addEventListener('click', ()=>{
          if (childWrap.style.display === 'none'){ childWrap.style.display = 'block'; toggle.textContent='▾' }
          else { childWrap.style.display = 'none'; toggle.textContent='▸' }
        });
        li.appendChild(childWrap);
      } else {
        const a = document.createElement('a');
        a.href = RAW(item.__meta.path);
        a.target = '_blank';
        a.textContent = key;
        const meta = document.createElement('span');
        meta.className = 'file-meta';
        meta.textContent = `${fileType(item.__meta.path)} • ${item.__meta.size || '-'} bytes`;
        li.appendChild(a);
        li.appendChild(meta);
      }
      ul.appendChild(li);
    });
    container.appendChild(ul);
  }

  function flatten(items){
    return items.filter(i=>i.type==='blob').map(i=>({path:i.path,size:i.size,type:fileType(i.path)}));
  }

  function render(items){
    browser.innerHTML = '';
    if (!items.length) { browser.innerHTML = '<div class="empty">No files found in repository.</div>'; return }
    const treeObj = buildTree(items);
    renderNode(treeObj, browser);

    const f = flatten(items);
    stats.innerHTML = `<div class="footer-note">${f.length} files • PDF: ${f.filter(x=>x.type==='pdf').length} • MD: ${f.filter(x=>x.type==='md').length} • Images: ${f.filter(x=>x.type==='img').length}</div>`;
  }

  async function load(){
    browser.innerHTML = '<div class="empty">Loading repository file list…</div>';
    try{
      const res = await fetch(API);
      if (!res.ok) throw new Error(`GitHub API returned ${res.status}`);
      const data = await res.json();
      tree = (data.tree || []).filter(t=>t.type==='blob');
      applyFilters();
    }catch(err){
      browser.innerHTML = `<div class="empty">Error loading repository: ${err.message}</div>`;
    }
  }

  function applyFilters(){
    const q = searchInput.value.trim().toLowerCase();
    const tf = typeFilter.value;
    let items = tree.slice();
    if (q) items = items.filter(i => i.path.toLowerCase().includes(q));
    if (tf !== 'all') items = items.filter(i => fileType(i.path) === tf);
    render(items);
  }

  searchInput.addEventListener('input', applyFilters);
  typeFilter.addEventListener('change', applyFilters);
  refreshBtn.addEventListener('click', load);

  // initial load
  load();
})();
