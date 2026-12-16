(function() {
  const OWNER = 'Hussain19911';
  const REPO = 'SDS-Library';
  const BRANCH = 'main';
  const API = `https://api.github.com/repos/${OWNER}/${REPO}/git/trees/${BRANCH}?recursive=1`;
  const RAW = (path) => `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${path}`;
  const GITHUB_BLOB = (path) => `https://github.com/${OWNER}/${REPO}/blob/${BRANCH}/${path}`;

  // Category mapping
  const CATEGORIES = {
    'Adhesives': ['LOCTITE', 'Loctite', 'HoldTight', 'Permatex'],
    'Oils': ['Hydraulic', 'Oil', 'AW 37', 'ISO', 'Diesel', 'Azolla', 'Petronas'],
    'Paints': ['Paint', 'INTERGARD', 'Intergard', 'INTERBUILD', 'Bengalac', 'Fenomastic', 'Jotun', 'Resist', 'International'],
    'Cleaners': ['CRC', 'Cleaner', 'degreaser', 'Dasty', 'Acid', 'Thinner'],
    'Gases': ['Oxygen', 'Acetelyne', 'Propoane', 'Kerosene'],
    'Testing': ['Penetrant', 'Magnaflux', 'SKC', 'SKD', 'SKL', 'Contrast', 'Prussian'],
    'Compounds': ['Molykote', 'Molyslip', 'Anti-Seize', 'Rocol', 'Moly', 'BELZONA', 'Belzona', 'Silicone', 'Gasket', 'RTV', 'Epoxy', 'Denso', 'Tape', 'Spray', 'Dressing', 'Glass', 'Bead', 'Blasting', 'Pelox', 'Pickling', 'INTERZINC', 'Interzinc', 'Galvaniz', 'Multipurpose', 'Grease', 'MSDS', 'EH0', 'Jacor', 'Remover', 'Karcher', 'Protector', 'LOTOXANE', 'Leak', 'Detection']
  };

  const el = (id) => document.getElementById(id);
  const searchInput = el('searchInput');
  const clearSearchBtn = el('clearSearch');
  const categoryFilter = el('categoryFilter');
  const refreshBtn = el('refreshBtn');
  const browser = el('browser');
  const stats = el('stats');

  let allFiles = [];

  function categorizeFile(filename) {
    const normalizedFilename = filename.toLowerCase();
    for (const [category, keywords] of Object.entries(CATEGORIES)) {
      if (keywords.some(kw => normalizedFilename.includes(kw.toLowerCase()))) {
        return category;
      }
    }
    return 'Other';
  }

  function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  async function load() {
    browser.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading SDS documents...</div>';
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error(`GitHub API returned ${res.status}`);
      const data = await res.json();
      
      allFiles = (data.tree || [])
        .filter(t => t.type === 'blob' && /\.pdf$/i.test(t.path))
        .map(t => ({
          name: t.path.split('/').pop(),
          path: t.path,
          size: t.size,
          category: categorizeFile(t.path)
        }))
        .sort((a, b) => a.name.localeCompare(b.name));
      
      applyFilters();
      updateStats();
    } catch (err) {
      browser.innerHTML = `<div class="error"><i class="fas fa-exclamation-triangle"></i> Error loading repository: ${err.message}</div>`;
    }
  }

  function updateStats() {
    const total = allFiles.length;
    const categories = {};
    allFiles.forEach(f => {
      categories[f.category] = (categories[f.category] || 0) + 1;
    });
    
    const statsHtml = `
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon"><i class="fas fa-file-pdf"></i></div>
          <div class="stat-info">
            <div class="stat-number">${total}</div>
            <div class="stat-label">Total Documents</div>
          </div>
        </div>
        ${Object.entries(categories).map(([cat, count]) => `
          <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-folder"></i></div>
            <div class="stat-info">
              <div class="stat-number">${count}</div>
              <div class="stat-label">${cat}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    stats.innerHTML = statsHtml;
  }

  function applyFilters() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;

    let filtered = allFiles;

    if (searchTerm) {
      filtered = filtered.filter(f => 
        f.name.toLowerCase().includes(searchTerm) || 
        f.category.toLowerCase().includes(searchTerm)
      );
      clearSearchBtn.style.display = 'block';
    } else {
      clearSearchBtn.style.display = 'none';
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(f => f.category === selectedCategory);
    }

    renderByCategory(filtered);
  }

  function renderByCategory(files) {
    if (files.length === 0) {
      browser.innerHTML = '<div class="no-results"><i class="fas fa-search"></i> No documents found matching your criteria</div>';
      return;
    }

    const grouped = {};
    files.forEach(f => {
      if (!grouped[f.category]) grouped[f.category] = [];
      grouped[f.category].push(f);
    });

    const categoryOrder = ['Adhesives', 'Oils', 'Paints', 'Cleaners', 'Gases', 'Testing', 'Compounds', 'Other'];
    const orderedCategories = categoryOrder.filter(cat => grouped[cat]);

    let html = '';
    orderedCategories.forEach(category => {
      const categoryFiles = grouped[category];
      html += `
        <section class="category-section">
          <div class="category-header">
            <h2><i class="fas fa-folder-open"></i> ${category}</h2>
            <span class="category-count">${categoryFiles.length} document${categoryFiles.length !== 1 ? 's' : ''}</span>
          </div>
          <div class="files-grid">
            ${categoryFiles.map(f => `
              <div class="file-card">
                <div class="file-icon">
                  <i class="fas fa-file-pdf"></i>
                </div>
                <div class="file-info">
                  <h3 class="file-name" title="${f.name}">${f.name}</h3>
                  <div class="file-meta">
                    <span class="file-size"><i class="fas fa-database"></i> ${formatFileSize(f.size)}</span>
                  </div>
                </div>
                <a href="${GITHUB_BLOB(f.path)}" target="_blank" rel="noopener noreferrer" class="file-link-btn" title="Open in new tab">
                  <i class="fas fa-external-link-alt"></i>
                </a>
              </div>
            `).join('')}
          </div>
        </section>
      `;
    });

    browser.innerHTML = html;
  }

  // Event listeners
  searchInput.addEventListener('input', applyFilters);
  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    clearSearchBtn.style.display = 'none';
    applyFilters();
  });
  categoryFilter.addEventListener('change', applyFilters);
  refreshBtn.addEventListener('click', load);

  // Initial load
  load();
})();
