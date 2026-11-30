let csrf = '';
let allProducts = [];
let lang = 'en';
try {
  lang = localStorage.getItem('arasu-language') || 'en';
} catch {}

const $ = (s) => document.querySelector(s);
const dlg = $('#product-dialog');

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
    active: 'Active',
    archived: 'Archived',
    updatedToday: 'Updated today',
    total: 'Total products',
    products: 'Products',
    downloadBackup: 'Download backup',
    restoreBackup: 'Restore backup',
    tanglish: 'Tanglish',
    tamilEnglish: 'Tamil / English',
    price: 'Price',
    unit: 'Unit',
    status: 'Status',
    actions: 'Actions',
    settings: 'Admin settings',
    currentPassword: 'Current password',
    newPassword: 'New password',
    changePassword: 'Change password',
    tamilNameRequired: 'Tamil product name *',
    englishName: 'English name',
    tanglishName: 'Tanglish name',
    category: 'Category',
    priceRequired: 'Price *',
    unitKg: 'Kilogram (kg)',
    unitLitre: 'Litre',
    unitPiece: 'Piece',
    unitPacket: 'Packet',
    notes: 'Notes',
    cancel: 'Cancel',
    save: 'Save',
    priceHistory: 'Price history',
    edit: 'Edit',
    history: 'History',
    archive: 'Archive',
    restore: 'Restore',
    activeValue: 'Active',
    archivedValue: 'Archived',
    none: 'No price changes yet',
    search: 'Search products',
    confirmRestore: 'This backup will replace the current product list. Continue?',
    empty: 'No products found',
    saved: 'Saved',
    archivedMsg: 'Product archived',
    restoredMsg: 'Product restored',
    backupRestored: 'Backup restored',
    passwordChanged: 'Password changed',
    actionFailed: 'Action failed',
    sessionFailed: 'Could not reach the server. Please check your connection and try again.',
    vercelTmpWarning: 'Database not connected: running on temporary Vercel storage. Connect PostgreSQL (DATABASE_URL) in Vercel Storage to save changes permanently.',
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
    active: 'செயலில்',
    archived: 'காப்பகத்தில்',
    updatedToday: 'இன்று புதுப்பித்தவை',
    total: 'மொத்தப் பொருட்கள்',
    products: 'பொருட்கள்',
    downloadBackup: 'Backup பதிவிறக்கு',
    restoreBackup: 'Backup மீட்டமைக்க',
    tanglish: 'Tanglish',
    tamilEnglish: 'தமிழ் / English',
    price: 'விலை',
    unit: 'அலகு',
    status: 'நிலை',
    actions: 'செயல்கள்',
    settings: 'நிர்வாக அமைப்புகள்',
    currentPassword: 'தற்போதைய கடவுச்சொல்',
    newPassword: 'புதிய கடவுச்சொல்',
    changePassword: 'கடவுச்சொல் மாற்று',
    tamilNameRequired: 'பொருளின் தமிழ் பெயர் *',
    englishName: 'ஆங்கிலப் பெயர்',
    tanglishName: 'Tanglish பெயர்',
    category: 'வகை',
    priceRequired: 'விலை *',
    unitKg: 'கிலோ (kg)',
    unitLitre: 'லிட்டர்',
    unitPiece: 'எண்ணிக்கை',
    unitPacket: 'பாக்கெட்',
    notes: 'குறிப்புகள்',
    cancel: 'ரத்து செய்',
    save: 'சேமிக்கவும்',
    priceHistory: 'விலை வரலாறு',
    edit: 'திருத்து',
    history: 'வரலாறு',
    archive: 'காப்பகப்படுத்து',
    restore: 'மீட்டெடு',
    activeValue: 'செயலில்',
    archivedValue: 'காப்பகத்தில்',
    none: 'விலை மாற்ற வரலாறு இல்லை',
    search: 'பொருளைத் தேடுங்கள்',
    confirmRestore: 'இந்த backup தற்போதைய பொருள் பட்டியலை மாற்றும். தொடரவா?',
    empty: 'பொருட்கள் இல்லை',
    saved: 'சேமிக்கப்பட்டது',
    archivedMsg: 'காப்பகப்படுத்தப்பட்டது',
    restoredMsg: 'மீட்டெடுக்கப்பட்டது',
    backupRestored: 'Backup மீட்டமைக்கப்பட்டது',
    passwordChanged: 'கடவுச்சொல் மாற்றப்பட்டது',
    actionFailed: 'செயல் தோல்வியடைந்தது',
    sessionFailed: 'சேவையகத்தைத் தொடர்புகொள்ள முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    vercelTmpWarning: 'தரவுத்தளம் இணைக்கப்படவில்லை: Vercel தற்காலிக சேமிப்பில் இயங்குகிறது. மாற்றங்களை நிரந்தரமாக சேமிக்க Vercel Storage-இல் PostgreSQL (DATABASE_URL) இணைக்கவும்.',
  },
};

if (!D[lang]) lang = 'en';

const alias = {
  பச்சரிசி: 'Pacharisi',
  'புழுங்கல் அரிசி': 'Puzhungal arisi',
  'துவரம் பருப்பு': 'Thuvaram paruppu',
  உளுந்து: 'Ulundhu',
  'கடலை பருப்பு': 'Kadalai paruppu',
  சர்க்கரை: 'Sakkarai',
  கோதுமை: 'Gothumai',
  ரவை: 'Rava',
  மைதா: 'Maida',
  'கடலை எண்ணெய்': 'Kadalai ennai',
};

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

async function initSession() {
  try {
    const d = await fetchSession();
    if (d.admin) showDashboard();
  } catch {
    setLoginError(D[lang].sessionFailed);
  }
}

const sessionReady = initSession();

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
    await api('/api/admin/logout', { method: 'POST' });
    location.reload();
  } catch (e) {
    toast(e.message);
  }
};

async function loadData() {
  try {
    const [p, s] = await Promise.all([api('/api/admin/products'), api('/api/admin/stats')]);
    allProducts = p;
    $('#stat-active').textContent = s.active;
    $('#stat-archived').textContent = s.archived;
    $('#stat-updated').textContent = s.updated_today;
    $('#stat-total').textContent = s.total;
    renderRows();
  } catch (e) {
    toast(e.message);
  }
}

function renderRows() {
  if (!$('#admin-rows')) return;
  const q = ($('#admin-search').value || '').toLowerCase();
  const list = allProducts.filter((p) =>
    [p.name_ta, p.name_en, p.tanglish_name, p.name_tanglish, p.category]
      .join(' ')
      .toLowerCase()
      .includes(q)
  );
  $('#admin-rows').innerHTML =
    list
      .map(
        (p) =>
          `<tr><td><strong>${esc(
            p.name_tanglish || p.tanglish_name || alias[p.name_ta] || p.name_ta
          )}</strong></td><td>${esc(p.name_ta)}${
            p.name_en ? `<br><small>${esc(p.name_en)}</small>` : ''
          }</td><td>${money(p.price)}</td><td>${esc(p.unit)}</td><td>${
            p.active ? D[lang].activeValue : D[lang].archivedValue
          }</td><td><div class="actions"><button type="button" class="small-button" data-action="edit" data-id="${esc(
            p.id
          )}">${D[lang].edit}</button><button type="button" class="small-button" data-action="history" data-id="${esc(
            p.id
          )}">${D[lang].history}</button><button type="button" class="small-button ${
            p.active ? 'danger' : ''
          }" data-action="${p.active ? 'archive' : 'restore'}" data-id="${esc(p.id)}">${
            p.active ? D[lang].archive : D[lang].restore
          }</button></div></td></tr>`
      )
      .join('') || `<tr><td colspan="6" class="empty-cell">${D[lang].empty}</td></tr>`;
}

$('#admin-search').oninput = renderRows;

function openForm(p) {
  $('#product-form').reset();
  $('#dialog-title').textContent = p ? D[lang].editTitle : D[lang].addTitle;
  $('#product-id').value = p?.id || '';
  $('#name-ta').value = p?.name_ta || '';
  $('#name-en').value = p?.name_en || '';
  $('#tanglish').value = p?.tanglish_name || '';
  $('#category').value = p?.category || '';
  $('#price').value = p?.price ?? '';
  $('#unit').value = p?.unit || 'kg';
  $('#notes').value = p?.notes || '';
  dlg.showModal();
}

$('#add').onclick = () => openForm(null);
$('#close-dialog').onclick = $('#cancel-dialog').onclick = () => dlg.close();

$('#product-form').onsubmit = async (e) => {
  e.preventDefault();
  const id = $('#product-id').value;
  const body = {
    name_ta: $('#name-ta').value,
    name_en: $('#name-en').value,
    tanglish_name: $('#tanglish').value,
    category: $('#category').value,
    price: Number($('#price').value),
    unit: $('#unit').value,
    notes: $('#notes').value,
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
                `<div class="history-row">${new Date(h.updated_at).toLocaleString()} · ${money(
                  h.old_price
                )} → ${money(h.new_price)}</div>`
            )
            .join('')
        : `<p class="muted">${D[lang].none}</p>`;
      $('#history-dialog').showModal();
    } else {
      await api(`/api/admin/products/${encodeURIComponent(id)}/${a}`, { method: 'POST' });
      toast(a === 'archive' ? D[lang].archivedMsg : D[lang].restoredMsg);
      loadData();
    }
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
  $('#language-toggle').title = lang === 'ta' ? 'Switch to English' : 'தமிழுக்கு மாற்று';
  $('#theme-toggle').title = document.body.classList.contains('dark') ? 'Light theme' : 'Dark theme';
  const banner = $('#storage-warning');
  if (banner && !banner.classList.contains('hidden')) {
    banner.textContent = D[lang].vercelTmpWarning;
  }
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
