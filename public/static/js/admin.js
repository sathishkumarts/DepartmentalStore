let csrf = '';
let allProducts = [];
let categories = [];
let categoryStats = [];
let selectedCategory = 'all';
let pendingDeleteId = '';
let previewTimer = null;

let lang = 'en';
try {
  lang = localStorage.getItem('arasu-language') || 'en';
} catch {}

const $ = (s) => document.querySelector(s);
const dlg = $('#product-dialog');

const UNITS_BY_TYPE = {
  weight: ['g', 'kg'],
  volume: ['ml', 'L'],
  fixed: ['sachet', 'packet', 'bottle', 'piece'],
  bulk: ['bag'],
};

const D = {
  en: {
    adminSubtitle: 'Product and price management',
    home: 'Home',
    logout: 'Log out',
    adminAccess: 'ADMIN ACCESS',
    adminDashboard: 'ADMIN DASHBOARD',
    productDetails: 'PRODUCT DETAILS',
    loginTitle: 'Admin Login',
    loginSub: 'Enter your password to continue.',
    password: 'Password',
    login: 'Log in',
    loggingIn: 'Logging in...',
    defaultPassword: 'First-time password: 1234',
    manage: 'Manage products',
    add: '＋ Add product',
    addTitle: 'Add product',
    editTitle: 'Edit product',
    total: 'Total products',
    priced: 'Updated price',
    missingPrice: 'Missing price',
    updatedToday: 'Updated today',
    categoriesHeading: 'Categories',
    allProducts: 'All Products',
    filterAll: 'All prices',
    filterPriced: 'Updated price',
    filterMissing: 'Missing price',
    downloadBackup: 'Download backup',
    restoreBackup: 'Restore backup',
    productCol: 'Product',
    categoryCol: 'Category',
    baseQtyCol: 'Base Qty',
    basePriceCol: 'Base Price',
    status: 'Status',
    actions: 'Actions',
    settings: 'Admin settings',
    currentPassword: 'Current password',
    newPassword: 'New password',
    changePassword: 'Change password',
    englishNameRequired: 'English Name *',
    tanglishNameRequired: 'Tanglish Name *',
    tamilNameRequired: 'Tamil Name *',
    categoryRequired: 'Category *',
    pricingType: 'Pricing Type *',
    ptypeWeight: 'Weight (kg / g)',
    ptypeVolume: 'Volume (L / ml)',
    ptypeFixed: 'Fixed (sachet / packet / bottle)',
    ptypeBulk: 'Bulk (bag)',
    availability: 'Availability',
    available: 'Available',
    unavailable: 'Unavailable',
    baseQtyRequired: 'Base Quantity *',
    baseUnitRequired: 'Base Unit *',
    basePrice: 'Base Price (₹)',
    basePricePlaceholder: 'Leave blank if unknown',
    bagWeight: 'Bag Weight (kg, optional)',
    calculatedPreview: 'Calculated Customer Prices',
    previewEmpty: 'Price not updated — no calculated prices will be shown.',
    cancel: 'Cancel',
    save: 'Save',
    priceHistory: 'Price history',
    deleteTitle: 'Delete product',
    delete: 'Delete',
    edit: 'Edit',
    history: 'History',
    priceNotUpdated: 'Price not updated',
    priceUpdatedBadge: 'Updated',
    none: 'No price changes yet',
    search: 'Search English, Tamil or Tanglish',
    confirmRestore: 'This backup will replace the current product list. Continue?',
    confirmDeletePrefix: 'Are you sure you want to permanently delete',
    empty: 'No products found',
    saved: 'Saved',
    deletedMsg: 'Product deleted',
    backupRestored: 'Backup restored',
    passwordChanged: 'Password changed',
    actionFailed: 'Action failed',
    sessionFailed: 'Could not reach the server. Please check your connection and try again.',
    vercelTmpWarning:
      'Database not connected: running on temporary Vercel storage. Connect PostgreSQL (DATABASE_URL) in Vercel Storage to save changes permanently.',
    showingCount: 'products shown',
  },
  ta: {
    adminSubtitle: 'பொருள் மற்றும் விலை நிர்வாகம்',
    home: 'முகப்பு',
    logout: 'வெளியேறு',
    adminAccess: 'நிர்வாக அணுகல்',
    adminDashboard: 'நிர்வாகப் பலகை',
    productDetails: 'பொருள் விவரங்கள்',
    loginTitle: 'நிர்வாகி உள்நுழைவு',
    loginSub: 'தொடர கடவுச்சொல்லை உள்ளிடவும்.',
    password: 'கடவுச்சொல்',
    login: 'உள்நுழைக',
    loggingIn: 'உள்நுழைகிறது...',
    defaultPassword: 'முதல் முறை கடவுச்சொல்: 1234',
    manage: 'பொருள் நிர்வாகம்',
    add: '＋ புதிய பொருள் சேர்க்க',
    addTitle: 'புதிய பொருள்',
    editTitle: 'பொருளைத் திருத்து',
    total: 'மொத்தப் பொருட்கள்',
    priced: 'விலை உள்ளவை',
    missingPrice: 'விலை இல்லாதவை',
    updatedToday: 'இன்று புதுப்பித்தவை',
    categoriesHeading: 'வகைகள்',
    allProducts: 'எல்லாப் பொருட்களும்',
    filterAll: 'அனைத்து நிலைகளும்',
    filterPriced: 'விலை உள்ளவை',
    filterMissing: 'விலை இல்லாதவை',
    downloadBackup: 'Backup பதிவிறக்கு',
    restoreBackup: 'Backup மீட்டமைக்க',
    productCol: 'பொருள்',
    categoryCol: 'வகை',
    baseQtyCol: 'அடிப்படை அளவு',
    basePriceCol: 'அடிப்படை விலை',
    status: 'நிலை',
    actions: 'செயல்கள்',
    settings: 'நிர்வாக அமைப்புகள்',
    currentPassword: 'தற்போதைய கடவுச்சொல்',
    newPassword: 'புதிய கடவுச்சொல்',
    changePassword: 'கடவுச்சொல் மாற்று',
    englishNameRequired: 'ஆங்கிலப் பெயர் *',
    tanglishNameRequired: 'Tanglish பெயர் *',
    tamilNameRequired: 'தமிழ் பெயர் *',
    categoryRequired: 'வகை *',
    pricingType: 'விலை வகை *',
    ptypeWeight: 'எடை (kg / g)',
    ptypeVolume: 'அளவு (L / ml)',
    ptypeFixed: 'நிலையானது (sachet / packet / bottle)',
    ptypeBulk: 'மொத்தம் (bag)',
    availability: 'கிடைக்கும் நிலை',
    available: 'கிடைக்கும்',
    unavailable: 'கிடைக்காது',
    baseQtyRequired: 'அடிப்படை அளவு *',
    baseUnitRequired: 'அலகு *',
    basePrice: 'விலை (₹)',
    basePricePlaceholder: 'தெரியவில்லை என்றால் காலியாக விடவும்',
    bagWeight: 'மூட்டை எடை (kg, விருப்பம்)',
    calculatedPreview: 'வாடிக்கையாளர்களுக்குக் காட்டும் விலைகள்',
    previewEmpty: 'விலை இல்லை — கணக்கிடப்பட்ட விலைகள் காட்டப்படாது.',
    cancel: 'ரத்து செய்',
    save: 'சேமிக்கவும்',
    priceHistory: 'விலை வரலாறு',
    deleteTitle: 'பொருளை நீக்கு',
    delete: 'நீக்கு',
    edit: 'திருத்து',
    history: 'வரலாறு',
    priceNotUpdated: 'விலை புதுப்பிக்கப்படவில்லை',
    priceUpdatedBadge: 'விலை உள்ளது',
    none: 'விலை மாற்ற வரலாறு இல்லை',
    search: 'ஆங்கிலம், தமிழ் அல்லது Tanglish-ல் தேடுக',
    confirmRestore: 'இந்த backup தற்போதைய பொருள் பட்டியலை மாற்றும். தொடரவா?',
    confirmDeletePrefix: 'இந்தப் பொருளை நிரந்தரமாக நீக்க வேண்டுமா:',
    empty: 'பொருட்கள் இல்லை',
    saved: 'சேமிக்கப்பட்டது',
    deletedMsg: 'பொருள் நீக்கப்பட்டது',
    backupRestored: 'Backup மீட்டமைக்கப்பட்டது',
    passwordChanged: 'கடவுச்சொல் மாற்றப்பட்டது',
    actionFailed: 'செயல் தோல்வியடைந்தது',
    sessionFailed: 'சேவையகத்தைத் தொடர்புகொள்ள முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    vercelTmpWarning:
      'தரவுத்தளம் இணைக்கப்படவில்லை: Vercel தற்காலிக சேமிப்பில் இயங்குகிறது. மாற்றங்களை நிரந்தரமாக சேமிக்க Vercel Storage-இல் PostgreSQL (DATABASE_URL) இணைக்கவும்.',
    showingCount: 'பொருட்கள்',
  },
};

if (!D[lang]) lang = 'en';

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

function toast(m) {
  const t = $('#toast');
  t.textContent = m;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

function setLoginError(msg = '') {
  const el = $('#login-error');
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle('hidden', !msg);
}

function showLogin() {
  $('#login-panel').classList.remove('hidden');
  $('#dashboard').classList.add('hidden');
  $('#logout').classList.add('hidden');
}

function showDashboard() {
  setLoginError('');
  $('#login-panel').classList.add('hidden');
  $('#dashboard').classList.remove('hidden');
  $('#logout').classList.remove('hidden');
  loadData();
  checkStorageHealth();
}

async function fetchSession() {
  const r = await fetch('/api/session', {
    cache: 'no-store',
    credentials: 'same-origin',
  });
  if (!r.ok) throw new Error(D[lang].sessionFailed);
  const d = await r.json();
  csrf = d.csrf_token || '';
  return d;
}

async function api(url, opt = {}, retried = false) {
  if (!csrf && opt.method && opt.method !== 'GET') {
    await fetchSession();
  }
  const headers = { ...(opt.headers || {}), 'X-CSRF-Token': csrf, 'X-Lang': lang };
  if (opt.body && !(opt.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  const r = await fetch(url, {
    cache: 'no-store',
    credentials: 'same-origin',
    ...opt,
    headers,
  });
  let d = {};
  try {
    d = await r.json();
  } catch {}
  if (r.status === 403 && !retried) {
    await fetchSession();
    return api(url, opt, true);
  }
  if (r.status === 401 && !url.includes('/api/admin/login')) {
    showLogin();
  }
  if (!r.ok) throw new Error(d.error || D[lang].actionFailed);
  return d;
}

async function checkStorageHealth() {
  const banner = $('#storage-warning');
  if (!banner) return;
  try {
    const h = await fetch('/api/health', { cache: 'no-store', credentials: 'same-origin' }).then((r) =>
      r.json()
    );
    const isTmp = h.storage === 'vercel-tmp';
    banner.textContent = isTmp ? D[lang].vercelTmpWarning : '';
    banner.classList.toggle('hidden', !isTmp);
  } catch {
    banner.classList.add('hidden');
  }
}

let isUnlocked = false;

function lockAdminSession() {
  if (!isUnlocked && !csrf) return;
  isUnlocked = false;
  if (csrf) {
    fetch('/api/admin/lock', {
      method: 'POST',
      headers: { 'X-CSRF-Token': csrf, 'Content-Type': 'application/json' },
      body: '{}',
      keepalive: true,
      credentials: 'same-origin',
    }).catch(() => {});
  }
}

async function initSession() {
  try {
    const d = await fetchSession();
    // Always require password entry when opening or returning to /admin.
    if (d.admin) {
      await fetch('/api/admin/lock', {
        method: 'POST',
        headers: { 'X-CSRF-Token': csrf, 'Content-Type': 'application/json' },
        body: '{}',
        credentials: 'same-origin',
      }).catch(() => {});
      await fetchSession();
    }
    showLogin();
  } catch {
    setLoginError(D[lang].sessionFailed);
  }
}

const sessionReady = initSession();

window.addEventListener('pagehide', lockAdminSession);
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    isUnlocked = false;
    showLogin();
    initSession();
  }
});

$('#login-form').onsubmit = async (e) => {
  e.preventDefault();
  setLoginError('');
  const btn = $('#login-submit');
  btn.disabled = true;
  btn.textContent = D[lang].loggingIn;
  try {
    await sessionReady;
    if (!csrf) await fetchSession();
    const d = await api('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ password: $('#password').value }),
    });
    csrf = d.csrf_token || csrf;
    isUnlocked = true;
    $('#password').value = '';
    showDashboard();
  } catch (err) {
    setLoginError(err.message);
    toast(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = D[lang].login;
  }
};

$('#logout').onclick = async () => {
  try {
    isUnlocked = false;
    await api('/api/admin/logout', { method: 'POST' });
    location.reload();
  } catch (e) {
    toast(e.message);
  }
};

async function loadData() {
  try {
    const [cats, p, s] = await Promise.all([
      api('/api/categories'),
      api('/api/admin/products'),
      api('/api/admin/stats'),
    ]);
    categories = Array.isArray(cats) ? cats : [];
    allProducts = Array.isArray(p) ? p : [];
    categoryStats = Array.isArray(s.categories) ? s.categories : [];

    $('#stat-total').textContent = s.total;
    $('#stat-priced').textContent = s.priced;
    $('#stat-missing').textContent = s.missing_price;
    $('#stat-updated').textContent = s.updated_today;

    populateCategoryDropdown();
    renderCategorySidebar();
    renderRows();
  } catch (e) {
    toast(e.message);
  }
}

function populateCategoryDropdown() {
  const select = $('#category-id');
  if (!select) return;
  const current = select.value;
  select.innerHTML = categories
    .map(
      (c) =>
        `<option value="${esc(c.id)}">${esc(
          lang === 'ta' ? `${c.name_ta} (${c.name_en})` : `${c.name_en} (${c.name_ta})`
        )}</option>`
    )
    .join('');
  if (current && categories.some((c) => c.id === current)) {
    select.value = current;
  }
}

function renderCategorySidebar() {
  const wrap = $('#admin-categories');
  if (!wrap) return;
  const totalMissing = allProducts.filter((p) => !p.has_price).length;
  const rows = [
    `<button type="button" class="admin-cat-btn ${selectedCategory === 'all' ? 'active' : ''}" data-cat="all">
      <span>${esc(D[lang].allProducts)}</span>
      <span class="cat-badges"><small class="count-pill">${allProducts.length}</small>${
      totalMissing ? `<small class="miss-pill">${totalMissing}</small>` : ''
    }</span>
    </button>`,
    ...categories.map((c) => {
      const stat = categoryStats.find((s) => s.id === c.id) || {
        total: allProducts.filter((p) => p.category_id === c.id).length,
        missing_price: allProducts.filter((p) => p.category_id === c.id && !p.has_price).length,
      };
      return `<button type="button" class="admin-cat-btn ${selectedCategory === c.id ? 'active' : ''}" data-cat="${esc(
        c.id
      )}">
        <span>${esc(lang === 'ta' ? c.name_ta : c.name_en)}</span>
        <span class="cat-badges"><small class="count-pill">${stat.total}</small>${
        stat.missing_price ? `<small class="miss-pill">${stat.missing_price}</small>` : ''
      }</span>
      </button>`;
    }),
  ];
  wrap.innerHTML = rows.join('');
}

function formatUnit(u = '') {
  if (['sachet', 'packet', 'bottle', 'bag', 'piece'].includes(u)) {
    return u.charAt(0).toUpperCase() + u.slice(1);
  }
  return u;
}

function renderRows() {
  if (!$('#admin-rows')) return;
  const q = ($('#admin-search').value || '').trim().toLowerCase();
  const priceMode = $('#price-filter') ? $('#price-filter').value : 'all';

  const catObj = categories.find((c) => c.id === selectedCategory);
  if ($('#admin-list-title')) {
    $('#admin-list-title').textContent = catObj
      ? lang === 'ta'
        ? `${catObj.name_ta} · ${catObj.name_en}`
        : `${catObj.name_en} · ${catObj.name_ta}`
      : D[lang].allProducts;
  }

  const list = allProducts.filter((p) => {
    if (selectedCategory !== 'all' && p.category_id !== selectedCategory) return false;
    if (priceMode === 'priced' && !p.has_price) return false;
    if (priceMode === 'missing' && p.has_price) return false;
    if (!q) return true;
    return [p.name_en, p.tanglish_name, p.name_ta, p.category_en, p.category_ta]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  if ($('#admin-list-sub')) {
    $('#admin-list-sub').textContent = `${list.length} ${D[lang].showingCount}`;
  }

  $('#admin-rows').innerHTML =
    list
      .map((p) => {
        const catName = lang === 'ta' ? p.category_ta : p.category_en;
        const baseQtyLabel = `${p.base_quantity} ${formatUnit(p.base_unit)}${
          p.pricing_type === 'bulk' && p.bag_weight ? ` (${p.bag_weight} kg)` : ''
        }`;
        const priceCell = p.has_price
          ? `<strong>${money(p.base_price)}</strong> <span class="badge-ok">${esc(
              D[lang].priceUpdatedBadge
            )}</span>`
          : `<span class="badge-missing">${esc(D[lang].priceNotUpdated)}</span>`;
        const statusCell = p.active
          ? `<span class="status-pill ok">${esc(D[lang].available)}</span>`
          : `<span class="status-pill off">${esc(D[lang].unavailable)}</span>`;

        return `<tr>
          <td>
            <strong>${esc(p.name_en)}</strong>
            <small>${esc(p.name_ta)}${p.tanglish_name ? ` · ${esc(p.tanglish_name)}` : ''}</small>
          </td>
          <td>${esc(catName)}</td>
          <td>${esc(baseQtyLabel)}</td>
          <td>${priceCell}</td>
          <td>${statusCell}</td>
          <td>
            <div class="actions">
              <button type="button" class="small-button" data-action="edit" data-id="${esc(p.id)}">${
          D[lang].edit
        }</button>
              <button type="button" class="small-button" data-action="history" data-id="${esc(p.id)}">${
          D[lang].history
        }</button>
              <button type="button" class="small-button danger" data-action="delete" data-id="${esc(p.id)}">${
          D[lang].delete
        }</button>
            </div>
          </td>
        </tr>`;
      })
      .join('') || `<tr><td colspan="6" class="empty-cell">${D[lang].empty}</td></tr>`;
}

$('#admin-categories').onclick = (e) => {
  const b = e.target.closest('[data-cat]');
  if (!b) return;
  selectedCategory = b.dataset.cat;
  renderCategorySidebar();
  renderRows();
};

$('#admin-search').oninput = renderRows;
$('#price-filter').onchange = renderRows;

function syncUnitOptions(ptype, preferredUnit = '') {
  const units = UNITS_BY_TYPE[ptype] || UNITS_BY_TYPE.weight;
  const select = $('#base-unit');
  select.innerHTML = units
    .map((u) => `<option value="${esc(u)}">${esc(formatUnit(u))}</option>`)
    .join('');
  if (preferredUnit && units.includes(preferredUnit)) {
    select.value = preferredUnit;
  } else {
    select.value = units[0];
  }
  $('#bag-weight-wrap').classList.toggle('hidden', ptype !== 'bulk');
}

async function updatePricePreview() {
  const box = $('#price-preview');
  if (!box) return;
  const rawPrice = $('#base-price').value.trim();
  if (!rawPrice) {
    box.innerHTML = `<span class="muted-left">${esc(D[lang].previewEmpty)}</span>`;
    return;
  }
  const payload = {
    pricing_type: $('#pricing-type').value,
    base_quantity: Number($('#base-quantity').value),
    base_unit: $('#base-unit').value,
    base_price: Number(rawPrice),
    bag_weight: $('#bag-weight').value ? Number($('#bag-weight').value) : null,
  };
  try {
    const res = await api('/api/admin/pricing-preview', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const opts = res.price_options || [];
    box.innerHTML = opts.length
      ? opts
          .map(
            (o) =>
              `<span class="preview-pill ${o.is_base ? 'base' : ''}">${esc(o.label)} · <b>${money(
                o.price
              )}</b></span>`
          )
          .join('')
      : `<span class="muted-left">${esc(D[lang].previewEmpty)}</span>`;
  } catch (err) {
    box.innerHTML = `<span class="preview-err">${esc(err.message)}</span>`;
  }
}

function schedulePreview() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(updatePricePreview, 120);
}

$('#pricing-type').onchange = () => {
  syncUnitOptions($('#pricing-type').value);
  schedulePreview();
};
$('#base-unit').onchange = schedulePreview;
$('#base-quantity').oninput = schedulePreview;
$('#base-price').oninput = schedulePreview;
$('#bag-weight').oninput = schedulePreview;

function openForm(p) {
  $('#product-form').reset();
  populateCategoryDropdown();
  $('#dialog-title').textContent = p ? D[lang].editTitle : D[lang].addTitle;
  $('#product-id').value = p?.id || '';
  $('#name-en').value = p?.name_en || '';
  $('#tanglish').value = p?.tanglish_name || '';
  $('#name-ta').value = p?.name_ta || '';
  $('#category-id').value =
    p?.category_id || (selectedCategory !== 'all' ? selectedCategory : categories[0]?.id || 'pooja-items');

  const ptype = p?.pricing_type || 'weight';
  $('#pricing-type').value = ptype;
  syncUnitOptions(ptype, p?.base_unit || '');
  $('#base-quantity').value = p?.base_quantity ?? 1;
  $('#base-price').value = p?.base_price ?? '';
  $('#base-price').placeholder = D[lang].basePricePlaceholder;
  $('#bag-weight').value = p?.bag_weight ?? '';
  $('#active').value = p ? (p.active ? 'true' : 'false') : 'true';

  dlg.showModal();
  updatePricePreview();
}

$('#add').onclick = () => openForm(null);
$('#close-dialog').onclick = $('#cancel-dialog').onclick = () => dlg.close();

$('#product-form').onsubmit = async (e) => {
  e.preventDefault();
  const id = $('#product-id').value;
  const rawPrice = $('#base-price').value.trim();
  const rawBagWeight = $('#bag-weight').value.trim();
  const body = {
    name_en: $('#name-en').value,
    tanglish_name: $('#tanglish').value,
    name_ta: $('#name-ta').value,
    category_id: $('#category-id').value,
    pricing_type: $('#pricing-type').value,
    base_quantity: Number($('#base-quantity').value),
    base_unit: $('#base-unit').value,
    base_price: rawPrice === '' ? null : Number(rawPrice),
    bag_weight: rawBagWeight === '' ? null : Number(rawBagWeight),
    active: $('#active').value === 'true',
  };
  try {
    await api(id ? `/api/admin/products/${encodeURIComponent(id)}` : '/api/admin/products', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(body),
    });
    dlg.close();
    toast(D[lang].saved);
    loadData();
  } catch (err) {
    toast(err.message);
  }
};

$('#admin-rows').onclick = async (e) => {
  const b = e.target.closest('[data-action]');
  if (!b) return;
  const id = b.dataset.id;
  const a = b.dataset.action;
  const p = allProducts.find((x) => x.id === id);
  try {
    if (a === 'edit') {
      openForm(p);
    } else if (a === 'history') {
      const rows = await api(`/api/admin/products/${encodeURIComponent(id)}/history`);
      $('#history-content').innerHTML = rows.length
        ? rows
            .map(
              (h) =>
                `<div class="history-row">${new Date(h.updated_at).toLocaleString()} · ${
                  h.old_price != null ? money(h.old_price) : D[lang].priceNotUpdated
                } → ${h.new_price != null ? money(h.new_price) : D[lang].priceNotUpdated}</div>`
            )
            .join('')
        : `<p class="muted">${D[lang].none}</p>`;
      $('#history-dialog').showModal();
    } else if (a === 'delete') {
      pendingDeleteId = id;
      const label = p ? `${p.name_en} (${p.name_ta})` : id;
      $('#delete-message').textContent = `${D[lang].confirmDeletePrefix} "${label}"?`;
      $('#delete-dialog').showModal();
    }
  } catch (err) {
    toast(err.message);
  }
};

$('#confirm-delete').onclick = async () => {
  if (!pendingDeleteId) return;
  try {
    await api(`/api/admin/products/${encodeURIComponent(pendingDeleteId)}`, { method: 'DELETE' });
    $('#delete-dialog').close();
    pendingDeleteId = '';
    toast(D[lang].deletedMsg);
    loadData();
  } catch (err) {
    toast(err.message);
  }
};

document.querySelectorAll('[data-close]').forEach((b) => {
  b.onclick = () => $('#' + b.dataset.close).close();
});

$('#restore-file').onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (!confirm(D[lang].confirmRestore)) {
    e.target.value = '';
    return;
  }
  const form = new FormData();
  form.append('file', file);
  try {
    await api('/api/admin/restore-backup', { method: 'POST', body: form });
    toast(D[lang].backupRestored);
    loadData();
  } catch (err) {
    toast(err.message);
  } finally {
    e.target.value = '';
  }
};

$('#password-form').onsubmit = async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  try {
    await api('/api/admin/password', {
      method: 'POST',
      body: JSON.stringify(Object.fromEntries(f)),
    });
    e.target.reset();
    toast(D[lang].passwordChanged);
  } catch (err) {
    toast(err.message);
  }
};

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    if (D[lang][el.dataset.i18n]) el.textContent = D[lang][el.dataset.i18n];
  });
  $('#language-label').textContent = lang === 'ta' ? 'English' : 'தமிழ்';
  $('#theme-toggle').textContent = document.body.classList.contains('dark') ? '☀' : '☾';
  $('#admin-search').placeholder = D[lang].search;
  $('#base-price').placeholder = D[lang].basePricePlaceholder;
  $('#language-toggle').title = lang === 'ta' ? 'Switch to English' : 'தமிழுக்கு மாற்று';
  $('#theme-toggle').title = document.body.classList.contains('dark') ? 'Light theme' : 'Dark theme';
  const banner = $('#storage-warning');
  if (banner && !banner.classList.contains('hidden')) {
    banner.textContent = D[lang].vercelTmpWarning;
  }
  populateCategoryDropdown();
  renderCategorySidebar();
  renderRows();
}

$('#language-toggle').onclick = () => {
  lang = lang === 'en' ? 'ta' : 'en';
  try {
    localStorage.setItem('arasu-language', lang);
  } catch {}
  applyLang();
};

$('#theme-toggle').onclick = () => {
  document.body.classList.toggle('dark');
  try {
    localStorage.setItem('arasu-dark', document.body.classList.contains('dark') ? '1' : '0');
  } catch {}
  applyLang();
};

try {
  if (localStorage.getItem('arasu-dark') === '1') document.body.classList.add('dark');
} catch {}

applyLang();
