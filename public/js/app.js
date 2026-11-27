import {
  PRODUCT_CATEGORY_META,
  STORE_STATUS_META,
  apiFetch,
  copyText,
  escapeHtml,
  getAppVisual,
  showToast
} from './shared.js?v=4';

let storeData = null;
let activeProductCategory = 'all';
let productQuery = '';
let highlightedProductId = '';
let cartItems = [];

const els = {
  storeBannerImg: document.getElementById('storeBannerImg'),
  storeName: document.getElementById('storeName'),
  storeTagline: document.getElementById('storeTagline'),
  storeStatusPill: document.getElementById('storeStatusPill'),
  productsCountPill: document.getElementById('productsCountPill'),
  joinGroupTopBtn: document.getElementById('joinGroupTopBtn'),
  chatOwnerBtn: document.getElementById('chatOwnerBtn'),
  announcementBox: document.getElementById('announcementBox'),
  announcementText: document.getElementById('announcementText'),

  copyCatalogLinkBtn: document.getElementById('copyCatalogLinkBtn'),
  openCustomOrderModalBtn: document.getElementById('openCustomOrderModalBtn'),
  productSearchInput: document.getElementById('productSearchInput'),
  productCategoryTabs: document.getElementById('productCategoryTabs'),
  productsGrid: document.getElementById('productsGrid'),

  floatingCart: document.getElementById('floatingCart'),
  cartCountText: document.getElementById('cartCountText'),
  cartItemsPreview: document.getElementById('cartItemsPreview'),
  clearCartBtn: document.getElementById('clearCartBtn'),
  checkoutCartBtn: document.getElementById('checkoutCartBtn'),

  orderModal: document.getElementById('orderModal'),
  closeOrderModal: document.getElementById('closeOrderModal'),
  confirmForm: document.getElementById('confirmForm'),
  waProduct: document.getElementById('waProduct'),
  waSender: document.getElementById('waSender'),
  waNote: document.getElementById('waNote'),
  footerNote: document.getElementById('footerNote'),
  footerOwnerWa: document.getElementById('footerOwnerWa'),
  footerStoreTitle: document.getElementById('footerStoreTitle'),
  footerBioDesc: document.getElementById('footerBioDesc'),
  footerHoursText: document.getElementById('footerHoursText'),
  footerOwnerName: document.getElementById('footerOwnerName'),
  footerAvatarImg: document.getElementById('footerAvatarImg'),
  footerChatBtn: document.getElementById('footerChatBtn'),
  footerGroupBtn: document.getElementById('footerGroupBtn'),

  navBrandClick: document.getElementById('navBrandClick'),
  openDrawerBtn: document.getElementById('openDrawerBtn'),
  bioModal: document.getElementById('bioModal'),
  closeBioModal: document.getElementById('closeBioModal'),
  bioModalAvatar: document.getElementById('bioModalAvatar'),
  bioModalStoreName: document.getElementById('bioModalStoreName'),
  bioModalQuote: document.getElementById('bioModalQuote'),
  bioModalDesc: document.getElementById('bioModalDesc'),
  bioModalOwnerName: document.getElementById('bioModalOwnerName'),
  bioModalOwnerPhone: document.getElementById('bioModalOwnerPhone'),
  bioCopyPhoneBtn: document.getElementById('bioCopyPhoneBtn'),
  bioChatOwnerBtn: document.getElementById('bioChatOwnerBtn'),
  bioModalHours: document.getElementById('bioModalHours'),
  bioModalLocation: document.getElementById('bioModalLocation'),
  bioGroupBox: document.getElementById('bioGroupBox'),
  bioModalGroupName: document.getElementById('bioModalGroupName'),
  bioModalGroupBtn: document.getElementById('bioModalGroupBtn'),
  bioModalChannelBtn: document.getElementById('bioModalChannelBtn'),
  bioModalTestimoniBtn: document.getElementById('bioModalTestimoniBtn'),
  bioModalAntreanBtn: document.getElementById('bioModalAntreanBtn')
};

function getWhatsappDigits() {
  const raw = storeData?.settings?.whatsappNumber || storeData?.settings?.ownerPhone || '6285778605532';
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  }
  return digits || '6285778605532';
}

function formatDisplayPhone(phone) {
  const digits = String(phone || '085778605532').replace(/\D/g, '');
  const local = digits.startsWith('62') ? '0' + digits.slice(2) : digits;
  if (local.length >= 11) {
    return `${local.slice(0, 4)}-${local.slice(4, 8)}-${local.slice(8)}`;
  }
  return phone || '0857-7860-5532';
}

function buildShortcutUrl(pathSuffix) {
  return `${window.location.origin}${pathSuffix}`;
}

function spawnSummerBurst(x, y) {
  const symbols = ['☀️', '🌊', '🐚', '🩵', '✨', '🏖️'];
  for (let i = 0; i < 6; i++) {
    const el = document.createElement('span');
    el.className = 'burst-particle';
    el.textContent = symbols[i % symbols.length];
    const angle = (Math.PI * 2 * i) / 6 + (Math.random() * 0.4 - 0.2);
    const dist = 32 + Math.random() * 28;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
    el.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist - 18)}px`);
    el.style.setProperty('--rot', `${Math.round(Math.random() * 60 - 30)}deg`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 880);
  }
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('button, .btn, .tab-btn, .netflix-tier-btn');
  if (btn && e.clientX && e.clientY) {
    spawnSummerBurst(e.clientX, e.clientY);
  }
});

function addToCart(itemLabel) {
  cartItems.push(itemLabel);
  els.cartCountText.textContent = String(cartItems.length);
  els.cartItemsPreview.textContent = cartItems.join(' + ');
  els.floatingCart.hidden = false;
  els.waProduct.value = cartItems.join(', ');
  showToast(`"${itemLabel}" masuk keranjang! 🏖️`);
}

if (els.clearCartBtn) {
  els.clearCartBtn.addEventListener('click', () => {
    cartItems = [];
    els.floatingCart.hidden = true;
    els.waProduct.value = '';
  });
}

if (els.checkoutCartBtn) {
  els.checkoutCartBtn.addEventListener('click', () => {
    els.waProduct.value = cartItems.join(', ');
    els.orderModal.classList.add('is-open');
  });
}

if (els.openCustomOrderModalBtn) {
  els.openCustomOrderModalBtn.addEventListener('click', () => {
    els.orderModal.classList.add('is-open');
  });
}

if (els.closeOrderModal) {
  els.closeOrderModal.addEventListener('click', () => els.orderModal.classList.remove('is-open'));
}
if (els.orderModal) {
  els.orderModal.addEventListener('click', (e) => {
    if (e.target === els.orderModal) els.orderModal.classList.remove('is-open');
  });
}

// Direct Netflix spotlight buttons inside hero
document.querySelectorAll('[data-quick-netflix]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const name = btn.dataset.quickNetflix;
    const price = btn.dataset.price;
    const waDigits = getWhatsappDigits();
    const text = `Halo kak ${storeData?.settings?.storeName || 'Luzzy Store'}! ☀️🌊\nAku mau order paket Netflix:\n• Paket: *${name}*\n• Harga: *${price}*\nMasih ready kak?`;
    window.open(`https://wa.me/${waDigits}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  });
});

if (els.copyCatalogLinkBtn) {
  els.copyCatalogLinkBtn.addEventListener('click', () => {
    const suffix = activeProductCategory !== 'all' ? `/produk/${activeProductCategory}` : '/produk';
    copyText(buildShortcutUrl(suffix), `Link Katalog disalin: ${suffix} 🔗`);
  });
}

function resolveShortcutRoute(data) {
  const rawPath = decodeURIComponent(window.location.pathname).replace(/\/+$/, '') || '/';
  const parts = rawPath.split('/').filter(Boolean);
  const first = (parts[0] || '').toLowerCase();
  const second = (parts[1] || '').toLowerCase();

  if (first === 'produk' || first === 'katalog' || first === 'list') {
    if (second) {
      if (PRODUCT_CATEGORY_META[second] && second !== 'all') {
        activeProductCategory = second;
      } else {
        const matchedProd = (data.products || []).find(
          (p) =>
            p.id.toLowerCase() === second ||
            p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === second
        );
        if (matchedProd) {
          highlightedProductId = matchedProd.id;
          activeProductCategory = matchedProd.category;
          els.waProduct.value = `${matchedProd.name} (${matchedProd.priceText})`;
        } else {
          productQuery = second.replace(/-/g, ' ');
          els.productSearchInput.value = productQuery;
        }
      }
    }
    return 'catalog';
  }

  if (first === 'order') {
    els.orderModal.classList.add('is-open');
    return 'order';
  }

  return 'default';
}

function renderHeader(data) {
  const { settings, products = [] } = data;
  document.title = `${settings.storeName} — Summer Digital App Store`;
  els.storeName.textContent = settings.storeName;
  els.storeTagline.textContent = settings.tagline || '';

  const avatarSrc = settings.bannerImage || '/assets/luzzy-profile.jpg';
  if (els.storeBannerImg) els.storeBannerImg.src = avatarSrc;
  if (els.footerAvatarImg) els.footerAvatarImg.src = avatarSrc;
  if (els.bioModalAvatar) els.bioModalAvatar.src = avatarSrc;

  const storeMeta = STORE_STATUS_META[settings.operationalStatus] || STORE_STATUS_META.open;
  els.storeStatusPill.className = `pill ${storeMeta.className}`;
  els.storeStatusPill.innerHTML = `<span class="status-dot"></span><span>${escapeHtml(storeMeta.label)}</span>`;

  els.productsCountPill.textContent = `${products.length} Aplikasi Ready`;

  const waDigits = getWhatsappDigits();
  const chatUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    `Halo kak ${settings.storeName}! Aku mau order aplikasi premium nih ☀️🌊`
  )}`;
  if (els.chatOwnerBtn) els.chatOwnerBtn.href = chatUrl;
  if (els.footerChatBtn) els.footerChatBtn.href = chatUrl;

  if (els.joinGroupTopBtn) {
    if (settings.waGroupUrl) {
      els.joinGroupTopBtn.hidden = false;
      els.joinGroupTopBtn.href = settings.waGroupUrl;
    } else {
      els.joinGroupTopBtn.hidden = true;
    }
  }
  if (els.footerGroupBtn) {
    if (settings.waGroupUrl) {
      els.footerGroupBtn.hidden = false;
      els.footerGroupBtn.href = settings.waGroupUrl;
    } else {
      els.footerGroupBtn.hidden = true;
    }
  }

  if (settings.showAnnouncement && settings.announcement) {
    els.announcementBox.hidden = false;
    els.announcementText.textContent = settings.announcement;
  } else {
    els.announcementBox.hidden = true;
  }

  const ownerRaw = settings.ownerPhone || '085778605532';
  if (els.footerStoreTitle) els.footerStoreTitle.textContent = settings.storeName || 'Luzzy Store';
  if (els.footerBioDesc && settings.bioDescription) {
    els.footerBioDesc.textContent = settings.bioDescription;
  }
  if (els.footerHoursText && settings.bioHours) {
    els.footerHoursText.textContent = `🕒 ${settings.bioHours}`;
  }
  if (els.footerOwnerName) els.footerOwnerName.textContent = settings.bioOwnerName || 'Luzzy';
  if (els.footerOwnerWa) els.footerOwnerWa.textContent = formatDisplayPhone(ownerRaw);

  const cleanFooter = (settings.footerNote || `© 2026 Luzzy Store • Summer Digital App Catalog ☀️🌊`)
    .replace(/\s*•?\s*WA Owner:\s*[0-9-]+\s*/i, ' ')
    .trim();
  els.footerNote.textContent = cleanFooter;

  renderBioModal(settings);
}

function renderBioModal(settings) {
  if (!els.bioModal) return;
  els.bioModalStoreName.textContent = settings.storeName || 'Luzzy Store';

  if (settings.bioQuote) {
    els.bioModalQuote.hidden = false;
    els.bioModalQuote.textContent = settings.bioQuote;
  } else {
    els.bioModalQuote.hidden = true;
  }

  els.bioModalDesc.textContent =
    settings.bioDescription || 'Pusat aplikasi premium bergaransi & terpercaya.';

  els.bioModalOwnerName.textContent = settings.bioOwnerName || 'Luzzy';
  const ownerRaw = settings.ownerPhone || '085778605532';
  els.bioModalOwnerPhone.textContent = formatDisplayPhone(ownerRaw);

  const waDigits = getWhatsappDigits();
  els.bioChatOwnerBtn.href = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    `Halo kak ${settings.storeName}! Aku mau tanya/order aplikasi premium nih ☀️`
  )}`;

  els.bioModalHours.textContent = settings.bioHours || 'Setiap Hari • 08.00 - 23.00 WIB';
  els.bioModalLocation.textContent =
    settings.bioLocation || 'Indonesia • Trusted Digital App Store';

  const hasGroup = Boolean(settings.waGroupUrl);
  const hasChannel = Boolean(settings.waChannelUrl);
  const hasTestimoni = Boolean(settings.testimoniUrl);
  const hasAntrean = Boolean(settings.antreanUrl);

  els.bioGroupBox.hidden = !hasGroup && !hasChannel && !hasTestimoni && !hasAntrean;
  els.bioModalGroupName.textContent = settings.waGroupName || 'LINK KOMUNITAS & INFO';

  els.bioModalGroupBtn.hidden = !hasGroup;
  if (hasGroup) els.bioModalGroupBtn.href = settings.waGroupUrl;

  els.bioModalChannelBtn.hidden = !hasChannel;
  if (hasChannel) els.bioModalChannelBtn.href = settings.waChannelUrl;

  els.bioModalTestimoniBtn.hidden = !hasTestimoni;
  if (hasTestimoni) els.bioModalTestimoniBtn.href = settings.testimoniUrl;

  els.bioModalAntreanBtn.hidden = !hasAntrean;
  if (hasAntrean) els.bioModalAntreanBtn.href = settings.antreanUrl;
}

function openBioModal() {
  if (!els.bioModal) return;
  els.bioModal.classList.add('is-open');
}

if (els.openDrawerBtn) {
  els.openDrawerBtn.addEventListener('click', openBioModal);
}
if (els.navBrandClick) {
  els.navBrandClick.addEventListener('click', openBioModal);
}

document.querySelectorAll('[data-footer-cat]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeProductCategory = btn.dataset.footerCat;
    if (storeData) {
      renderProductTabs(storeData.products || []);
      renderProductsGrid(storeData.products || []);
      document.getElementById('productCategoryTabs')?.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
if (els.closeBioModal) {
  els.closeBioModal.addEventListener('click', () => els.bioModal.classList.remove('is-open'));
}
if (els.bioModal) {
  els.bioModal.addEventListener('click', (e) => {
    if (e.target === els.bioModal) els.bioModal.classList.remove('is-open');
  });
}
if (els.bioCopyPhoneBtn) {
  els.bioCopyPhoneBtn.addEventListener('click', () => {
    const ownerRaw = storeData?.settings?.ownerPhone || '085778605532';
    copyText(ownerRaw, 'Nomor WA Owner disalin! 🌊');
  });
}

function renderProductTabs(products) {
  const counts = { all: products.length };
  for (const key of Object.keys(PRODUCT_CATEGORY_META)) {
    if (key !== 'all') {
      counts[key] = products.filter((p) => p.category === key).length;
    }
  }

  const keys = Object.keys(PRODUCT_CATEGORY_META).filter((k) => k === 'all' || counts[k] > 0);
  if (!keys.includes(activeProductCategory)) activeProductCategory = 'all';

  els.productCategoryTabs.innerHTML = keys
    .map((key) => {
      const meta = PRODUCT_CATEGORY_META[key];
      const activeClass = activeProductCategory === key ? 'is-active' : '';
      return `<button type="button" class="tab-btn ${activeClass}" data-pcat="${key}">
        ${meta.icon} ${escapeHtml(meta.label)} (${counts[key]})
      </button>`;
    })
    .join('');

  els.productCategoryTabs.querySelectorAll('[data-pcat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeProductCategory = btn.dataset.pcat;
      if (window.history?.replaceState) {
        const url = activeProductCategory === 'all' ? '/' : `/produk/${activeProductCategory}`;
        window.history.replaceState(null, '', url);
      }
      renderProductTabs(products);
      renderProductsGrid(products);
    });
  });
}

function renderAppCard(p) {
  const isHighlighted = highlightedProductId === p.id;
  const visual = getAppVisual(p.name, p.category);
  const tileContent = p.logoImage
    ? `<img src="${escapeHtml(p.logoImage)}" alt="${escapeHtml(p.name)}">`
    : `<span>${escapeHtml(visual.code)}</span>`;

  return `
    <article id="product-card-${escapeHtml(p.id)}" class="app-card ${isHighlighted ? 'is-highlighted' : ''}">
      <div>
        <div class="app-card__top">
          <div class="app-tile-icon" style="background:${visual.bg}">${tileContent}</div>
          <div class="app-card__meta">
            <div class="app-card__badge-row">
              ${p.badge ? `<span class="prod-badge">${escapeHtml(p.badge)}</span>` : '<span></span>'}
              <button type="button" class="btn btn--outline btn--sm" style="padding:2px 7px;font-size:0.7rem;" data-share-prod="${escapeHtml(p.id)}" title="Salin link produk">🔗</button>
            </div>
            <h3 class="app-card__name">${escapeHtml(p.name)}</h3>
          </div>
        </div>
        ${p.desc ? `<p class="app-card__desc">${escapeHtml(p.desc)}</p>` : ''}
      </div>

      <div class="app-card__bottom">
        <div class="app-price-tag">
          <span class="app-price-label">Harga</span>
          <span class="app-price-val">${escapeHtml(p.priceText || 'Tanya Admin')}</span>
        </div>
        <div class="app-card__actions">
          <button type="button" class="btn btn--soft btn--sm" data-pick-prod="${escapeHtml(p.name)} (${escapeHtml(p.priceText)})" title="Tambah ke keranjang">＋</button>
          <button type="button" class="btn btn--primary btn--sm" data-order-wa="${escapeHtml(p.name)}" data-price="${escapeHtml(p.priceText || '')}">Beli 💬</button>
        </div>
      </div>
    </article>
  `;
}

function renderProductsGrid(products) {
  const q = productQuery.trim().toLowerCase();
  const filtered = products.filter((p) => {
    const matchCat = activeProductCategory === 'all' || p.category === activeProductCategory;
    if (!matchCat) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      (p.priceText || '').toLowerCase().includes(q) ||
      (p.desc || '').toLowerCase().includes(q) ||
      (p.badge || '').toLowerCase().includes(q)
    );
  });

  if (filtered.length === 0) {
    els.productsGrid.innerHTML = `<div class="empty-state">Aplikasi tidak ditemukan. Coba kata kunci lain atau chat WA Owner ya kak ☀️</div>`;
    return;
  }

  const catKeys = ['streaming', 'editing', 'music', 'ai', 'other'];
  const groups = catKeys
    .map((key) => ({
      key,
      meta: PRODUCT_CATEGORY_META[key],
      items: filtered.filter((p) => p.category === key)
    }))
    .filter((g) => g.items.length > 0);

  els.productsGrid.innerHTML = groups
    .map(
      (g) => `
      <div class="cat-section cat-section--${escapeHtml(g.key)}">
        <div class="cat-section__head">
          <h3 class="cat-section__title">
            <span class="cat-title-icon">${g.meta.icon}</span>
            <span>${escapeHtml(g.meta.label)}</span>
          </h3>
          <span class="pill pill--cat-${escapeHtml(g.key)}">${g.items.length} aplikasi ☀️</span>
        </div>
        <div class="app-cards-grid">
          ${g.items.map(renderAppCard).join('')}
        </div>
      </div>
    `
    )
    .join('');

  els.productsGrid.querySelectorAll('[data-share-prod]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.shareProd;
      copyText(buildShortcutUrl(`/produk/${id}`), 'Link shortcut aplikasi disalin! 🔗');
    });
  });

  els.productsGrid.querySelectorAll('[data-pick-prod]').forEach((btn) => {
    btn.addEventListener('click', () => {
      addToCart(btn.dataset.pickProd);
    });
  });

  els.productsGrid.querySelectorAll('[data-order-wa]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prodName = btn.dataset.orderWa;
      const price = btn.dataset.price;
      const waDigits = getWhatsappDigits();
      const text = `Halo kak ${storeData?.settings?.storeName || 'Luzzy Store'}! ☀️🌊\nAku mau order aplikasi:\n• Produk: *${prodName}*${price ? `\n• Harga: *${price}*` : ''}\nMasih ready kak?`;
      window.open(`https://wa.me/${waDigits}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    });
  });
}

els.productSearchInput.addEventListener('input', () => {
  productQuery = els.productSearchInput.value;
  if (storeData) renderProductsGrid(storeData.products || []);
});

els.confirmForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!storeData) return;
  const waDigits = getWhatsappDigits();

  const product = els.waProduct.value.trim();
  const sender = els.waSender.value.trim();
  const note = els.waNote.value.trim();

  const lines = [
    `Halo kak ${storeData.settings.storeName}! ☀️🌊`,
    `Aku mau order aplikasi premium ya:`,
    `• Pesanan: *${product}*`,
    `• Nama Pemesan: ${sender}`
  ];
  if (note) lines.push(`• Catatan: ${note}`);
  lines.push(`Terima kasih kak 🩵`);

  const url = `https://wa.me/${waDigits}?text=${encodeURIComponent(lines.join('\n'))}`;
  window.open(url, '_blank', 'noopener,noreferrer');
});

async function init() {
  try {
    storeData = await apiFetch('/api/store');
    renderHeader(storeData);
    resolveShortcutRoute(storeData);
    renderProductTabs(storeData.products || []);
    renderProductsGrid(storeData.products || []);

    if (highlightedProductId) {
      document.getElementById(`product-card-${highlightedProductId}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }
  } catch (err) {
    els.productsGrid.innerHTML = `<div class="empty-state">Gagal memuat katalog produk: ${escapeHtml(err.message)}</div>`;
  }
}

init();
