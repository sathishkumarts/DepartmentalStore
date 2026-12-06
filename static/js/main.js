const $ = (s) => document.querySelector(s);
const results = $('#results');
const search = $('#search');

const dict = {
  en: {
    tagline: 'Grocery prices, right at your fingertips',
    adminLogin: 'Admin Login',
    billsBtn: 'Bills',
    cartWord: 'Cart',
    eyebrow: 'TODAY’S GROCERY PRICES',
    heroTitle: 'What are you looking for?',
    heroSub: 'Search in English, Tamil or Tanglish',
    try: 'Try:',
    categoriesTitle: 'Categories',
    categoriesSub: 'Filter by product type',
    allProducts: 'All Products',
    searchResults: 'Search results',
    upToDate: 'Use + / − beside any quantity to add to bill',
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
    fixedPack: 'Fixed pack',
    bagPack: 'Bag / Bulk',
    itemsCount: 'items',
    itemSingular: 'item',
    viewCart: 'View Cart & Bill →',
    billingTitle: 'CUSTOMER BILLING',
    cartEmpty: 'Your cart is empty. Tap + beside any product quantity to add items.',
    subtotalLabel: 'Subtotal',
    totalPayable: 'Total Payable',
    addMore: '＋ Add more',
    clearCart: 'Clear cart',
    resetCartShort: 'Reset',
    generateBill: 'Generate Bill',
    generatingBill: 'Generating...',
    clearCartTitle: 'Clear Cart',
    clearCartConfirm: 'Are you sure you want to remove all items and price adjustments from the current cart?',
    cancel: 'Cancel',
    invoiceEyebrow: 'GENERATED BILL',
    billPreviewTitle: 'Bill Preview',
    downloadPdf: 'Download PDF',
    downloadPng: 'Download Image (PNG)',
    shareBill: 'Share Bill',
    shareWhatsapp: 'Share on WhatsApp',
    printBill: 'Print',
    startNewBill: 'Start New Bill',
    whatsappEyebrow: 'WHATSAPP SHARE',
    whatsappTitle: 'Share on WhatsApp',
    countryCode: 'Code',
    mobileNumber: 'Customer WhatsApp Number *',
    messagePreview: 'Bill Message Preview',
    waAttachNote:
      'Note: WhatsApp chat links pre-fill the bill text. To send the PDF/PNG receipt file, tap "Share Bill PDF / Image via Share Sheet" on mobile or download the PDF and attach it inside WhatsApp before pressing Send.',
    waShareFile: 'Share Bill PDF / Image via Share Sheet',
    waDownloadAttach: 'Download PDF to Attach',
    openWhatsappChat: 'Open WhatsApp Chat',
    invalidIndianPhone: 'Please enter a valid 10-digit Indian mobile number (starting with 6–9).',
    invalidPhone: 'Please enter a valid mobile number (7–15 digits).',
    editPrice: 'Edit Price',
    resetPrice: 'Reset',
    applyPrice: 'Apply',
    adjustedTag: 'Adjusted',
    origLabel: 'Orig',
    removeItem: 'Remove',
    invalidPriceMsg: 'Enter a valid price greater than ₹0.',
    billHistoryEyebrow: 'COMPLETED BILLS',
    billHistoryTitle: 'Recent Bills',
    noBillsYet: 'No completed bills yet.',
    viewBill: 'View Bill',
    newBillStarted: 'Started a fresh bill',
    pdfDownloaded: 'PDF bill downloaded',
    pngDownloaded: 'PNG bill image downloaded',
    billShared: 'Bill shared successfully',
    billCopied: 'Bill summary copied. Use Download PDF/PNG to save or attach the receipt.',
    shareUnavailable: 'Direct sharing is unavailable on this browser. Please use Download PDF/PNG.',
    offlineBillSaved: 'Saved bill locally (offline mode)',
  },
  ta: {
    tagline: 'மளிகைப் பொருட்களின் விலை – இனி உங்கள் விரல் நுனியில்!',
    adminLogin: 'நிர்வாகி உள்நுழைவு',
    billsBtn: 'பில்கள்',
    cartWord: 'கார்ட்',
    eyebrow: 'இன்றைய மளிகைப் பொருட்களின் விலை',
    heroTitle: 'உங்களுக்கு என்ன பொருள் வேண்டும்?',
    heroSub: 'தமிழ், ஆங்கிலம் அல்லது Tanglish-ல் தேடுங்கள்',
    try: 'தேடுக:',
    categoriesTitle: 'பொருள் வகைகள்',
    categoriesSub: 'வகையின் அடிப்படையில் பார்க்கவும்',
    allProducts: 'எல்லாப் பொருட்களும்',
    searchResults: 'தேடல் முடிவுகள்',
    upToDate: 'பில் போட + / − பொத்தான்களைப் பயன்படுத்தவும்',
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
    fixedPack: 'நிலையான விலை',
    bagPack: 'மூட்டை / மொத்த விலை',
    itemsCount: 'பொருட்கள்',
    itemSingular: 'பொருள்',
    viewCart: 'கார்ட் & பில் பார்க்க →',
    billingTitle: 'வாடிக்கையாளர் பில்லிங்',
    cartEmpty: 'கார்ட் காலியாக உள்ளது. பொருளைச் சேர்க்க + பொத்தானைத் தொடவும்.',
    subtotalLabel: 'கூட்டுத்தொகை',
    totalPayable: 'மொத்தத் தொகை',
    addMore: '＋ மேலும் சேர்க்க',
    clearCart: 'கார்ட்டை அழி',
    resetCartShort: 'மீட்டமை',
    generateBill: 'பில் உருவாக்கு',
    generatingBill: 'உருவாக்குகிறது...',
    clearCartTitle: 'கார்ட்டை அழிக்கவா?',
    clearCartConfirm: 'தற்போதைய கார்ட்டில் உள்ள அனைத்து பொருட்களையும் விலை மாற்றங்களையும் நீக்கவா?',
    cancel: 'ரத்து செய்',
    invoiceEyebrow: 'உருவாக்கப்பட்ட பில்',
    billPreviewTitle: 'பில் முன்னோட்டம்',
    downloadPdf: 'PDF பதிவிறக்கு',
    downloadPng: 'படம் (PNG) பதிவிறக்கு',
    shareBill: 'பில் பகிர்',
    shareWhatsapp: 'WhatsApp-ல் பகிர்',
    printBill: 'அச்சிடு',
    startNewBill: 'புதிய பில் தொடங்கு',
    whatsappEyebrow: 'WHATSAPP பகிர்வு',
    whatsappTitle: 'WhatsApp-ல் பகிர்',
    countryCode: 'குறியீடு',
    mobileNumber: 'வாடிக்கையாளர் WhatsApp எண் *',
    messagePreview: 'பில் செய்தி முன்னோட்டம்',
    waAttachNote:
      'குறிப்பு: WhatsApp இணைப்பு பில் விவரத்தை தானாக நிரப்பும். PDF/PNG ரசீதை அனுப்ப, மொபைலில் "Share Bill PDF / Image" அல்லது PDF பதிவிறக்கி WhatsApp-ல் இணைக்கவும்.',
    waShareFile: 'PDF / படம் பகிர் (Share Sheet)',
    waDownloadAttach: 'PDF பதிவிறக்கு',
    openWhatsappChat: 'WhatsApp திறக்கவும்',
    invalidIndianPhone: 'சரியான 10 இலக்க இந்திய மொபைல் எண்ணை உள்ளிடவும் (6–9ல் தொடங்க வேண்டும்).',
    invalidPhone: 'சரியான மொபைல் எண்ணை உள்ளிடவும் (7–15 இலக்கங்கள்).',
    editPrice: 'விலை மாற்று',
    resetPrice: 'மீட்டமை',
    applyPrice: 'சேமி',
    adjustedTag: 'மாற்றப்பட்டது',
    origLabel: 'அசல்',
    removeItem: 'நீக்கு',
    invalidPriceMsg: '₹0 விட அதிகமான சரியான விலையை உள்ளிடவும்.',
    billHistoryEyebrow: 'முடிந்த பில்கள்',
    billHistoryTitle: 'சமீபத்திய பில்கள்',
    noBillsYet: 'இதுவரை பில்கள் எதுவும் இல்லை.',
    viewBill: 'பில் பார்',
    newBillStarted: 'புதிய பில் தொடங்கப்பட்டது',
    pdfDownloaded: 'PDF பில் பதிவிறக்கப்பட்டது',
    pngDownloaded: 'PNG பில் பதிவிறக்கப்பட்டது',
    billShared: 'பில் வெற்றிகரமாகப் பகிரப்பட்டது',
    billCopied: 'பில் விவரம் நகலெடுக்கப்பட்டது. PDF/PNG பதிவிறக்கவும்.',
    shareUnavailable: 'இந்த உலாவியில் நேரடி பகிர்வு இல்லை. PDF/PNG பதிவிறக்கவும்.',
    offlineBillSaved: 'பில் ஆஃப்லைனில் சேமிக்கப்பட்டது',
  },
};

let lang = 'en';
try {
  lang = localStorage.getItem('arasu-language') || 'en';
} catch {}
if (!dict[lang]) lang = 'en';

let categories = readStorage('arasu-categories', []);
let catalogue = readStorage('arasu-products-v2', []);
let cart = readCartStorage(); // Array of { key, product_id, option_key, name_en, name_ta, tanglish_name, qty_label, count, original_price, adjusted_price }
let activeCategory = 'all';
let hasLoaded = catalogue.length > 0 && categories.length > 0;
let searchRequest = 0;
let editingPriceKey = null;
let currentBill = null;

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

function readCartStorage() {
  try {
    // Clean up any legacy persistent cart so closing a tab always starts fresh.
    localStorage.removeItem('arasu-cart-v1');
    const parsed = JSON.parse(sessionStorage.getItem('arasu-cart-v1') || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (it) =>
        it &&
        typeof it.key === 'string' &&
        typeof it.product_id === 'string' &&
        typeof it.option_key === 'string' &&
        Number(it.count) > 0
    );
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    sessionStorage.setItem('arasu-cart-v1', JSON.stringify(cart));
  } catch {}
}

function norm(s = '') {
  return window.ArasuSearch.norm(s);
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

function toPaise(val) {
  return Math.round(Number(val || 0) * 100);
}

function fromPaise(paise) {
  return Math.round(paise) / 100;
}

function toast(msg) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2800);
}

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
  const filtered = catalogue.filter((p) => catId === 'all' || p.category_id === catId);
  return window.ArasuSearch.filterAndSort(filtered, q);
}

/* ---------- Cart Math & Sync ---------- */

function cartKey(productId, optionKey) {
  return `${productId}::${optionKey}`;
}

function getCartItem(key) {
  return cart.find((it) => it.key === key) || null;
}

function getEffectiveUnitPrice(item) {
  return item.adjusted_price != null ? item.adjusted_price : item.original_price;
}

function computeCartTotals() {
  let totalCount = 0;
  let subtotalPaise = 0;
  for (const it of cart) {
    if (it.count <= 0) continue;
    const unitPaise = toPaise(getEffectiveUnitPrice(it));
    totalCount += it.count;
    subtotalPaise += unitPaise * it.count;
  }
  return {
    totalCount,
    subtotalPaise,
    subtotal: fromPaise(subtotalPaise),
  };
}

function updateCartChrome() {
  const { totalCount, subtotal } = computeCartTotals();
  const headerCount = $('#header-cart-count');
  if (headerCount) headerCount.textContent = String(totalCount);
  const headerReset = $('#header-cart-reset');
  if (headerReset) headerReset.classList.toggle('hidden', totalCount === 0);

  const bar = $('#floating-cart-bar');
  const labelEl = $('#floating-cart-label');
  const totalEl = $('#floating-cart-total');
  const word = totalCount === 1 ? dict[lang].itemSingular : dict[lang].itemsCount;
  const labelText = `${dict[lang].cartWord} (${totalCount} ${word})`;

  if (bar && labelEl && totalEl) {
    bar.classList.toggle('hidden', totalCount === 0);
    document.body.classList.toggle('has-floating-cart', totalCount > 0);
    labelEl.textContent = labelText;
    totalEl.textContent = money(subtotal);
  }
  const cartDialogTitle = $('#cart-dialog-title');
  if (cartDialogTitle) {
    cartDialogTitle.textContent = labelText;
  }
}

function syncCardStepper(key) {
  const item = getCartItem(key);
  const count = item ? item.count : 0;
  document.querySelectorAll(`[data-stepper-key="${CSS.escape(key)}"]`).forEach((row) => {
    row.classList.toggle('in-cart', count > 0);
    const countEl = row.querySelector('[data-step-count]');
    const decBtn = row.querySelector('[data-step="-1"]');
    if (countEl) countEl.textContent = String(count);
    if (decBtn) decBtn.disabled = count <= 0;
  });
}

function syncAllCardSteppers() {
  const countMap = new Map(cart.map((it) => [it.key, it.count]));
  document.querySelectorAll('[data-stepper-key]').forEach((row) => {
    const key = row.dataset.stepperKey;
    const count = countMap.get(key) || 0;
    row.classList.toggle('in-cart', count > 0);
    const countEl = row.querySelector('[data-step-count]');
    const decBtn = row.querySelector('[data-step="-1"]');
    if (countEl) countEl.textContent = String(count);
    if (decBtn) decBtn.disabled = count <= 0;
  });
}

function updateCartQuantity(productId, optionKey, delta) {
  const key = cartKey(productId, optionKey);
  const idx = cart.findIndex((it) => it.key === key);

  if (idx !== -1) {
    const nextCount = cart[idx].count + delta;
    if (nextCount <= 0) {
      cart.splice(idx, 1);
      if (editingPriceKey === key) editingPriceKey = null;
    } else {
      cart[idx].count = Math.min(nextCount, 9999);
    }
  } else if (delta > 0) {
    const prod = catalogue.find((p) => p.id === productId);
    if (!prod || !prod.has_price) return;
    const opt = (prod.price_options || []).find((o) => o.key === optionKey);
    if (!opt) return;
    cart.push({
      key,
      product_id: productId,
      option_key: optionKey,
      name_en: prod.name_en,
      name_ta: prod.name_ta,
      tanglish_name: prod.tanglish_name || '',
      qty_label: opt.label,
      count: 1,
      original_price: Number(opt.price),
      adjusted_price: null,
    });
  }

  saveCart();
  syncCardStepper(key);
  updateCartChrome();
  if ($('#cart-dialog')?.open) {
    renderCartModal();
  }
}

function removeCartLine(key) {
  const idx = cart.findIndex((it) => it.key === key);
  if (idx === -1) return;
  cart.splice(idx, 1);
  if (editingPriceKey === key) editingPriceKey = null;
  saveCart();
  syncCardStepper(key);
  updateCartChrome();
  renderCartModal();
}

function clearCartAll() {
  cart = [];
  editingPriceKey = null;
  saveCart();
  syncAllCardSteppers();
  updateCartChrome();
  if ($('#cart-dialog')?.open) renderCartModal();
}

/* ---------- Homepage Rendering ---------- */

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
  const primaryName = lang === 'ta' ? p.name_ta || p.name_en : p.name_en;
  const secondaryName = lang === 'ta' ? (p.name_ta ? p.name_en : '') : p.name_ta;
  const tanglish = p.tanglish_name || p.name_tanglish || '';
  const showTanglish = tanglish && tanglish.toLowerCase() !== primaryName.toLowerCase();

  const options = Array.isArray(p.price_options) ? p.price_options : [];

  let pricingHtml = '';
  if (!p.has_price || !options.length) {
    pricingHtml = `
      <div class="price-missing-box">
        <span class="badge-missing">${esc(dict[lang].priceNotUpdated)}</span>
        <span class="pack-label">${esc(basePackLabel(p))}</span>
      </div>`;
  } else {
    const tag =
      options.length === 1
        ? `<div class="pack-meta"><span class="pack-badge">${esc(
            p.pricing_type === 'bulk' ? dict[lang].bagPack : dict[lang].fixedPack
          )}</span></div>`
        : '';
    pricingHtml = `
      ${tag}
      <div class="qty-billing-list">
        ${options
          .map((opt) => {
            const key = cartKey(p.id, opt.key);
            const item = getCartItem(key);
            const count = item ? item.count : 0;
            return `
              <div class="qty-bill-row ${count > 0 ? 'in-cart' : ''}" data-stepper-key="${esc(
              key
            )}" data-pid="${esc(p.id)}" data-opt-key="${esc(opt.key)}">
                <span class="qb-qty">${esc(opt.label)}</span>
                <strong class="qb-price">${money(opt.price)}</strong>
                <div class="stepper">
                  <button type="button" class="step-btn" data-step="-1" aria-label="Decrease ${esc(
                    opt.label
                  )}" ${count <= 0 ? 'disabled' : ''}>−</button>
                  <span class="step-count" data-step-count>${count}</span>
                  <button type="button" class="step-btn plus" data-step="1" aria-label="Increase ${esc(
                    opt.label
                  )}">+</button>
                </div>
              </div>`;
          })
          .join('')}
      </div>`;
  }

  return `
    <article class="product-card" data-product-id="${esc(p.id)}">
      <div class="product-head">
        <p class="product-name">${esc(primaryName)}</p>
        ${secondaryName ? `<p class="product-ta">${esc(secondaryName)}</p>` : ''}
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

  // Filter and rank directly from loaded in-memory catalogue for instant zero-latency response.
  const rows = localSearch(q, activeCategory);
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

/* ---------- Cart & Price Adjustment Modal ---------- */

function renderCartModal() {
  updateCartChrome();
  const wrap = $('#cart-items-wrap');
  const summary = $('#cart-summary-box');
  const clearBtn = $('#clear-cart-btn');
  const genBtn = $('#generate-bill-btn');

  if (!cart.length) {
    wrap.innerHTML = `<div class="empty">${esc(dict[lang].cartEmpty)}</div>`;
    summary.classList.add('hidden');
    clearBtn.classList.add('hidden');
    genBtn.classList.add('hidden');
    return;
  }

  const { subtotal } = computeCartTotals();
  summary.classList.remove('hidden');
  clearBtn.classList.remove('hidden');
  genBtn.classList.remove('hidden');
  $('#cart-subtotal').textContent = money(subtotal);
  $('#cart-total').textContent = money(subtotal);

  wrap.innerHTML = cart
    .map((it) => {
      const unitPrice = getEffectiveUnitPrice(it);
      const isAdjusted = it.adjusted_price != null && toPaise(it.adjusted_price) !== toPaise(it.original_price);
      const lineTotal = fromPaise(toPaise(unitPrice) * it.count);
      const isEditing = editingPriceKey === it.key;

      const priceArea = isEditing
        ? `<div class="cart-price-editor">
             <input type="number" class="cart-price-input" data-price-input="${esc(
               it.key
             )}" min="0.01" step="0.01" value="${unitPrice}" aria-label="Unit price">
             <button type="button" class="small-button primary-mini" data-cart-action="save-price" data-key="${esc(
               it.key
             )}">${esc(dict[lang].applyPrice)}</button>
             <button type="button" class="small-button" data-cart-action="cancel-price" data-key="${esc(
               it.key
             )}">${esc(dict[lang].cancel)}</button>
           </div>`
        : `<div class="cart-price-view">
             <span>${money(unitPrice)}</span>
             ${
               isAdjusted
                 ? `<span class="adj-badge">${esc(dict[lang].adjustedTag)}</span>
                    <span class="orig-strike">${esc(dict[lang].origLabel)}: ${money(it.original_price)}</span>`
                 : ''
             }
             <div class="cart-price-btns">
               <button type="button" class="small-button" data-cart-action="edit-price" data-key="${esc(
                 it.key
               )}">${esc(dict[lang].editPrice)}</button>
               ${
                 isAdjusted
                   ? `<button type="button" class="small-button" data-cart-action="reset-price" data-key="${esc(
                       it.key
                     )}">${esc(dict[lang].resetPrice)}</button>`
                   : ''
               }
             </div>
           </div>`;

      return `
        <div class="cart-line" data-cart-key="${esc(it.key)}">
          <div class="cart-line-main">
            <div class="cart-line-info">
              <strong>${esc(it.name_en)}</strong>
              ${it.name_ta ? `<small>${esc(it.name_ta)}</small>` : ''}
              <span class="cart-qty-badge">${esc(it.qty_label)} × ${it.count}</span>
            </div>
            <div class="cart-line-amount">
              <strong>${money(lineTotal)}</strong>
              <button type="button" class="small-button danger" data-cart-action="remove" data-key="${esc(
                it.key
              )}">${esc(dict[lang].removeItem)}</button>
            </div>
          </div>
          <div class="cart-line-controls">
            <div class="stepper">
              <button type="button" class="step-btn" data-cart-action="dec" data-key="${esc(it.key)}">−</button>
              <span class="step-count">${it.count}</span>
              <button type="button" class="step-btn plus" data-cart-action="inc" data-key="${esc(it.key)}">+</button>
            </div>
            ${priceArea}
          </div>
        </div>`;
    })
    .join('');
}

function openCartModal() {
  editingPriceKey = null;
  renderCartModal();
  $('#cart-dialog').showModal();
}

/* ---------- Bill Generation, PDF/PNG, Share, WhatsApp & History ---------- */

function saveLocalBill(bill) {
  const list = readStorage('arasu-bills-history', []);
  const deduped = [bill, ...list.filter((b) => b.bill_no !== bill.bill_no)].slice(0, 100);
  saveStorage('arasu-bills-history', deduped);
}

function buildLocalBill() {
  const nowDt = new Date();
  let seq = 1;
  try {
    seq = Math.max(1, Number(localStorage.getItem('arasu-bill-seq') || '1'));
    localStorage.setItem('arasu-bill-seq', String(seq + 1));
  } catch {}
  const items = cart
    .filter((it) => it.count > 0)
    .map((it) => {
      const unitPrice = getEffectiveUnitPrice(it);
      const unitPaise = toPaise(unitPrice);
      const origPaise = toPaise(it.original_price);
      return {
        product_id: it.product_id,
        option_key: it.option_key,
        name_en: it.name_en,
        name_ta: it.name_ta,
        tanglish_name: it.tanglish_name,
        qty_label: it.qty_label,
        count: it.count,
        original_unit_price: fromPaise(origPaise),
        unit_price: fromPaise(unitPaise),
        is_adjusted: unitPaise !== origPaise,
        line_total: fromPaise(unitPaise * it.count),
      };
    });
  const subtotalPaise = items.reduce((sum, it) => sum + toPaise(it.line_total), 0);
  return {
    bill_no: `AM${String(seq).padStart(3, '0')}`,
    created_at: nowDt.toISOString(),
    date_str: new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(nowDt),
    time_str: new Intl.DateTimeFormat('en-IN', { timeStyle: 'short' }).format(nowDt),
    items,
    item_count: items.reduce((sum, it) => sum + it.count, 0),
    subtotal: fromPaise(subtotalPaise),
    total_amount: fromPaise(subtotalPaise),
  };
}

function showBillDialog(bill) {
  currentBill = bill;
  $('#bill-dialog-heading').textContent = `${dict[lang].billPreviewTitle} · ${bill.bill_no}`;
  $('#bill-preview-wrap').innerHTML = window.ArasuBill.renderPreviewHTML(bill);
  $('#bill-print-sheet').innerHTML = window.ArasuBill.renderPreviewHTML(bill);
  $('#bill-dialog').showModal();
}

function generateBill() {
  if (!cart.length) return;
  const bill = buildLocalBill();
  saveLocalBill(bill);
  $('#cart-dialog').close();
  showBillDialog(bill);
}

async function shareBillNative(preferFile = true) {
  if (!currentBill) return;
  const text = window.ArasuBill.buildWhatsAppText(currentBill);
  const title = `ARASU MALIGAI - Bill ${currentBill.bill_no}`;

  if (navigator.share) {
    try {
      if (preferFile && navigator.canShare) {
        const pdfBlob = await window.ArasuBill.generatePdfBlob(currentBill);
        const pdfFile = new File([pdfBlob], `ARASU-MALIGAI-${currentBill.bill_no}.pdf`, {
          type: 'application/pdf',
        });
        if (navigator.canShare({ files: [pdfFile] })) {
          await navigator.share({ title, text, files: [pdfFile] });
          toast(dict[lang].billShared);
          return true;
        }
        const pngBlob = await window.ArasuBill.generatePngBlob(currentBill);
        if (pngBlob) {
          const pngFile = new File([pngBlob], `ARASU-MALIGAI-${currentBill.bill_no}.png`, {
            type: 'image/png',
          });
          if (navigator.canShare({ files: [pngFile] })) {
            await navigator.share({ title, text, files: [pngFile] });
            toast(dict[lang].billShared);
            return true;
          }
        }
      }
      await navigator.share({ title, text });
      toast(dict[lang].billShared);
      return true;
    } catch (err) {
      if (err && err.name === 'AbortError') {
        return false;
      }
    }
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      toast(dict[lang].billCopied);
      return false;
    } catch {}
  }
  toast(dict[lang].shareUnavailable);
  return false;
}

function openBillHistoryModal() {
  const listEl = $('#bill-history-list');
  const merged = readStorage('arasu-bills-history', []).sort((a, b) =>
    String(b.created_at || '').localeCompare(String(a.created_at || ''))
  );
  $('#bill-history-dialog').showModal();

  if (!merged.length) {
    listEl.innerHTML = `<div class="empty">${esc(dict[lang].noBillsYet)}</div>`;
    return;
  }

  listEl.innerHTML = merged
    .map(
      (b) => `
      <div class="history-bill-row">
        <div>
          <strong>${esc(b.bill_no)}</strong>
          <small>${esc(b.date_str)} · ${esc(b.time_str)} · ${b.item_count} ${esc(dict[lang].itemsCount)}</small>
        </div>
        <div class="history-bill-right">
          <strong>${money(b.total_amount)}</strong>
          <button type="button" class="small-button" data-open-bill="${esc(b.bill_no)}">${esc(
        dict[lang].viewBill
      )}</button>
        </div>
      </div>`
    )
    .join('');

  listEl.onclick = (e) => {
    const btn = e.target.closest('[data-open-bill]');
    if (!btn) return;
    const found = merged.find((b) => b.bill_no === btn.dataset.openBill);
    if (!found) return;
    $('#bill-history-dialog').close();
    showBillDialog(found);
  };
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
  updateCartChrome();
  render();
  if ($('#cart-dialog')?.open) renderCartModal();
}

/* ---------- Event Listeners ---------- */

$('#category-tabs').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-cat]');
  if (!btn) return;
  activeCategory = btn.dataset.cat;
  renderCategoryTabs();
  render();
});

results.addEventListener('click', (e) => {
  const stepBtn = e.target.closest('[data-step]');
  if (!stepBtn) return;
  const row = stepBtn.closest('[data-stepper-key]');
  if (!row) return;
  const delta = Number(stepBtn.dataset.step);
  updateCartQuantity(row.dataset.pid, row.dataset.optKey, delta);
});

function promptResetCart() {
  if (!cart.length) {
    toast(dict[lang].cartEmpty);
    return;
  }
  $('#clear-cart-dialog').showModal();
}

function attachCartButtonHandlers(btn, onTap) {
  if (!btn) return;
  let timer = null;
  let longPressed = false;
  let startX = 0;
  let startY = 0;

  const cancelHold = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };

  btn.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    longPressed = false;
    startX = e.clientX;
    startY = e.clientY;
    cancelHold();
    timer = setTimeout(() => {
      longPressed = true;
      if (navigator.vibrate) navigator.vibrate(25);
      promptResetCart();
    }, 550);
  });

  btn.addEventListener('pointermove', (e) => {
    if (!timer) return;
    if (Math.hypot(e.clientX - startX, e.clientY - startY) > 10) {
      cancelHold();
    }
  });

  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => btn.addEventListener(ev, cancelHold));

  btn.addEventListener('click', (e) => {
    if (longPressed) {
      e.preventDefault();
      longPressed = false;
      return;
    }
    onTap();
  });
}

attachCartButtonHandlers($('#header-cart-btn'), openCartModal);
attachCartButtonHandlers($('#floating-cart-open'), openCartModal);
$('#header-cart-reset').onclick = promptResetCart;
$('#floating-cart-reset').onclick = promptResetCart;
$('#add-more-btn').onclick = () => $('#cart-dialog').close();
$('#open-bill-history').onclick = openBillHistoryModal;

$('#clear-cart-btn').onclick = promptResetCart;
$('#confirm-clear-cart').onclick = () => {
  clearCartAll();
  $('#clear-cart-dialog').close();
};

$('#cart-items-wrap').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-cart-action]');
  if (!btn) return;
  const action = btn.dataset.cartAction;
  const key = btn.dataset.key;
  const item = getCartItem(key);
  if (!item) return;

  if (action === 'inc') {
    updateCartQuantity(item.product_id, item.option_key, 1);
  } else if (action === 'dec') {
    updateCartQuantity(item.product_id, item.option_key, -1);
  } else if (action === 'remove') {
    removeCartLine(key);
  } else if (action === 'edit-price') {
    editingPriceKey = key;
    renderCartModal();
    const inp = document.querySelector(`[data-price-input="${CSS.escape(key)}"]`);
    if (inp) {
      inp.focus();
      inp.select();
    }
  } else if (action === 'cancel-price') {
    editingPriceKey = null;
    renderCartModal();
  } else if (action === 'reset-price') {
    item.adjusted_price = null;
    editingPriceKey = null;
    saveCart();
    renderCartModal();
  } else if (action === 'save-price') {
    const inp = document.querySelector(`[data-price-input="${CSS.escape(key)}"]`);
    const val = Number(inp ? inp.value : '');
    if (!Number.isFinite(val) || val <= 0 || val >= 1e9) {
      toast(dict[lang].invalidPriceMsg);
      return;
    }
    item.adjusted_price = fromPaise(toPaise(val));
    editingPriceKey = null;
    saveCart();
    renderCartModal();
  }
});

$('#generate-bill-btn').onclick = generateBill;

$('#download-pdf-btn').onclick = async () => {
  if (!currentBill) return;
  const blob = await window.ArasuBill.generatePdfBlob(currentBill);
  window.ArasuBill.downloadBlob(blob, `ARASU-MALIGAI-${currentBill.bill_no}.pdf`);
  toast(dict[lang].pdfDownloaded);
};

$('#download-png-btn').onclick = async () => {
  if (!currentBill) return;
  const blob = await window.ArasuBill.generatePngBlob(currentBill);
  if (blob) {
    window.ArasuBill.downloadBlob(blob, `ARASU-MALIGAI-${currentBill.bill_no}.png`);
    toast(dict[lang].pngDownloaded);
  }
};

$('#share-bill-btn').onclick = () => shareBillNative(true);

$('#print-bill-btn').onclick = () => {
  if (!currentBill) return;
  document.body.classList.add('printing-bill');
  window.print();
  setTimeout(() => document.body.classList.remove('printing-bill'), 400);
};

$('#new-bill-btn').onclick = () => {
  clearCartAll();
  currentBill = null;
  $('#bill-dialog').close();
  toast(dict[lang].newBillStarted);
};

$('#whatsapp-bill-btn').onclick = async () => {
  if (!currentBill) return;
  $('#wa-error').classList.add('hidden');
  $('#wa-message-preview').value = window.ArasuBill.buildWhatsAppText(currentBill);

  // Show direct file-share option if the device supports sharing files via Web Share API.
  const canFileShare = !!(navigator.share && navigator.canShare);
  $('#wa-native-file-btn').classList.toggle('hidden', !canFileShare);

  $('#whatsapp-dialog').showModal();
  $('#wa-phone').focus();
};

$('#wa-native-file-btn').onclick = () => shareBillNative(true);

$('#wa-download-first-btn').onclick = async () => {
  if (!currentBill) return;
  const blob = await window.ArasuBill.generatePdfBlob(currentBill);
  window.ArasuBill.downloadBlob(blob, `ARASU-MALIGAI-${currentBill.bill_no}.pdf`);
  toast(dict[lang].pdfDownloaded);
};

$('#whatsapp-form').onsubmit = (e) => {
  e.preventDefault();
  if (!currentBill) return;
  const cc = $('#wa-country-code').value;
  const rawPhone = $('#wa-phone').value;
  const fullNumber = window.ArasuBill.normalizeWhatsAppPhone(cc, rawPhone);
  const errEl = $('#wa-error');

  if (!fullNumber) {
    errEl.textContent = cc === '91' ? dict[lang].invalidIndianPhone : dict[lang].invalidPhone;
    errEl.classList.remove('hidden');
    return;
  }
  errEl.classList.add('hidden');

  const url = window.ArasuBill.buildWhatsAppUrl(fullNumber, $('#wa-message-preview').value);
  const opened = window.open(url, '_blank', 'noopener,noreferrer');
  if (!opened) {
    location.href = url;
  }
};

document.querySelectorAll('[data-close]').forEach((b) => {
  b.onclick = () => $('#' + b.dataset.close).close();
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

let searchDebounce = null;
search.addEventListener('input', () => {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(render, 60);
});

$('#clear').onclick = () => {
  search.value = '';
  render();
  search.focus();
};

$('#print').onclick = () => {
  document.body.classList.remove('printing-bill');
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

const scrollTopBtn = $('#scroll-top-btn');
function syncScrollTopBtn() {
  if (!scrollTopBtn) return;
  scrollTopBtn.classList.toggle('hidden', window.scrollY < 200);
}
if (scrollTopBtn) {
  scrollTopBtn.onclick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => search.focus({ preventScroll: true }), 250);
  };
  window.addEventListener('scroll', syncScrollTopBtn, { passive: true });
  syncScrollTopBtn();
}

applyLanguage();
refreshCatalogue();
window.addEventListener('online', refreshCatalogue);
window.addEventListener('offline', setConnection);
setInterval(() => {
  if (navigator.onLine && !document.hidden) refreshCatalogue();
}, 60000);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/service-worker.js').catch(() => {});
