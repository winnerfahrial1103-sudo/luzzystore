import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { DEFAULT_ADMIN_PASSWORD, getKvConfig, getPaths, hashPassword } from './config.js';

const KV_STORE_KEY = 'luzzy_store_data_v1';

async function kvGetStore(kv) {
  const res = await fetch(kv.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(['GET', KV_STORE_KEY])
  });
  if (!res.ok) throw new Error(`KV GET failed (${res.status})`);
  const data = await res.json();
  if (!data?.result) return null;
  return typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
}

async function kvSetStore(kv, store) {
  const res = await fetch(kv.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(['SET', KV_STORE_KEY, JSON.stringify(store)])
  });
  if (!res.ok) throw new Error(`KV SET failed (${res.status})`);
}

export const VALID_CATEGORIES = new Set(['ewallet', 'qris', 'bank']);
export const VALID_STATUSES = new Set(['available', 'near_limit', 'limit_full', 'maintenance']);
export const VALID_STORE_STATUSES = new Set(['open', 'busy', 'closed']);
export const VALID_PRODUCT_CATEGORIES = new Set([
  'streaming',
  'editing',
  'music',
  'ai',
  'other'
]);

export function createDefaultProducts() {
  const items = [
    // Streaming Film, Series & Anime
    { name: 'Netflix 1P 1U', category: 'streaming', badge: 'Best Seller', priceText: 'Rp 34.000', desc: '1 Profile 1 User • Anti limit screen & full garansi.' },
    { name: 'Netflix 1P 2U', category: 'streaming', badge: 'Hemat', priceText: 'Rp 22.000', desc: '1 Profile 2 User • Sharing aman kualitas 4K UHD.' },
    { name: 'Netflix Semi Private', category: 'streaming', badge: 'Populer', priceText: 'Rp 35.000', desc: 'Semi Private • Bebas atur PIN profile & nyaman nonton.' },
    { name: 'Netflix Private', category: 'streaming', badge: '1 Akun Full', priceText: 'Rp 165.000', desc: 'Private 1 Akun penuh (5 Profile) bebas kelola sendiri.' },
    { name: 'Bstation Premium', category: 'streaming', badge: 'Anime HD', priceText: 'Rp 5.000', desc: 'Streaming anime bebas iklan kualitas Full HD/4K.' },
    { name: 'iQIYI VIP', category: 'streaming', badge: 'Drama & Anime', priceText: 'Rp 7.000', desc: 'Akses VIP drama China, Korea & anime populer.' },
    { name: 'WeTV VIP', category: 'streaming', badge: 'Favorit', priceText: 'Rp 6.000', desc: 'Nonton series original & drama Asia WeTV VIP.' },
    { name: 'Disney+ Hotstar', category: 'streaming', badge: 'Full Movie', priceText: 'Rp 22.000', desc: 'Film Disney, Marvel, Pixar, Star Wars & series eksklusif.' },
    { name: 'Youku VIP', category: 'streaming', badge: 'Drachin', priceText: 'Rp 5.000', desc: 'Full akses drama & variety show Youku VIP.' },
    { name: 'Viu Lifetime', category: 'streaming', badge: 'Lifetime', priceText: 'Rp 10.000', desc: 'Viu Premium aktif awet bebas iklan nonton drakor.' },
    { name: 'GagaOOLala VIP', category: 'streaming', badge: 'Ready', priceText: 'Rp 5.500', desc: 'Full akses katalog film & series GagaOOLala VIP.' },
    { name: 'Prime Video', category: 'streaming', badge: 'Original 4K', priceText: 'Rp 11.000', desc: 'Amazon Prime Video support semua perangkat.' },
    { name: 'Loklok VIP', category: 'streaming', badge: 'Sub Indo', priceText: 'Rp 19.000', desc: 'Nonton & download film/series lengkap bebas iklan.' },
    { name: 'Catchplay+', category: 'streaming', badge: 'Box Office', priceText: 'Rp 6.000', desc: 'Streaming film bioskop & box office terbaru.' },
    { name: 'Crunchyroll Premium', category: 'streaming', badge: 'Simulcast', priceText: 'Rp 6.000', desc: 'Koleksi anime terlengkap simulcast langsung dari Jepang.' },
    { name: 'Vidio Platinum', category: 'streaming', badge: 'Sport & Series', priceText: 'Rp 17.000', desc: 'Original series Indonesia, film & tayangan olahraga.' },
    { name: 'Melolo VIP', category: 'streaming', badge: 'Short Drama', priceText: 'Rp 22.000', desc: 'Akses penuh drama pendek Melolo VIP.' },

    // Edit Foto, Video & Desain
    { name: 'Alight Motion Pro', category: 'editing', badge: 'Preset Ready', priceText: 'Rp 10.000', desc: 'AM Pro bebas watermark & support import XML/preset.' },
    { name: 'CapCut Pro', category: 'editing', badge: 'Best Seller', priceText: 'Rp 40.000', desc: 'Full efek Pro, transisi, auto-caption & export 4K.' },
    { name: 'Canva Pro Lifetime', category: 'editing', badge: 'Lifetime', priceText: 'Rp 12.000', desc: 'Akses semua template premium, font & hapus background.' },
    { name: 'Meitu VIP', category: 'editing', badge: 'Beauty AI', priceText: 'Rp 7.000', desc: 'Filter estetik, beauty retouch & AI anime Meitu VIP.' },
    { name: 'Wink VIP', category: 'editing', badge: 'HD Video', priceText: 'Rp 7.000', desc: 'Jernihkan kualitas video & fitur retouch Wink VIP.' },
    { name: 'Lightroom Premium', category: 'editing', badge: 'Color Grading', priceText: 'Rp 13.000', desc: 'Adobe Lightroom full fitur masking, healing & preset.' },

    // Musik & Audio
    { name: 'Apple Music', category: 'music', badge: 'Lossless', priceText: 'Rp 10.000', desc: 'Streaming musik kualitas Lossless & Dolby Atmos.' },
    { name: 'YouTube Music Premium', category: 'music', badge: 'No Ads', priceText: 'Rp 15.000', desc: 'Putar musik di background & download lagu offline.' },
    { name: 'Spotify Indplan', category: 'music', badge: 'Individual', priceText: 'Rp 22.000', desc: 'Spotify Premium Individual Plan bergaransi penuh.' },
    { name: 'Spotify Famplan', category: 'music', badge: 'Family Plan', priceText: 'Rp 25.000', desc: 'Spotify Premium Family Plan di akun pribadi aman.' },

    // AI, Edukasi & Produktivitas
    { name: 'ChatGPT Go', category: 'ai', badge: 'Fast AI', priceText: 'Rp 45.000', desc: 'Akses ChatGPT Go cepat untuk tugas & tanya jawab harian.' },
    { name: 'ChatGPT Plus', category: 'ai', badge: 'GPT-4o Pro', priceText: 'Rp 75.000', desc: 'Full fitur ChatGPT Plus, analisis dokumen & buat gambar.' },
    { name: 'Claude AI Pro', category: 'ai', badge: 'Super Smart', priceText: 'Rp 190.000', desc: 'Claude AI Pro terbaik untuk coding, esai & riset panjang.' },
    { name: 'Gemini Advanced', category: 'ai', badge: 'Google AI', priceText: 'Rp 40.000', desc: 'Google Gemini Pro/Advanced untuk produktivitas & tugas.' },
    { name: 'Duolingo Super', category: 'ai', badge: 'Unlimited', priceText: 'Rp 8.000', desc: 'Belajar bahasa dengan nyawa tak terbatas & bebas iklan.' },
    { name: 'Zoom Pro', category: 'ai', badge: 'Unlimited Time', priceText: 'Rp 14.000', desc: 'Meeting Zoom Pro bebas batas waktu 40 menit.' }
  ];

  return items.map((item, idx) => ({
    id: `prod-${idx + 1}`,
    name: item.name,
    category: item.category,
    badge: item.badge,
    priceText: item.priceText,
    desc: item.desc,
    available: true,
    order: idx + 1
  }));
}

export function createDefaultStore() {
  const defaultSecret =
    process.env.LUZZY_SESSION_SECRET ||
    crypto.createHmac('sha256', 'luzzy-store-session-v1').update(DEFAULT_ADMIN_PASSWORD).digest('hex');

  return {
    auth: {
      passwordHash: hashPassword(DEFAULT_ADMIN_PASSWORD),
      sessionSecret: defaultSecret,
      usingDefaultPassword: true
    },
    settings: {
      storeName: 'Luzzy Store',
      tagline: 'Summer App Store • Katalog Aplikasi Premium & AI Bergaransi ☀️🌊',
      operationalStatus: 'open',
      bannerImage: '/assets/luzzy-profile.jpg',
      avatarBubbleText: 'klik akuu ><',
      ownerPhone: '085778605532',
      bioOwnerName: 'Luzzy',
      bioDescription:
        'Pusat langganan Aplikasi Premium (Netflix, CapCut, Canva, Spotify, ChatGPT, Claude AI, Gemini, dll.) harga pelajar, proses kilat & full garansi! ☀️🌊',
      waGroupName: 'Grup & Komunitas Resmi Luzzy Store',
      waGroupUrl: 'https://chat.whatsapp.com/EzkrWpC4fap1KgFkUoERKC?s=cl&p=a&iam=2',
      waChannelUrl: '',
      testimoniUrl: 'https://chat.whatsapp.com/EzkrWpC4fap1KgFkUoERKC?s=cl&p=a&iam=2',
      antreanUrl: 'https://chat.whatsapp.com/EzkrWpC4fap1KgFkUoERKC?s=cl&p=a&iam=2',
      bioHours: 'Setiap Hari • 08.00 - 23.00 WIB (Fast Respon)',
      bioLocation: 'Indonesia • Trusted Digital App Store',
      bioQuote: 'Fresh Summer Deals • Safe & Trusted 100% 🌊☀️',
      announcement:
        'Halo kak! Selamat datang di Katalog Resmi Luzzy Store ☀️ Pilih aplikasi premium yang kamu inginkan lalu klik tombol Order untuk langsung terhubung ke WhatsApp Owner (0857-7860-5532) 🌊',
      showAnnouncement: true,
      whatsappNumber: '6285778605532',
      footerNote: 'Luzzy Store • Summer Digital App Catalog ☀️🌊'
    },
    methods: [
      {
        id: 'dana-1',
        name: 'DANA',
        category: 'ewallet',
        brand: 'dana',
        logoImage: '',
        accountNumber: '0857-7860-5532',
        holderName: 'Luzzy Store',
        status: 'available',
        limitInfo: 'Limit tersedia — bebas biaya admin sesama DANA',
        limitMax: 5000000,
        limitUsed: 750000,
        note: 'Pastikan nomor 0857-7860-5532 sesuai sebelum kirim ya kak.',
        qrisImage: '',
        nmid: '',
        hidden: false,
        order: 1
      },
      {
        id: 'gopay-1',
        name: 'GoPay',
        category: 'ewallet',
        brand: 'gopay',
        logoImage: '',
        accountNumber: '0857-7860-5532',
        holderName: 'Luzzy Store',
        status: 'available',
        limitInfo: 'Siap menerima pembayaran (sisa limit aman)',
        limitMax: 5000000,
        limitUsed: 500000,
        note: 'Bisa kirim dari aplikasi Gojek atau transfer bank ke GoPay.',
        qrisImage: '',
        nmid: '',
        hidden: false,
        order: 2
      },
      {
        id: 'spay-1',
        name: 'ShopeePay (SPay)',
        category: 'ewallet',
        brand: 'spay',
        logoImage: '',
        accountNumber: '0857-7860-5532',
        holderName: 'Luzzy Store',
        status: 'available',
        limitInfo: 'Limit aman & siap menerima transfer',
        limitMax: 2000000,
        limitUsed: 450000,
        note: 'Jika penuh, silakan pilih DANA, GoPay, atau QRIS ya kak.',
        qrisImage: '',
        nmid: '',
        hidden: false,
        order: 3
      },
      {
        id: 'qris-1',
        name: 'QRIS 1 (Utama)',
        category: 'qris',
        brand: 'qris',
        logoImage: '',
        accountNumber: '',
        holderName: 'LUZZY STORE',
        status: 'available',
        limitInfo: 'Support semua e-wallet & m-banking • Limit aman',
        limitMax: 10000000,
        limitUsed: 1200000,
        note: 'Klik gambar QR untuk memperbesar atau download.',
        qrisImage: '/assets/qris-sample-1.svg',
        nmid: 'ID1020304050701',
        hidden: false,
        order: 4
      },
      {
        id: 'qris-2',
        name: 'QRIS 2 (Cadangan)',
        category: 'qris',
        brand: 'qris',
        logoImage: '',
        accountNumber: '',
        holderName: 'LUZZY STORE 2',
        status: 'available',
        limitInfo: 'Gunakan QRIS 2 jika QRIS 1 sedang gangguan atau penuh',
        limitMax: 10000000,
        limitUsed: 300000,
        note: 'Support DANA, GoPay, OVO, SPay, BCA, BRI, Mandiri, dll.',
        qrisImage: '/assets/qris-sample-2.svg',
        nmid: 'ID1020304050702',
        hidden: false,
        order: 5
      }
    ],
    products: createDefaultProducts(),
    uploads: {},
    updatedAt: new Date().toISOString()
  };
}

let writeQueue = Promise.resolve();

export function runExclusive(task) {
  const next = writeQueue.then(task, task);
  writeQueue = next.catch(() => {});
  return next;
}

export async function ensureStore() {
  const kv = getKvConfig();
  const { dataDir, uploadsDir, storeFile } = getPaths();
  await fs.mkdir(dataDir, { recursive: true });
  await fs.mkdir(uploadsDir, { recursive: true });

  try {
    let parsed = null;
    if (kv) {
      parsed = await kvGetStore(kv);
    }
    if (!parsed) {
      const raw = await fs.readFile(storeFile, 'utf8');
      parsed = JSON.parse(raw);
    }
    if (!parsed || !parsed.auth || !parsed.settings || !Array.isArray(parsed.methods)) {
      throw new Error('Invalid store schema');
    }
    if (!parsed.uploads || typeof parsed.uploads !== 'object') {
      parsed.uploads = {};
    }
    if (!parsed.settings.bannerImage || parsed.settings.bannerImage === '/assets/luzzy-avatar.svg') {
      parsed.settings.bannerImage = '/assets/luzzy-profile.jpg';
      await saveStore(parsed);
    }
    return parsed;
  } catch (err) {
    if (err.code !== 'ENOENT' && err.message !== 'Invalid store schema') {
      throw err;
    }
    const seed = createDefaultStore();
    await saveStore(seed);
    return seed;
  }
}

export async function saveStore(store) {
  const kv = getKvConfig();
  const { dataDir, storeFile } = getPaths();
  await fs.mkdir(dataDir, { recursive: true });
  store.updatedAt = new Date().toISOString();

  if (kv) {
    await kvSetStore(kv, store);
  }

  const tempFile = path.join(dataDir, `store.${crypto.randomUUID()}.tmp`);
  await fs.writeFile(tempFile, JSON.stringify(store, null, 2), 'utf8');
  await fs.rename(tempFile, storeFile);
  return store;
}

export function toPublicStore(store) {
  const visibleMethods = [...store.methods]
    .filter((m) => !m.hidden)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const visibleProducts = [...(store.products || [])]
    .filter((p) => p.available !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return {
    settings: store.settings,
    methods: visibleMethods,
    products: visibleProducts,
    updatedAt: store.updatedAt
  };
}

export function toAdminStore(store) {
  return {
    usingDefaultPassword: Boolean(store.auth?.usingDefaultPassword),
    settings: store.settings,
    methods: [...store.methods].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    products: [...(store.products || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    updatedAt: store.updatedAt
  };
}

function cleanText(val, maxLen = 200) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function cleanAmount(val) {
  if (val === '' || val === null || val === undefined) return 0;
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num);
}

export function applySettingsPatch(current, patch) {
  const next = { ...current };
  if ('storeName' in patch) next.storeName = cleanText(patch.storeName, 60) || 'Luzzy Store';
  if ('tagline' in patch) next.tagline = cleanText(patch.tagline, 140);
  if ('operationalStatus' in patch && VALID_STORE_STATUSES.has(patch.operationalStatus)) {
    next.operationalStatus = patch.operationalStatus;
  }
  if ('bannerImage' in patch) {
    const img = sanitizeImageUrl(patch.bannerImage);
    if (img) next.bannerImage = img;
  }
  if ('ownerPhone' in patch) {
    next.ownerPhone = cleanText(patch.ownerPhone, 25);
  }
  if ('avatarBubbleText' in patch) {
    next.avatarBubbleText = cleanText(patch.avatarBubbleText, 40);
  }
  if ('bioOwnerName' in patch) next.bioOwnerName = cleanText(patch.bioOwnerName, 60);
  if ('bioDescription' in patch) next.bioDescription = cleanText(patch.bioDescription, 400);
  if ('waGroupName' in patch) next.waGroupName = cleanText(patch.waGroupName, 80);
  if ('waGroupUrl' in patch) next.waGroupUrl = sanitizeExternalUrl(patch.waGroupUrl);
  if ('waChannelUrl' in patch) next.waChannelUrl = sanitizeExternalUrl(patch.waChannelUrl);
  if ('testimoniUrl' in patch) next.testimoniUrl = sanitizeExternalUrl(patch.testimoniUrl);
  if ('antreanUrl' in patch) next.antreanUrl = sanitizeExternalUrl(patch.antreanUrl);
  if ('bioHours' in patch) next.bioHours = cleanText(patch.bioHours, 100);
  if ('bioLocation' in patch) next.bioLocation = cleanText(patch.bioLocation, 100);
  if ('bioQuote' in patch) next.bioQuote = cleanText(patch.bioQuote, 140);
  if ('announcement' in patch) next.announcement = cleanText(patch.announcement, 300);
  if ('showAnnouncement' in patch) next.showAnnouncement = Boolean(patch.showAnnouncement);
  if ('whatsappNumber' in patch) {
    next.whatsappNumber = cleanText(patch.whatsappNumber, 25).replace(/[^\d+]/g, '');
  }
  if ('footerNote' in patch) next.footerNote = cleanText(patch.footerNote, 140);
  return next;
}

export function sanitizeMethodInput(input, existing = null) {
  const name = 'name' in input ? cleanText(input.name, 50) : existing?.name || '';
  if (!name) {
    throw new Error('Nama metode pembayaran wajib diisi.');
  }

  const category =
    'category' in input && VALID_CATEGORIES.has(input.category)
      ? input.category
      : existing?.category || 'ewallet';

  const status =
    'status' in input && VALID_STATUSES.has(input.status)
      ? input.status
      : existing?.status || 'available';

  const brandRaw = 'brand' in input ? cleanText(input.brand, 30).toLowerCase() : existing?.brand;
  const brand = brandRaw || inferBrand(name, category);

  const qrisImage =
    'qrisImage' in input ? sanitizeImageUrl(input.qrisImage) : existing?.qrisImage || '';

  const logoImage =
    'logoImage' in input ? sanitizeImageUrl(input.logoImage) : existing?.logoImage || '';

  return {
    id: existing?.id || `${brand}-${crypto.randomUUID().slice(0, 6)}`,
    name,
    category,
    brand,
    logoImage,
    accountNumber:
      'accountNumber' in input
        ? cleanText(input.accountNumber, 60)
        : existing?.accountNumber || '',
    holderName:
      'holderName' in input ? cleanText(input.holderName, 80) : existing?.holderName || '',
    status,
    limitInfo: 'limitInfo' in input ? cleanText(input.limitInfo, 220) : existing?.limitInfo || '',
    limitMax: 'limitMax' in input ? cleanAmount(input.limitMax) : existing?.limitMax ?? 0,
    limitUsed: 'limitUsed' in input ? cleanAmount(input.limitUsed) : existing?.limitUsed ?? 0,
    note: 'note' in input ? cleanText(input.note, 220) : existing?.note || '',
    qrisImage,
    nmid: 'nmid' in input ? cleanText(input.nmid, 50) : existing?.nmid || '',
    hidden: 'hidden' in input ? Boolean(input.hidden) : Boolean(existing?.hidden),
    order:
      'order' in input && Number.isFinite(Number(input.order))
        ? Number(input.order)
        : existing?.order ?? 99
  };
}

export function sanitizeProductInput(input, existing = null) {
  const name = 'name' in input ? cleanText(input.name, 80) : existing?.name || '';
  if (!name) {
    throw new Error('Nama produk/layanan wajib diisi.');
  }
  const category =
    'category' in input && VALID_PRODUCT_CATEGORIES.has(input.category)
      ? input.category
      : existing?.category || 'streaming';

  const logoImage =
    'logoImage' in input ? sanitizeImageUrl(input.logoImage) : existing?.logoImage || '';

  return {
    id: existing?.id || `prod-${crypto.randomUUID().slice(0, 6)}`,
    name,
    category,
    logoImage,
    badge: 'badge' in input ? cleanText(input.badge, 35) : existing?.badge || 'Ready',
    priceText: 'priceText' in input ? cleanText(input.priceText, 45) : existing?.priceText || 'Tanya Admin',
    desc: 'desc' in input ? cleanText(input.desc, 200) : existing?.desc || '',
    available: 'available' in input ? Boolean(input.available) : existing?.available ?? true,
    order:
      'order' in input && Number.isFinite(Number(input.order))
        ? Number(input.order)
        : existing?.order ?? 999
  };
}

function inferBrand(name, category) {
  const lower = name.toLowerCase();
  if (category === 'qris' || lower.includes('qris')) return 'qris';
  if (lower.includes('dana')) return 'dana';
  if (lower.includes('gopay')) return 'gopay';
  if (lower.includes('shopee') || lower.includes('spay')) return 'spay';
  if (lower.includes('ovo')) return 'ovo';
  if (lower.includes('bca')) return 'bca';
  if (lower.includes('bri')) return 'bri';
  if (lower.includes('mandiri')) return 'mandiri';
  if (lower.includes('seabank')) return 'seabank';
  return category === 'bank' ? 'bank' : 'ewallet';
}

function sanitizeImageUrl(url) {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/assets/')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, 500);
  return '';
}

function sanitizeExternalUrl(url) {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, 500);
  return '';
}
