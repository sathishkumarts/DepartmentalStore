const $ = (s) => document.querySelector(s);
const results = $('#results');
const search = $('#search');

const dict = {
  en: {
    tagline: 'Grocery prices, right at your fingertips',
    adminLogin: 'Admin Login',
    eyebrow: 'TODAY’S GROCERY PRICES',
    heroTitle: 'What are you looking for?',
    heroSub: 'Search in English, Tamil or Tanglish',
    try: 'Try:',
    categoriesTitle: 'Categories',
    categoriesSub: 'Filter by product type',
    allProducts: 'All Products',
    searchResults: 'Search results',
    upToDate: 'Prices shown for all available quantities',
    print: 'Print price list',
    printSubtitle: 'Grocery Price List',
    productCol: 'Product',
    categoryCol: 'Category',
    qtyCol: 'Base Qty',
    priceCol: 'Price',
    footer: 'Prices are maintained by the store administrator · ARASU MALIGAI',
    loading: 'Loading products...',
    notFound: 'No matching products found',
    priceNotUpdated: 'Price not updated',
    updated: 'Updated',
    selectQty: 'Select quantity',
    fixedPack: 'Fixed pack',
    bagPack: 'Bag / Bulk',
    itemsCount: 'items',
  },
  ta: {
    tagline: 'மளிகைப் பொருட்களின் விலை – இனி உங்கள் விரல் நுனியில்!',
    adminLogin: 'நிர்வாகி உள்நுழைவு',
    eyebrow: 'இன்றைய மளிகைப் பொருட்களின் விலை',
    heroTitle: 'உங்களுக்கு என்ன பொருள் வேண்டும்?',
    heroSub: 'தமிழ், ஆங்கிலம் அல்லது Tanglish-ல் தேடுங்கள்',
    try: 'தேடுக:',
    categoriesTitle: 'பொருள் வகைகள்',
    categoriesSub: 'வகையின் அடிப்படையில் பார்க்கவும்',
    allProducts: 'எல்லாப் பொருட்களும்',
    searchResults: 'தேடல் முடிவுகள்',
    upToDate: 'அனைத்து அளவுகளுக்கான விலைகளும் கீழே உள்ளன',
    print: 'விலைப் பட்டியலை அச்சிடுக',
    printSubtitle: 'மளிகை விலைப் பட்டியல்',
    productCol: 'பொருள்',
    categoryCol: 'வகை',
    qtyCol: 'அளவு',
    priceCol: 'விலை',
    footer: 'விலைகள் கடை நிர்வாகியால் பராமரிக்கப்படுகின்றன · ARASU MALIGAI',
    loading: 'பொருட்கள் ஏற்றப்படுகின்றன...',
    notFound: 'பொருள் கிடைக்கவில்லை',
    priceNotUpdated: 'விலை இன்னும் புதுப்பிக்கப்படவில்லை',
    updated: 'புதுப்பிப்பு',
    selectQty: 'அளவைத் தேர்ந்தெடுக்கவும்',
    fixedPack: 'நிலையான விலை',
    bagPack: 'மூட்டை / மொத்த விலை',
    itemsCount: 'பொருட்கள்',
  },
};

let lang = 'en';
try {
  lang = localStorage.getItem('arasu-language') || 'en';
} catch {}
if (!dict[lang]) lang = 'en';

let categories = readStorage('arasu-categories', []);
let catalogue = readStorage('arasu-products-v2', []);
let activeCategory = 'all';
let hasLoaded = catalogue.length > 0 && categories.length > 0;
let searchRequest = 0;

function readStorage(key, fallback) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || 'null');
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

function norm(s = '') {
  return String(s)
    .normalize('NFKC')
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
}

function esc(s = '') {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

const money = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(n);

function formatUnit(u = '') {
  if (['sachet', 'packet', 'bottle', 'bag', 'piece'].includes(u)) {
    return u.charAt(0).toUpperCase() + u.slice(1);
  }
  return u;
}

function basePackLabel(p) {
  const unit = formatUnit(p.base_unit || '');
  let label = `${p.base_quantity} ${unit}`;
  if (p.pricing_type === 'bulk' && p.bag_weight) {
    label += ` (${p.bag_weight} kg)`;
  }
  return label;
}

function dateTime(value) {
  if (!value) return '—';
  try {
    return new Intl.DateTimeFormat(lang === 'ta' ? 'ta-IN' : 'en-IN', {
      dateStyle: 'medium',
    }).format(new Date(value));
  } catch {
    return String(value);
  }
}

async function fetchJSON(url, opts = {}, timeoutMs = 10000) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      ...opts,
      signal: controller ? controller.signal : undefined,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function setConnection() {
  const on = navigator.onLine;
  const label = on
    ? lang === 'ta'
      ? 'ஆன்லைன்'
      : 'Online'
    : lang === 'ta'
      ? 'ஆஃப்லைன் · சேமித்த விலைகள்'
      : 'Offline · saved prices';
  const el = $('#connection');
  el.textContent = label;
  el.title = label;
  el.setAttribute('aria-label', label);
  el.classList.toggle('offline', !on);
}

function localSearch(q, catId) {
  const n = norm(q);
  return catalogue.filter((p) => {
    if (catId !== 'all' && p.category_id !== catId) return false;
    if (!n) return true;
    return [p.name_en, p.tanglish_name, p.name_tanglish, p.name_ta, p.category_en, p.category_ta].some(
      (x) => norm(x || '').includes(n)
    );
  });
}

function renderCategoryTabs() {
  const wrap = $('#category-tabs');
  if (!wrap) return;
  const allCount = catalogue.length;
  const counts = {};
  for (const p of catalogue) {
    counts[p.category_id] = (counts[p.category_id] || 0) + 1;
  }

  const tabs = [
    `<button type="button" role="tab" aria-selected="${activeCategory === 'all'}" class="cat-tab ${
      activeCategory === 'all' ? 'active' : ''
    }" data-cat="all"><span class="cat-label"><b>${esc(dict[lang].allProducts)}</b></span><small>${allCount}</small></button>`,
    ...categories.map((c) => {
      const label = lang === 'ta' ? c.name_ta : c.name_en;
      const sub = lang === 'ta' ? c.name_en : c.name_ta;
      return `<button type="button" role="tab" aria-selected="${activeCategory === c.id}" class="cat-tab ${
        activeCategory === c.id ? 'active' : ''
      }" data-cat="${esc(c.id)}"><span class="cat-label"><b>${esc(label)}</b><span class="cat-sub">${esc(
        sub
      )}</span></span><small>${counts[c.id] || 0}</small></button>`;
    }),
  ];
  wrap.innerHTML = tabs.join('');
}

function card(p) {
  const primaryName = lang === 'ta' ? p.name_ta : p.name_en;
  const secondaryName = lang === 'ta' ? p.name_en : p.name_ta;
  const tanglish = p.tanglish_name || p.name_tanglish || '';
  const showTanglish = tanglish && tanglish.toLowerCase() !== primaryName.toLowerCase();

  const options = Array.isArray(p.price_options) ? p.price_options : [];
  const defaultOpt = options.find((o) => o.is_base) || options[0] || null;

  let pricingHtml = '';
  if (!p.has_price || !defaultOpt) {
    pricingHtml = `
      <div class="price-missing-box">
        <span class="badge-missing">${esc(dict[lang].priceNotUpdated)}</span>
        <span class="pack-label">${esc(basePackLabel(p))}</span>
      </div>`;
  } else if (options.length > 1) {
    pricingHtml = `
      <div class="price-display">
        <span class="price-main" data-price-value>${money(defaultOpt.price)}</span>
        <span class="unit-label">/ <span data-price-label>${esc(defaultOpt.label)}</span></span>
      </div>
      <div class="qty-price-grid" role="group" aria-label="${esc(dict[lang].selectQty)}">
        ${options
          .map(
            (opt) =>
              `<button type="button" class="qty-price-item ${opt.key === defaultOpt.key ? 'active' : ''}" data-qty-key="${esc(
                opt.key
              )}" data-qty-price="${opt.price}" data-qty-label="${esc(opt.label)}"><span class="qp-qty">${esc(
                opt.label
              )}</span><strong class="qp-price">${money(opt.price)}</strong></button>`
          )
          .join('')}
      </div>`;
  } else {
    const tag = p.pricing_type === 'bulk' ? dict[lang].bagPack : dict[lang].fixedPack;
    pricingHtml = `
      <div class="price-display">
        <span class="price-main">${money(defaultOpt.price)}</span>
        <span class="unit-label">/ ${esc(defaultOpt.label)}</span>
      </div>
      <div class="pack-meta"><span class="pack-badge">${esc(tag)}</span></div>`;
  }

  return `
    <article class="product-card" data-product-id="${esc(p.id)}">
      <div class="product-head">
        <p class="product-name">${esc(primaryName)}</p>
        <p class="product-ta">${esc(secondaryName)}</p>
        ${showTanglish ? `<p class="product-tanglish">${esc(tanglish)}</p>` : ''}
      </div>
      ${pricingHtml}
      <div class="updated">${esc(dict[lang].updated)}: ${dateTime(p.updated_at)}</div>
    </article>`;
}

function printRow(p) {
  const cat = lang === 'ta' ? p.category_ta : p.category_en;
  const priceText = p.has_price && p.base_price != null ? money(p.base_price) : dict[lang].priceNotUpdated;
  return `<tr>
    <td><strong>${esc(p.name_en)}</strong><small>${esc(p.name_ta)}${p.tanglish_name ? ` · ${esc(p.tanglish_name)}` : ''}</small></td>
    <td>${esc(cat)}</td>
    <td>${esc(basePackLabel(p))}</td>
    <td>${esc(priceText)}</td>
  </tr>`;
}

function syncClearButton() {
  $('#clear').classList.toggle('hidden', !search.value.trim());
}

function renderGroupedOrFlat(rows, q) {
  if (!rows.length) {
    results.className = 'product-grid';
    results.innerHTML = `<div class="empty">${hasLoaded ? esc(dict[lang].notFound) : esc(dict[lang].loading)}</div>`;
    $('#print-rows').innerHTML = '';
    return;
  }

  $('#print-rows').innerHTML = rows.map(printRow).join('');

  // When viewing All Products without a search filter, group products cleanly by category.
  if (activeCategory === 'all' && !q && categories.length) {
    results.className = 'category-groups';
    const byCat = new Map();
    for (const p of rows) {
      if (!byCat.has(p.category_id)) byCat.set(p.category_id, []);
      byCat.get(p.category_id).push(p);
    }
    const sectionsHtml = categories
      .filter((c) => byCat.has(c.id))
      .map((c) => {
        const list = byCat.get(c.id);
        const title = lang === 'ta' ? `${c.name_ta} · ${c.name_en}` : `${c.name_en} · ${c.name_ta}`;
        return `
          <div class="category-group" data-group="${esc(c.id)}">
            <div class="category-group-head">
              <h3>${esc(title)}</h3>
              <span class="cat-count">${list.length} ${esc(dict[lang].itemsCount)}</span>
            </div>
            <div class="product-grid">${list.map(card).join('')}</div>
          </div>`;
      })
      .join('');
    results.innerHTML = sectionsHtml;
    return;
  }

  results.className = 'product-grid';
  results.innerHTML = rows.map(card).join('');
}

async function render() {
  const requestId = ++searchRequest;
  const q = search.value.trim();
  syncClearButton();

  const selectedCatObj = categories.find((c) => c.id === activeCategory);
  if (q) {
    $('#results-title').textContent = dict[lang].searchResults;
    $('#results-sub').textContent = selectedCatObj
      ? `“${q}” · ${lang === 'ta' ? selectedCatObj.name_ta : selectedCatObj.name_en}`
      : `“${q}”`;
  } else if (selectedCatObj) {
    $('#results-title').textContent =
      lang === 'ta'
        ? `${selectedCatObj.name_ta} · ${selectedCatObj.name_en}`
        : `${selectedCatObj.name_en} · ${selectedCatObj.name_ta}`;
    $('#results-sub').textContent = dict[lang].upToDate;
  } else {
    $('#results-title').textContent = dict[lang].allProducts;
    $('#results-sub').textContent = dict[lang].upToDate;
  }

  if (!hasLoaded && !catalogue.length) {
    renderGroupedOrFlat([], q);
    return;
  }

  let rows;
  if (!q) {
    rows = localSearch('', activeCategory);
  } else if (!navigator.onLine) {
    rows = localSearch(q, activeCategory);
  } else {
    try {
      const params = new URLSearchParams({ q });
      if (activeCategory !== 'all') params.set('category', activeCategory);
      rows = await fetchJSON('/api/products/search?' + params.toString());
    } catch {
      rows = localSearch(q, activeCategory);
    }
  }
  if (requestId !== searchRequest) return;
  renderGroupedOrFlat(rows, q);
}

async function refreshCatalogue() {
  try {
    const [cats, rows] = await Promise.all([
      fetchJSON('/api/categories', {}, 12000),
      fetchJSON('/api/products', {}, 12000),
    ]);
    categories = Array.isArray(cats) ? cats : [];
    catalogue = Array.isArray(rows) ? rows : [];
    hasLoaded = true;
    saveStorage('arasu-categories', categories);
    saveStorage('arasu-products-v2', catalogue);
    setConnection();
    renderCategoryTabs();
    await render();
  } catch {
    hasLoaded = true;
    setConnection();
    renderCategoryTabs();
    await render();
  }
}

function applyLanguage() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    if (dict[lang][el.dataset.i18n]) el.textContent = dict[lang][el.dataset.i18n];
  });
  search.placeholder =
    lang === 'ta'
      ? 'பொருளைத் தேடுங்கள்... (உதா: manjal / arisi / தக்காளி)'
      : 'Search products... (e.g. manjal / arisi / tomato)';
  $('#clear').setAttribute('aria-label', lang === 'ta' ? 'தேடலை அழி' : 'Clear search');
  $('#language-label').textContent = lang === 'ta' ? 'English' : 'தமிழ்';
  $('#theme-toggle').textContent = document.body.classList.contains('dark') ? '☀' : '☾';
  $('#language-toggle').title = lang === 'ta' ? 'Switch to English' : 'தமிழுக்கு மாற்று';
  $('#theme-toggle').title = document.body.classList.contains('dark') ? 'Light theme' : 'Dark theme';
  $('#today').textContent = new Intl.DateTimeFormat(lang === 'ta' ? 'ta-IN' : 'en-IN', {
    dateStyle: 'full',
  }).format(new Date());
  $('#print-date').textContent = new Intl.DateTimeFormat(lang === 'ta' ? 'ta-IN' : 'en-IN', {
    dateStyle: 'long',
  }).format(new Date());
  setConnection();
  renderCategoryTabs();
  render();
}

$('#category-tabs').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-cat]');
  if (!btn) return;
  activeCategory = btn.dataset.cat;
  renderCategoryTabs();
  render();
});

results.addEventListener('click', (e) => {
  const qtyBtn = e.target.closest('[data-qty-key]');
  if (qtyBtn) {
    const cardEl = qtyBtn.closest('.product-card');
    if (!cardEl) return;
    cardEl.querySelectorAll('[data-qty-key]').forEach((b) => b.classList.toggle('active', b === qtyBtn));
    const priceEl = cardEl.querySelector('[data-price-value]');
    const labelEl = cardEl.querySelector('[data-price-label]');
    if (priceEl) priceEl.textContent = money(Number(qtyBtn.dataset.qtyPrice));
    if (labelEl) labelEl.textContent = qtyBtn.dataset.qtyLabel;
    return;
  }
});

$('.brand').addEventListener('click', (e) => {
  if (location.pathname === '/') {
    e.preventDefault();
    search.value = '';
    activeCategory = 'all';
    renderCategoryTabs();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

search.addEventListener('input', render);
$('#clear').onclick = () => {
  search.value = '';
  render();
  search.focus();
};
$('#print').onclick = () => {
  render().then(() => window.print());
};
document.querySelectorAll('.search-example').forEach((b) => {
  b.onclick = () => {
    search.value = b.dataset.query;
    activeCategory = 'all';
    renderCategoryTabs();
    render();
  };
});
search.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    search.value = '';
    render();
  }
});
$('#language-toggle').onclick = () => {
  lang = lang === 'en' ? 'ta' : 'en';
  try {
    localStorage.setItem('arasu-language', lang);
  } catch {}
  applyLanguage();
};
$('#theme-toggle').onclick = () => {
  document.body.classList.toggle('dark');
  try {
    localStorage.setItem('arasu-dark', document.body.classList.contains('dark') ? '1' : '0');
  } catch {}
  applyLanguage();
};

try {
  if (localStorage.getItem('arasu-dark') === '1') document.body.classList.add('dark');
} catch {}

applyLanguage();
refreshCatalogue();
window.addEventListener('online', refreshCatalogue);
window.addEventListener('offline', setConnection);
setInterval(() => {
  if (navigator.onLine) refreshCatalogue();
}, 30000);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/service-worker.js').catch(() => {});
