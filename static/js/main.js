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
    frequent: 'Frequently searched',
    frequentSub: 'Tap a product to see today’s price',
    all: 'All products',
    searchResults: 'Search results',
    upToDate: 'Prices are kept up to date',
    print: 'Print price list',
    recent: 'Recently updated',
    recentSub: 'The 5 products updated most recently',
    printSubtitle: 'Grocery Price List',
    productCol: 'Product',
    priceCol: 'Price',
    unitCol: 'Unit',
    footer: 'Prices are maintained by the store administrator · ARASU MALIGAI',
    loading: 'Loading products...',
    notFound: 'Product not found',
    serverError: 'Could not reach the server. Please try again.',
    updated: 'Last updated',
    kg: 'kg',
    litre: 'litre',
    piece: 'piece',
    packet: 'packet',
  },
  ta: {
    tagline: 'மளிகைப் பொருட்களின் விலை – இனி உங்கள் விரல் நுனியில்!',
    adminLogin: 'நிர்வாகி உள்நுழைவு',
    eyebrow: 'இன்றைய மளிகைப் பொருட்களின் விலை',
    heroTitle: 'உங்களுக்கு என்ன பொருள் வேண்டும்?',
    heroSub: 'தமிழ், ஆங்கிலம் அல்லது Tanglish-ல் தேடுங்கள்',
    try: 'தேடுக:',
    frequent: 'அடிக்கடி தேடும் பொருட்கள்',
    frequentSub: 'இன்றைய விலையைப் பார்க்க பொருளைத் தொடுங்கள்',
    all: 'எல்லாப் பொருட்களும்',
    searchResults: 'தேடல் முடிவுகள்',
    upToDate: 'விலைகள் உடனுக்குடன் புதுப்பிக்கப்படும்',
    print: 'விலைப் பட்டியலை அச்சிடுக',
    recent: 'சமீபத்தில் புதுப்பிக்கப்பட்டவை',
    recentSub: 'கடைசியாக மாற்றப்பட்ட 5 பொருட்கள்',
    printSubtitle: 'மளிகை விலைப் பட்டியல்',
    productCol: 'பொருள்',
    priceCol: 'விலை',
    unitCol: 'அலகு',
    footer: 'விலைகள் கடை நிர்வாகியால் பராமரிக்கப்படுகின்றன · ARASU MALIGAI',
    loading: 'பொருட்கள் ஏற்றப்படுகின்றன...',
    notFound: 'பொருள் கிடைக்கவில்லை',
    serverError: 'சேவையகத்தைத் தொடர்புகொள்ள முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    updated: 'கடைசியாக மாற்றப்பட்டது',
    kg: 'கிலோ',
    litre: 'லிட்டர்',
    piece: 'எண்ணிக்கை',
    packet: 'பாக்கெட்',
  },
};

let lang = 'en';
try {
  lang = localStorage.getItem('arasu-language') || 'en';
} catch {}
if (!dict[lang]) lang = 'en';

let recentRows = [];
let frequentRows = [];
let catalogue = readCatalogue();
let hasLoaded = catalogue.length > 0;
let searchRequest = 0;

function readCatalogue() {
  try {
    const parsed = JSON.parse(localStorage.getItem('arasu-products') || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCatalogue(rows) {
  try {
    localStorage.setItem('arasu-products', JSON.stringify(rows));
  } catch {}
}

function norm(s = '') {
  return String(s)
    .normalize('NFKC')
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
}

function localSearch(q) {
  const n = norm(q);
  return catalogue.filter(
    (p) =>
      !n ||
      [p.name_tanglish, p.tanglish_name, p.name_ta, p.name_en, p.category].some((x) =>
        norm(x || '').includes(n)
      )
  );
}

async function fetchJSON(url, opts = {}, timeoutMs = 8000) {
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

const money = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(n);

function esc(s = '') {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

function dateTime(value) {
  if (!value) return '—';
  try {
    return new Intl.DateTimeFormat(lang === 'ta' ? 'ta-IN' : 'en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  } catch {
    return String(value);
  }
}

function productName(p) {
  return p.name_tanglish || p.tanglish_name || p.name_en || p.name_ta;
}

function card(p) {
  const unit = dict[lang][p.unit] || p.unit;
  const other = [p.name_ta, p.name_en]
    .filter(Boolean)
    .filter((n) => n.toLowerCase() !== productName(p).toLowerCase())
    .join(' · ');
  return `<article class="product-card" data-product-id="${esc(p.id)}" tabindex="0"><p class="product-name">${esc(productName(p))}</p><p class="product-en">${esc(other)}</p><div class="price-main">${money(p.price)} <span class="unit-label">/ ${unit}</span></div>${p.unit === 'kg' ? `<div class="portions"><span class="portion">500 g · ${money(p.price_500g)}</span><span class="portion">250 g · ${money(p.price_250g)}</span></div>` : ''}${p.notes ? `<p class="notes">${esc(p.notes)}</p>` : ''}<div class="updated">${dict[lang].updated}: ${dateTime(p.updated_at)}</div></article>`;
}

function printRow(p) {
  return `<tr><td><strong>${esc(productName(p))}</strong><small>${esc([p.name_ta, p.name_en].filter(Boolean).join(' · '))}</small></td><td>${money(p.price)}</td><td>${esc(dict[lang][p.unit] || p.unit)}</td></tr>`;
}

function syncClearButton() {
  $('#clear').classList.toggle('hidden', !search.value.trim());
}

function renderRows(rows) {
  results.innerHTML = rows.length
    ? rows.map(card).join('')
    : `<div class="empty">${hasLoaded ? dict[lang].notFound : dict[lang].loading}</div>`;
  $('#print-rows').innerHTML = rows.map(printRow).join('');
}

function renderFrequentChips() {
  const rows = frequentRows.length ? frequentRows : catalogue.slice(0, 8);
  $('#frequent').innerHTML = rows
    .slice(0, 8)
    .map((p) => `<button type="button" class="chip" data-id="${esc(p.id)}">${esc(productName(p))}</button>`)
    .join('');
}

function renderRecentCards() {
  const rows = recentRows.length
    ? recentRows
    : [...catalogue]
        .sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''))
        .slice(0, 5);
  $('#recent').innerHTML = rows.length
    ? rows.map(card).join('')
    : `<div class="empty">${hasLoaded ? dict[lang].notFound : dict[lang].loading}</div>`;
}

async function render() {
  const requestId = ++searchRequest;
  const q = search.value.trim();
  syncClearButton();
  $('#frequent-section').classList.toggle('hidden', !!q);
  $('#results-title').textContent = q ? dict[lang].searchResults : dict[lang].all;
  $('#results-sub').textContent = q ? `“${q}”` : dict[lang].upToDate;

  if (!q && catalogue.length) {
    renderRows(catalogue);
    return;
  }

  if (!hasLoaded && !q) {
    renderRows([]);
    return;
  }

  let rows;
  if (!navigator.onLine) {
    rows = localSearch(q);
  } else {
    try {
      rows = await fetchJSON('/api/products/search?q=' + encodeURIComponent(q));
    } catch {
      rows = localSearch(q);
    }
  }
  if (requestId !== searchRequest) return;
  renderRows(rows);
}

async function loadFrequent() {
  try {
    frequentRows = await fetchJSON('/api/products/frequent');
  } catch {
    frequentRows = catalogue.slice(0, 8);
  }
  renderFrequentChips();
}

async function loadRecent() {
  try {
    recentRows = await fetchJSON('/api/products/recent');
  } catch {
    recentRows = [...catalogue]
      .sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''))
      .slice(0, 5);
  }
  renderRecentCards();
}

async function refreshCatalogue() {
  try {
    const rows = await fetchJSON('/api/products', {}, 12000);
    catalogue = Array.isArray(rows) ? rows : [];
    hasLoaded = true;
    saveCatalogue(catalogue);
    setConnection();
    await render();
    await Promise.allSettled([loadFrequent(), loadRecent()]);
  } catch {
    hasLoaded = true;
    setConnection();
    renderFrequentChips();
    renderRecentCards();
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
      ? 'பொருளைத் தேடுங்கள்... (உதா: pacharisi / paruppu)'
      : 'Search products... (e.g. pacharisi / paruppu)';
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
  renderFrequentChips();
  renderRecentCards();
  render();
}

$('#frequent').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-id]');
  if (!b) return;
  fetch(`/api/products/${encodeURIComponent(b.dataset.id)}/search`, { method: 'POST' }).catch(() => {});
  search.value = b.textContent;
  await render();
  $('#results-section').scrollIntoView({ behavior: 'smooth' });
});

results.addEventListener('click', (e) => {
  const c = e.target.closest('[data-product-id]');
  if (c) fetch(`/api/products/${encodeURIComponent(c.dataset.productId)}/search`, { method: 'POST' }).catch(() => {});
});

$('.brand').addEventListener('click', (e) => {
  if (location.pathname === '/') {
    e.preventDefault();
    search.value = '';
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
