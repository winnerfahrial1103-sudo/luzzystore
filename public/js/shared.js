export const STORE_STATUS_META = {
  open: { label: 'OPEN', className: 'status--available' },
  busy: { label: 'BUSY', className: 'status--near_limit' },
  closed: { label: 'CLOSED', className: 'status--limit_full' }
};

export const PRODUCT_CATEGORY_META = {
  all: { label: 'Semua App', icon: '☀️' },
  streaming: { label: 'Streaming & Film', icon: '🎬' },
  editing: { label: 'Edit Foto & Video', icon: '🎨' },
  music: { label: 'Musik & Audio', icon: '🎧' },
  ai: { label: 'AI & Produktivitas', icon: '🤖' },
  other: { label: 'Lainnya', icon: '🌊' }
};

/**
 * Distinct brand visual style for each app so every product card looks like a real App Store tile.
 */
export function getAppVisual(name, category) {
  const n = String(name || '').toLowerCase();
  if (n.includes('netflix')) return { code: 'N', bg: 'linear-gradient(135deg, #111827, #dc2626)', accent: '#ef4444' };
  if (n.includes('disney')) return { code: 'D+', bg: 'linear-gradient(135deg, #1e3a8a, #0284c7)', accent: '#0284c7' };
  if (n.includes('viu')) return { code: 'VIU', bg: 'linear-gradient(135deg, #f59e0b, #eab308)', accent: '#d97706' };
  if (n.includes('bstation')) return { code: 'BS', bg: 'linear-gradient(135deg, #0ea5e9, #38bdf8)', accent: '#0284c7' };
  if (n.includes('iqiyi')) return { code: 'iQ', bg: 'linear-gradient(135deg, #10b981, #059669)', accent: '#059669' };
  if (n.includes('wetv')) return { code: 'We', bg: 'linear-gradient(135deg, #f97316, #3b82f6)', accent: '#2563eb' };
  if (n.includes('youku')) return { code: 'YK', bg: 'linear-gradient(135deg, #2563eb, #ec4899)', accent: '#2563eb' };
  if (n.includes('prime')) return { code: 'PV', bg: 'linear-gradient(135deg, #0284c7, #0369a1)', accent: '#0284c7' };
  if (n.includes('crunchyroll')) return { code: 'CR', bg: 'linear-gradient(135deg, #f97316, #ea580c)', accent: '#ea580c' };
  if (n.includes('vidio')) return { code: 'VD', bg: 'linear-gradient(135deg, #e11d48, #be123c)', accent: '#e11d48' };
  if (n.includes('loklok')) return { code: 'LK', bg: 'linear-gradient(135deg, #f59e0b, #d97706)', accent: '#d97706' };
  if (n.includes('catchplay')) return { code: 'CP+', bg: 'linear-gradient(135deg, #ea580c, #431407)', accent: '#ea580c' };
  if (n.includes('capcut')) return { code: 'CC', bg: 'linear-gradient(135deg, #0f172a, #334155)', accent: '#0f172a' };
  if (n.includes('canva')) return { code: 'Cv', bg: 'linear-gradient(135deg, #06b6d4, #7c3aed)', accent: '#0891b2' };
  if (n.includes('alight')) return { code: 'AM', bg: 'linear-gradient(135deg, #10b981, #047857)', accent: '#059669' };
  if (n.includes('meitu') || n.includes('wink')) return { code: 'HD', bg: 'linear-gradient(135deg, #f43f5e, #fb7185)', accent: '#e11d48' };
  if (n.includes('lightroom')) return { code: 'Lr', bg: 'linear-gradient(135deg, #0c4a6e, #0284c7)', accent: '#0369a1' };
  if (n.includes('spotify')) return { code: 'SP', bg: 'linear-gradient(135deg, #16a34a, #15803d)', accent: '#16a34a' };
  if (n.includes('apple music')) return { code: '♫', bg: 'linear-gradient(135deg, #f43f5e, #e11d48)', accent: '#e11d48' };
  if (n.includes('youtube')) return { code: 'YT', bg: 'linear-gradient(135deg, #ef4444, #b91c1c)', accent: '#dc2626' };
  if (n.includes('chatgpt')) return { code: 'AI', bg: 'linear-gradient(135deg, #0d9488, #115e59)', accent: '#0d9488' };
  if (n.includes('claude')) return { code: 'CL', bg: 'linear-gradient(135deg, #d97706, #92400e)', accent: '#b45309' };
  if (n.includes('gemini')) return { code: '✦', bg: 'linear-gradient(135deg, #2563eb, #7c3aed)', accent: '#4f46e5' };
  if (n.includes('duolingo')) return { code: 'DUO', bg: 'linear-gradient(135deg, #22c55e, #15803d)', accent: '#16a34a' };
  if (n.includes('zoom')) return { code: 'ZM', bg: 'linear-gradient(135deg, #2563eb, #1d4ed8)', accent: '#2563eb' };

  const catIcon = PRODUCT_CATEGORY_META[category]?.icon || '☀️';
  return { code: catIcon, bg: 'linear-gradient(135deg, #0ea5e9, #0284c7)', accent: '#0284c7' };
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function formatTimeId(isoString) {
  if (!isoString) return '-';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

let toastTimer = null;

export function showToast(message, isError = false) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.toggle('toast--error', Boolean(isError));
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('is-visible');
  }, 2600);
}

export async function copyText(text, successMsg = 'Berhasil disalin! 🌊') {
  if (!text) return;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast(successMsg);
  } catch {
    showToast('Gagal menyalin otomatis, silakan salin manual ya kak.', true);
  }
}

export async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Terjadi kesalahan.');
    err.status = res.status;
    throw err;
  }
  return data;
}
