import {
  PRODUCT_CATEGORY_META,
  apiFetch,
  copyText,
  escapeHtml,
  formatTimeId,
  getAppVisual,
  showToast
} from './shared.js?v=5';

let adminData = null;
let adminProdQuery = '';
let adminActiveCat = 'all';
let activeTab = 'catalog';

const TAB_TITLES = {
  catalog: '📦 Katalog Aplikasi & Harga',
  store: '🏪 Profil & Pengumuman Toko',
  community: '👥 Komunitas & Info Drawer',
  shortcuts: '🔗 Shortcut Link Cepat',
  security: '🔑 Keamanan Password Admin'
};

const els = {
  loginView: document.getElementById('loginView'),
  dashboardView: document.getElementById('dashboardView'),
  loginForm: document.getElementById('loginForm'),
  loginPassword: document.getElementById('loginPassword'),
  logoutBtn: document.getElementById('logoutBtn'),
  defaultPassBanner: document.getElementById('defaultPassBanner'),
  bannerChangePassBtn: document.getElementById('bannerChangePassBtn'),
  workspaceTitle: document.getElementById('workspaceTitle'),
  adminUpdatedText: document.getElementById('adminUpdatedText'),

  kpiTotalCount: document.getElementById('kpiTotalCount'),
  kpiReadyCount: document.getElementById('kpiReadyCount'),
  kpiHiddenCount: document.getElementById('kpiHiddenCount'),
  quickStoreStatus: document.getElementById('quickStoreStatus'),

  tabPanelCatalog: document.getElementById('tabPanelCatalog'),
  tabPanelStore: document.getElementById('tabPanelStore'),
  tabPanelCommunity: document.getElementById('tabPanelCommunity'),
  tabPanelShortcuts: document.getElementById('tabPanelShortcuts'),
  tabPanelSecurity: document.getElementById('tabPanelSecurity'),

  adminCategoryPills: document.getElementById('adminCategoryPills'),
  adminProductSearch: document.getElementById('adminProductSearch'),
  addProductBtn: document.getElementById('addProductBtn'),
  adminProductsList: document.getElementById('adminProductsList'),

  settingsStoreForm: document.getElementById('settingsStoreForm'),
  adminSidebarAvatar: document.getElementById('adminSidebarAvatar'),
  setBannerPreview: document.getElementById('setBannerPreview'),
  setBannerFile: document.getElementById('setBannerFile'),
  setBannerImage: document.getElementById('setBannerImage'),
  setStoreName: document.getElementById('setStoreName'),
  setOpStatus: document.getElementById('setOpStatus'),
  setTagline: document.getElementById('setTagline'),
  setOwnerPhone: document.getElementById('setOwnerPhone'),
  setWhatsapp: document.getElementById('setWhatsapp'),
  setAnnouncement: document.getElementById('setAnnouncement'),
  setFooter: document.getElementById('setFooter'),
  setShowAnnouncement: document.getElementById('setShowAnnouncement'),

  settingsCommunityForm: document.getElementById('settingsCommunityForm'),
  setBioOwnerName: document.getElementById('setBioOwnerName'),
  setBioQuote: document.getElementById('setBioQuote'),
  setBioDesc: document.getElementById('setBioDesc'),
  setBioHours: document.getElementById('setBioHours'),
  setBioLocation: document.getElementById('setBioLocation'),
  setWaGroupName: document.getElementById('setWaGroupName'),
  setWaGroupUrl: document.getElementById('setWaGroupUrl'),
  setWaChannelUrl: document.getElementById('setWaChannelUrl'),
  setTestimoniUrl: document.getElementById('setTestimoniUrl'),
  setAntreanUrl: document.getElementById('setAntreanUrl'),

  productModal: document.getElementById('productModal'),
  productModalTitle: document.getElementById('productModalTitle'),
  closeProductModal: document.getElementById('closeProductModal'),
  productForm: document.getElementById('productForm'),
  pId: document.getElementById('pId'),
  pName: document.getElementById('pName'),
  pCategory: document.getElementById('pCategory'),
  pBadge: document.getElementById('pBadge'),
  pPriceText: document.getElementById('pPriceText'),
  pLogoPreview: document.getElementById('pLogoPreview'),
  pLogoFile: document.getElementById('pLogoFile'),
  pLogoImageUrl: document.getElementById('pLogoImageUrl'),
  pClearLogoBtn: document.getElementById('pClearLogoBtn'),
  pDesc: document.getElementById('pDesc'),
  pAvailable: document.getElementById('pAvailable'),

  passwordForm: document.getElementById('passwordForm'),
  oldPassword: document.getElementById('oldPassword'),
  newPassword: document.getElementById('newPassword')
};

function showAuthView(authenticated) {
  els.loginView.hidden = authenticated;
  els.dashboardView.hidden = !authenticated;
}

function switchAdminTab(tabKey) {
  activeTab = tabKey;
  document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.adminTab === activeTab);
  });
  els.workspaceTitle.textContent = TAB_TITLES[activeTab] || TAB_TITLES.catalog;
  els.tabPanelCatalog.hidden = activeTab !== 'catalog';
  els.tabPanelStore.hidden = activeTab !== 'store';
  els.tabPanelCommunity.hidden = activeTab !== 'community';
  els.tabPanelShortcuts.hidden = activeTab !== 'shortcuts';
  els.tabPanelSecurity.hidden = activeTab !== 'security';
}

document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
  btn.addEventListener('click', () => switchAdminTab(btn.dataset.adminTab));
});

if (els.bannerChangePassBtn) {
  els.bannerChangePassBtn.addEventListener('click', () => switchAdminTab('security'));
}

function renderDashboard(data) {
  adminData = data;
  els.defaultPassBanner.hidden = !data.usingDefaultPassword;
  els.adminUpdatedText.textContent = `Terakhir diperbarui: ${formatTimeId(data.updatedAt)}`;

  const products = data.products || [];
  const readyCount = products.filter((p) => p.available !== false).length;
  const hiddenCount = products.length - readyCount;

  els.kpiTotalCount.textContent = String(products.length);
  els.kpiReadyCount.textContent = String(readyCount);
  els.kpiHiddenCount.textContent = String(hiddenCount);

  const s = data.settings;
  const avatarSrc = s.bannerImage || '/assets/luzzy-profile.jpg';
  if (els.adminSidebarAvatar) els.adminSidebarAvatar.src = avatarSrc;
  if (els.setBannerPreview) els.setBannerPreview.src = avatarSrc;
  if (els.setBannerImage) els.setBannerImage.value = avatarSrc;
  els.quickStoreStatus.value = s.operationalStatus || 'open';
  els.setStoreName.value = s.storeName || '';
  els.setOpStatus.value = s.operationalStatus || 'open';
  els.setTagline.value = s.tagline || '';
  els.setOwnerPhone.value = s.ownerPhone || '085778605532';
  els.setWhatsapp.value = s.whatsappNumber || '6285778605532';
  els.setAnnouncement.value = s.announcement || '';
  els.setFooter.value = s.footerNote || '';
  els.setShowAnnouncement.checked = Boolean(s.showAnnouncement);

  els.setBioOwnerName.value = s.bioOwnerName || 'Luzzy';
  els.setBioQuote.value = s.bioQuote || '';
  els.setBioDesc.value = s.bioDescription || '';
  els.setBioHours.value = s.bioHours || '';
  els.setBioLocation.value = s.bioLocation || '';
  els.setWaGroupName.value = s.waGroupName || '';
  els.setWaGroupUrl.value = s.waGroupUrl || '';
  els.setWaChannelUrl.value = s.waChannelUrl || '';
  els.setTestimoniUrl.value = s.testimoniUrl || '';
  els.setAntreanUrl.value = s.antreanUrl || '';

  renderCategoryPills(products);
  renderProductsList(products);
}

els.quickStoreStatus.addEventListener('change', async () => {
  try {
    const updated = await apiFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({ operationalStatus: els.quickStoreStatus.value })
    });
    renderDashboard(updated);
    showToast('Status operasional toko diperbarui! ☀️');
  } catch (err) {
    showToast(err.message, true);
  }
});

function renderCategoryPills(products) {
  const counts = { all: products.length };
  for (const key of Object.keys(PRODUCT_CATEGORY_META)) {
    if (key !== 'all') {
      counts[key] = products.filter((p) => p.category === key).length;
    }
  }
  const keys = Object.keys(PRODUCT_CATEGORY_META).filter((k) => k === 'all' || counts[k] > 0);
  if (!keys.includes(adminActiveCat)) adminActiveCat = 'all';

  els.adminCategoryPills.innerHTML = keys
    .map((key) => {
      const meta = PRODUCT_CATEGORY_META[key];
      const activeClass = adminActiveCat === key ? 'is-active' : '';
      return `<button type="button" class="tab-btn ${activeClass}" data-acat="${key}">
        ${meta.icon} ${escapeHtml(meta.label)} (${counts[key]})
      </button>`;
    })
    .join('');

  els.adminCategoryPills.querySelectorAll('[data-acat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminActiveCat = btn.dataset.acat;
      renderCategoryPills(products);
      renderProductsList(products);
    });
  });
}

function renderProductsList(products) {
  const q = adminProdQuery.trim().toLowerCase();
  const filtered = products.filter((p) => {
    const matchCat = adminActiveCat === 'all' || p.category === adminActiveCat;
    if (!matchCat) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      (p.priceText || '').toLowerCase().includes(q) ||
      (p.desc || '').toLowerCase().includes(q) ||
      (p.badge || '').toLowerCase().includes(q)
    );
  });

  if (!filtered.length) {
    els.adminProductsList.innerHTML = `<div class="empty-state">Tidak ada aplikasi yang cocok dengan filter ini ☀️</div>`;
    return;
  }

  els.adminProductsList.innerHTML = filtered
    .map((p) => {
      const catMeta = PRODUCT_CATEGORY_META[p.category] || PRODUCT_CATEGORY_META.streaming;
      const visual = getAppVisual(p.name, p.category);
      const isReady = p.available !== false;
      const tileHtml = p.logoImage
        ? `<img src="${escapeHtml(p.logoImage)}" alt="${escapeHtml(p.name)}">`
        : `<span>${escapeHtml(visual.code)}</span>`;

      return `
        <div class="inv-row ${isReady ? '' : 'inv-row--off'}">
          <div class="inv-row__main">
            <div class="app-tile-icon" style="width:42px;height:42px;border-radius:12px;font-size:0.9rem;background:${visual.bg}">${tileHtml}</div>
            <div class="inv-row__text">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong style="font-size:0.94rem;color:var(--ocean-dark);">${escapeHtml(p.name)}</strong>
                <span class="prod-badge">${escapeHtml(catMeta.icon)} ${escapeHtml(catMeta.label)}</span>
                ${p.badge ? `<span class="prod-badge" style="background:#fef9c3;color:#854d0e;">${escapeHtml(p.badge)}</span>` : ''}
              </div>
              <div style="font-size:0.77rem;color:var(--ocean-muted);font-weight:600;">${escapeHtml(p.desc || '-')}</div>
            </div>
          </div>

          <div class="inv-row__controls">
            <span class="inv-price-pill">${escapeHtml(p.priceText || 'Tanya Admin')}</span>
            <button
              type="button"
              class="btn ${isReady ? 'status--available' : 'status--limit_full'} btn--sm"
              data-toggle-avail="${escapeHtml(p.id)}"
              title="Klik untuk ubah status Ready / Habis"
            >
              ${isReady ? '● Ready' : '○ Habis'}
            </button>
            <button type="button" class="btn btn--outline btn--sm" data-copy-link="/produk/${escapeHtml(p.id)}" title="Salin link shortcut">🔗</button>
            <button type="button" class="btn btn--soft btn--sm" data-edit-prod="${escapeHtml(p.id)}">✏️ Edit</button>
            <button type="button" class="btn btn--danger btn--sm" data-del-prod="${escapeHtml(p.id)}">🗑️</button>
          </div>
        </div>
      `;
    })
    .join('');

  els.adminProductsList.querySelectorAll('[data-toggle-avail]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const prod = adminData.products.find((item) => item.id === btn.dataset.toggleAvail);
      if (!prod) return;
      try {
        const res = await apiFetch(`/api/admin/products/${encodeURIComponent(prod.id)}`, {
          method: 'PUT',
          body: JSON.stringify({ available: prod.available === false })
        });
        renderDashboard(res.store);
        showToast(`Status "${prod.name}" diubah! 🌊`);
      } catch (err) {
        showToast(err.message, true);
      }
    });
  });

  els.adminProductsList.querySelectorAll('[data-copy-link]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const url = `${window.location.origin}${btn.dataset.copyLink}`;
      copyText(url, `Link aplikasi disalin: ${btn.dataset.copyLink} 🔗`);
    });
  });

  els.adminProductsList.querySelectorAll('[data-edit-prod]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prod = adminData.products.find((item) => item.id === btn.dataset.editProd);
      if (prod) openProductModal(prod);
    });
  });

  els.adminProductsList.querySelectorAll('[data-del-prod]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const prod = adminData.products.find((item) => item.id === btn.dataset.delProd);
      if (!prod) return;
      if (!window.confirm(`Hapus aplikasi "${prod.name}"?`)) return;
      try {
        const updated = await apiFetch(`/api/admin/products/${encodeURIComponent(prod.id)}`, {
          method: 'DELETE'
        });
        renderDashboard(updated);
        showToast('Aplikasi dihapus.');
      } catch (err) {
        showToast(err.message, true);
      }
    });
  });
}

els.adminProductSearch.addEventListener('input', () => {
  adminProdQuery = els.adminProductSearch.value;
  if (adminData) renderProductsList(adminData.products || []);
});

function openProductModal(prod = null) {
  els.productModalTitle.textContent = prod ? `Edit ${prod.name}` : 'Tambah Aplikasi / Produk Baru';
  els.pId.value = prod?.id || '';
  els.pName.value = prod?.name || '';
  els.pCategory.value = prod?.category || 'streaming';
  els.pBadge.value = prod?.badge || 'Ready';
  els.pPriceText.value = prod?.priceText || 'Rp ';
  const logoUrl = prod?.logoImage || '';
  els.pLogoImageUrl.value = logoUrl;
  els.pLogoFile.value = '';
  if (logoUrl) {
    els.pLogoPreview.src = logoUrl;
    els.pLogoPreview.hidden = false;
  } else {
    els.pLogoPreview.hidden = true;
  }
  els.pDesc.value = prod?.desc || '';
  els.pAvailable.checked = prod ? prod.available !== false : true;
  els.productModal.classList.add('is-open');
  setTimeout(() => els.pName.focus(), 50);
}

els.pLogoImageUrl.addEventListener('input', () => {
  const val = els.pLogoImageUrl.value.trim();
  if (val) {
    els.pLogoPreview.src = val;
    els.pLogoPreview.hidden = false;
  } else {
    els.pLogoPreview.hidden = true;
  }
});

els.pClearLogoBtn.addEventListener('click', () => {
  els.pLogoImageUrl.value = '';
  els.pLogoFile.value = '';
  els.pLogoPreview.hidden = true;
});

els.pLogoFile.addEventListener('change', () => {
  const file = els.pLogoFile.files?.[0];
  if (!file) return;
  if (file.size > 3 * 1024 * 1024) {
    showToast('Ukuran gambar maksimal 3 MB ya kak.', true);
    els.pLogoFile.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const result = await apiFetch('/api/admin/upload-qris', {
        method: 'POST',
        body: JSON.stringify({ dataUrl: reader.result })
      });
      els.pLogoImageUrl.value = result.url;
      els.pLogoPreview.src = result.url;
      els.pLogoPreview.hidden = false;
      showToast('Logo aplikasi berhasil diupload! ☀️');
    } catch (err) {
      showToast(err.message, true);
    }
  };
  reader.readAsDataURL(file);
});

els.addProductBtn.addEventListener('click', () => openProductModal(null));
els.closeProductModal.addEventListener('click', () => els.productModal.classList.remove('is-open'));
els.productModal.addEventListener('click', (e) => {
  if (e.target === els.productModal) els.productModal.classList.remove('is-open');
});

els.productForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = els.pId.value.trim();
  const payload = {
    name: els.pName.value.trim(),
    category: els.pCategory.value,
    badge: els.pBadge.value.trim(),
    priceText: els.pPriceText.value.trim(),
    logoImage: els.pLogoImageUrl.value.trim(),
    desc: els.pDesc.value.trim(),
    available: els.pAvailable.checked
  };

  try {
    const res = id
      ? await apiFetch(`/api/admin/products/${encodeURIComponent(id)}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        })
      : await apiFetch('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
    renderDashboard(res.store);
    els.productModal.classList.remove('is-open');
    showToast(id ? 'Aplikasi berhasil diperbarui! 🌊' : 'Aplikasi baru ditambahkan! ☀️');
  } catch (err) {
    showToast(err.message, true);
  }
});

els.settingsStoreForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const updated = await apiFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({
        storeName: els.setStoreName.value.trim(),
        operationalStatus: els.setOpStatus.value,
        bannerImage: els.setBannerImage.value.trim() || '/assets/luzzy-profile.jpg',
        tagline: els.setTagline.value.trim(),
        ownerPhone: els.setOwnerPhone.value.trim(),
        whatsappNumber: els.setWhatsapp.value.trim(),
        announcement: els.setAnnouncement.value.trim(),
        footerNote: els.setFooter.value.trim(),
        showAnnouncement: els.setShowAnnouncement.checked
      })
    });
    renderDashboard(updated);
    showToast('Profil & foto toko disimpan! ☀️');
  } catch (err) {
    showToast(err.message, true);
  }
});

if (els.setBannerImage) {
  els.setBannerImage.addEventListener('input', () => {
    const val = els.setBannerImage.value.trim();
    if (val && els.setBannerPreview) els.setBannerPreview.src = val;
  });
}

if (els.setBannerFile) {
  els.setBannerFile.addEventListener('change', () => {
    const file = els.setBannerFile.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      showToast('Ukuran gambar maksimal 3 MB ya kak.', true);
      els.setBannerFile.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const result = await apiFetch('/api/admin/upload-qris', {
          method: 'POST',
          body: JSON.stringify({ dataUrl: reader.result })
        });
        els.setBannerImage.value = result.url;
        els.setBannerPreview.src = result.url;
        // Auto-save bannerImage to store settings immediately on upload
        const updated = await apiFetch('/api/admin/settings', {
          method: 'PUT',
          body: JSON.stringify({ bannerImage: result.url })
        });
        renderDashboard(updated);
        showToast('Foto profil toko berhasil diupload & disimpan! 🌊');
      } catch (err) {
        showToast(err.message, true);
      }
    };
    reader.readAsDataURL(file);
  });
}

els.settingsCommunityForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const updated = await apiFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({
        bioOwnerName: els.setBioOwnerName.value.trim(),
        bioQuote: els.setBioQuote.value.trim(),
        bioDescription: els.setBioDesc.value.trim(),
        bioHours: els.setBioHours.value.trim(),
        bioLocation: els.setBioLocation.value.trim(),
        waGroupName: els.setWaGroupName.value.trim(),
        waGroupUrl: els.setWaGroupUrl.value.trim(),
        waChannelUrl: els.setWaChannelUrl.value.trim(),
        testimoniUrl: els.setTestimoniUrl.value.trim(),
        antreanUrl: els.setAntreanUrl.value.trim()
      })
    });
    renderDashboard(updated);
    showToast('Info komunitas & drawer disimpan! 🌊');
  } catch (err) {
    showToast(err.message, true);
  }
});

els.passwordForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await apiFetch('/api/auth/password', {
      method: 'POST',
      body: JSON.stringify({
        currentPassword: els.oldPassword.value,
        newPassword: els.newPassword.value
      })
    });
    els.oldPassword.value = '';
    els.newPassword.value = '';
    await loadDashboard();
    showToast('Password admin berhasil diganti! 🔑');
  } catch (err) {
    showToast(err.message, true);
  }
});

els.loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password: els.loginPassword.value })
    });
    els.loginPassword.value = '';
    await loadDashboard();
    showToast('Selamat datang di Luzzy Console! ☀️');
  } catch (err) {
    showToast(err.message, true);
  }
});

els.logoutBtn.addEventListener('click', async () => {
  await apiFetch('/api/auth/logout', { method: 'POST' });
  showAuthView(false);
  showToast('Berhasil keluar.');
});

async function loadDashboard() {
  const data = await apiFetch('/api/admin/store');
  showAuthView(true);
  renderDashboard(data);
}

async function init() {
  try {
    const auth = await apiFetch('/api/auth/me');
    if (auth.authenticated) {
      await loadDashboard();
    } else {
      showAuthView(false);
    }
  } catch {
    showAuthView(false);
  }
}

document.querySelectorAll('[data-copy-shortcut]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const suffix = btn.dataset.copyShortcut;
    copyText(`${window.location.origin}${suffix}`, `Shortcut disalin: ${suffix} 🔗`);
  });
});

init();
