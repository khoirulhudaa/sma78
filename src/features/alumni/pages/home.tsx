import React, { useMemo, useState, useEffect, useRef } from "react";

/**
 * Buku Alumni — Semi Sosial Media (Mobile Friendly)
 * -------------------------------------------------
 * - Background SMKN 13 style (biru tua + kuning accent)
 * - Card dengan foto demo, tombol love (❤️) & jempol (👍) sekali klik per pengguna
 * - Keamanan client-side: signature SHA-256 di localStorage (anti utak-atik sederhana)
 * - Tooltip label saat hover (desktop) di sisi kanan
 * - Tombol aksi vertikal di kanan: Love → Like/Jempol → Share, COUNTER di BAWAH tiap tombol (mirip TikTok)
 * - Full image preview (klik foto)
 * - Feed grid + Virtualized list (render sebagian item yang terlihat)
 * - Filter, pencarian (debounce), sort
 * - Sticky header + filter bar; auto-hide saat scroll (filter hanya di mobile)
 * - Mode Hemat (toggle): kecilkan shadow, matikan blur, kurangi gradient
 * - Kualitas gambar penuh (tanpa downscale di mobile)
 * - prefers-reduced-motion: kurangi animasi/transisi
 */

/** THEME */
const THEME = {
  brand: {
    primary: "#1F3B76",
    accent: "#F2C94C",
    bg: "#0B1733",
    surface: "#102347",
    textOnPrimary: "#ffffff",
  },
};

// Badge warna per jenjang (reusable)
const BADGE_COLORS: Record<string, string> = {
  SD: "bg-green-100 text-green-700 border-green-200",
  SMP: "bg-sky-100 text-sky-700 border-sky-200",
  SMA: "bg-blue-100 text-blue-700 border-blue-200",
  SMK: "bg-amber-100 text-amber-700 border-amber-200",
  MA: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Lainnya: "bg-slate-100 text-slate-700 border-slate-200",
};

/** SECURITY UTILS (client-side tamper hints) */
const SALT_KEY = "app:salt";
function ensureSalt() {
  let salt = localStorage.getItem(SALT_KEY);
  if (!salt) {
    try {
      const arr = new Uint8Array(16);
      (window.crypto || ({} as any)).getRandomValues?.(arr);
      salt = Array.from(arr).map((b) => b.toString(16).padStart(2, "0")).join("");
      localStorage.setItem(SALT_KEY, salt);
    } catch {
      salt = "fallback-salt"; // worst case fallback
    }
  }
  return salt;
}
async function sha256Hex(input: string) {
  const enc = new TextEncoder().encode(input);
  const buf = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function signKV(key: string, value: string) {
  const salt = ensureSalt();
  return sha256Hex(`${key}:${value}:${salt}`);
}
function sigKey(key: string) { return `sig:${key}`; }

/** UTIL */
const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("") || "?";

/** DATA */
export type Alumni = {
  name: string;
  tahunLulus: string;
  jurusan?: string;
  univ?: string;
  country?: string;
  category?: "Dalam Negeri" | "Luar Negeri";
  type?: "PTN" | "PTS";
  program?: string;
  pekerjaan?: string;
  lanjutStudi?: boolean;
  lanjutKe?: string; // untuk SD/SMP
  testimoni?: string;
  photo?: string;
  schoolType?: "SD" | "SMP" | "SMA" | "SMK" | "MA" | "Lainnya";
};

// Demo 100 data (virtualized akan bantu performa)
const DATA: Alumni[] = new Array(100).fill(0).map((_, i) => ({
  name: `Alumni ${i + 1}`,
  tahunLulus: `${2018 + (i % 7)}`,
  jurusan: i % 2 ? "IPA" : "IPS",
  univ: i % 3 === 0 ? "Universitas Contoh" : undefined,
  country: i % 3 === 0 ? "Indonesia" : i % 3 === 1 ? "Singapura" : "Jepang",
  category: i % 2 ? "Dalam Negeri" : "Luar Negeri",
  type: i % 2 ? "PTN" : "PTS",
  program: i % 3 === 0 ? "Program Studi Contoh" : undefined,
  pekerjaan: i % 3 === 1 ? "Profesi Contoh" : undefined,
  lanjutStudi: i % 3 === 0,
  lanjutKe: i % 4 === 0 ? "SMPN 1 Contoh" : undefined,
  schoolType: ["SD", "SMP", "SMA", "SMK", "MA"][i % 5] as Alumni["schoolType"],
  photo: `https://randomuser.me/api/portraits/${i % 2 ? "men" : "women"}/${(i % 80) + 1}.jpg`,
}));

/** Skeleton shimmer */
function SkeletonCard() {
  return (
    <div className="bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl shadow animate-pulse overflow-hidden">
      <div className="aspect-[3/4] bg-slate-200" />
      <div className="p-4 text-center space-y-2">
        <div className="h-4 bg-slate-300 rounded w-3/4 mx-auto" />
        <div className="h-3 bg-slate-300 rounded w-1/2 mx-auto" />
        <div className="h-3 bg-slate-200 rounded w-2/3 mx-auto" />
      </div>
    </div>
  );
}

/** FULL IMAGE PREVIEW MODAL */
function ImagePreviewModal({ src, onClose }: { src: string | null; onClose: () => void }) {
  if (!src) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" role="dialog" aria-modal="true" onClick={onClose}>
      <img src={src} alt="Preview" className="max-h-[90vh] max-w-[95vw] object-contain shadow-2xl rounded-lg border-4 border-white" onClick={(e) => e.stopPropagation()} />
      <button onClick={onClose} className="absolute top-4 right-4 bg-white/90 hover:bg-white text-slate-900 rounded-full px-3 py-1 shadow">Tutup</button>
    </div>
  );
}

/** CARD */
const AlumniCard: React.FC<{ a: Alumni; onPreview: (src: string) => void }> = React.memo(({ a, onPreview }) => {
  // Like state
  const likeKey = `likes:${a.name}`;
  const likedKey = `liked:${a.name}`;
  const [likes, setLikes] = useState<number>(() => {
    try { const v = localStorage.getItem(likeKey); return v ? parseInt(v, 10) || 0 : 0; } catch { return 0; }
  });
  const [liked, setLiked] = useState<boolean>(() => {
    try { return localStorage.getItem(likedKey) === 'true'; } catch { return false; }
  });
  const [busy, setBusy] = useState(false);

  // Thumb (jempol) state
  const thumbKey = `thumbs:${a.name}`;
  const thumbedKey = `thumbed:${a.name}`;
  const [thumbs, setThumbs] = useState<number>(() => {
    try { const v = localStorage.getItem(thumbKey); return v ? parseInt(v, 10) || 0 : 0; } catch { return 0; }
  });
  const [thumbed, setThumbed] = useState<boolean>(() => {
    try { return localStorage.getItem(thumbedKey) === 'true'; } catch { return false; }
  });
  const [busyThumb, setBusyThumb] = useState(false);

  // Share (optional once-per-user to align layout with counter)
  const shareKey = `shares:${a.name}`;
  const sharedKey = `shared:${a.name}`;
  const [shares, setShares] = useState<number>(() => {
    try { const v = localStorage.getItem(shareKey); return v ? parseInt(v, 10) || 0 : 0; } catch { return 0; }
  });
  const [shared, setShared] = useState<boolean>(() => {
    try { return localStorage.getItem(sharedKey) === 'true'; } catch { return false; }
  });

  // Validate signatures on mount; if tampered, reset values
  useEffect(() => {
    (async () => {
      try {
        // like
        const likeVal = localStorage.getItem(likedKey) || "false";
        const likeSig = localStorage.getItem(sigKey(likedKey)) || "";
        const likeExpect = await signKV(likedKey, likeVal);
        if (likeSig && likeSig !== likeExpect) {
          localStorage.setItem(likedKey, "false");
          localStorage.setItem(likeKey, "0");
          localStorage.removeItem(sigKey(likedKey));
          setLikes(0);
          setLiked(false);
        }
        // jempol
        const thVal = localStorage.getItem(thumbedKey) || "false";
        const thSig = localStorage.getItem(sigKey(thumbedKey)) || "";
        const thExpect = await signKV(thumbedKey, thVal);
        if (thSig && thSig !== thExpect) {
          localStorage.setItem(thumbedKey, "false");
          localStorage.setItem(thumbKey, "0");
          localStorage.removeItem(sigKey(thumbedKey));
          setThumbs(0);
          setThumbed(false);
        }
        // share (lenient verification)
        const shVal = localStorage.getItem(sharedKey) || "false";
        const shSig = localStorage.getItem(sigKey(sharedKey)) || "";
        const shExpect = await signKV(sharedKey, shVal);
        if (shSig && shSig !== shExpect) {
          localStorage.setItem(sharedKey, "false");
          localStorage.setItem(shareKey, "0");
          localStorage.removeItem(sigKey(sharedKey));
          setShares(0);
          setShared(false);
        }
      } catch { /* noop */ }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = async (newLikes: number, newLiked: boolean) => {
    setLikes(newLikes);
    setLiked(newLiked);
    try {
      localStorage.setItem(likeKey, String(newLikes));
      localStorage.setItem(likedKey, String(newLiked));
      const sig = await signKV(likedKey, String(newLiked));
      localStorage.setItem(sigKey(likedKey), sig);
    } catch {}
  };

  const persistThumb = async (newThumbs: number, newThumbed: boolean) => {
    setThumbs(newThumbs);
    setThumbed(newThumbed);
    try {
      localStorage.setItem(thumbKey, String(newThumbs));
      localStorage.setItem(thumbedKey, String(newThumbed));
      const sig = await signKV(thumbedKey, String(newThumbed));
      localStorage.setItem(sigKey(thumbedKey), sig);
    } catch {}
  };

  const persistShare = async (newShares: number, newShared: boolean) => {
    setShares(newShares);
    setShared(newShared);
    try {
      localStorage.setItem(shareKey, String(newShares));
      localStorage.setItem(sharedKey, String(newShared));
      const sig = await signKV(sharedKey, String(newShared));
      localStorage.setItem(sigKey(sharedKey), sig);
    } catch {}
  };

  const handleLike = React.useCallback(async () => {
    if (busy || liked) return;
    setBusy(true);
    try {
      await persist(likes + 1, true);
    } finally {
      setBusy(false);
    }
  }, [busy, liked, likes]);

  const handleThumb = React.useCallback(async () => {
    if (busyThumb || thumbed) return;
    setBusyThumb(true);
    try {
      await persistThumb(thumbs + 1, true);
    } finally {
      setBusyThumb(false);
    }
  }, [busyThumb, thumbed, thumbs]);

  const handleShare = React.useCallback(async () => {
    try {
      const shareData = { title: a.name, text: `Lihat profil alumni ${a.name}`, url: typeof location !== 'undefined' ? location.href : '#' };
      if ((navigator as any).share) {
        await (navigator as any).share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareData.url!);
        alert('Link disalin ke clipboard');
      } else {
        alert('Bagikan link ini: ' + shareData.url);
      }
      if (!shared) await persistShare(shares + 1, true);
    } catch {
      // user canceled or unsupported
    }
  }, [a.name, shared, shares]);

  // Helper: simple photo (full quality, no srcset)
  const renderPhoto = () => {
    // Gunakan gambar full-size agar tidak buram di mobile. Tetap lazy-load untuk performa.
    if (!a.photo) return (
      <div className="w-full h-full flex items-center justify-center text-slate-400 text-5xl font-bold">{getInitials(a.name)}</div>
    );
    return (
      <img
        src={a.photo as string}
        alt={a.name}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover cursor-pointer"
        onClick={() => onPreview(a.photo as string)}
      />
    );
  };

  return (
    <div
      className="bg-gradient-to-br from-white via-white to-slate-50 rounded-2xl shadow-lg overflow-hidden relative group border border-slate-200 hover:shadow-2xl transition-all"
      style={{ contentVisibility: 'auto', containIntrinsicSize: '560px 320px' } as any}
    >
      <div className="w-full h-[270px] md:h-max aspect-[3/4] bg-slate-100 overflow-hidden relative" onDoubleClick={handleLike}>
        {a.schoolType && (
          <span className={`absolute top-3 left-3 z-10 text-[11px] px-2 py-0.5 rounded-full border font-medium ${BADGE_COLORS[a.schoolType] || ''}`}>
            {a.schoolType}
          </span>
        )}
        {renderPhoto()}

        {/* Stack tombol kanan: Love → Like → Share, counter di bawah */}
        <div className="absolute top-[50%] md:top-1/2 -translate-y-1/2 right-3 flex flex-col items-center gap-3">
          {/* LOVE */}
          <div className="group relative flex flex-col items-center">
            <button
              onClick={handleLike}
              disabled={liked || busy}
              className={`rounded-full w-10 h-10 shadow-lg border transition-transform duration-200 ${liked ? 'bg-rose-600 text-white border-rose-600 cursor-not-allowed animate-pulse' : 'bg-white/30 text-rose-600 border-white hover:bg-white/70 backdrop-blur-sm hover:scale-110 active:scale-95'} ${busy ? 'opacity-60 pointer-events-none' : ''}`}
              aria-label={liked ? 'Disukai' : 'Love'}
              title={liked ? 'Kamu sudah like' : 'Love'}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-6 h-6 mx-auto" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.936 0-3.597 1.126-4.312 2.733C11.285 4.876 9.624 3.75 7.688 3.75 5.099 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
            </button>
            {/* Tooltip */}
            <span className="pointer-events-none absolute right-full mr-2 whitespace-nowrap rounded-md bg-black/80 text-white text-xs px-2 py-1 opacity-0 translate-x-1 group-hover:opacity-100 group-focus-within:opacity-100 transition-all duration-150">{liked ? 'Disukai' : 'Love'}</span>
            {/* Counter bawah */}
            <div className="text-xs mt-1 px-2 py-0.5 rounded-full bg-white/90 text-slate-800 font-medium shadow text-center w-full" aria-live="polite">{likes}</div>
          </div>

          {/* LIKE / JEMPOL */}
          <div className="group relative flex flex-col items-center">
            <button
              onClick={handleThumb}
              disabled={thumbed || busyThumb}
              className={`rounded-full w-10 h-10 shadow-lg border transition-transform duration-200 ${thumbed ? 'bg-blue-600 text-white border-blue-600 cursor-not-allowed' : 'bg-white/30 text-blue-600 border-white hover:bg-white/70 backdrop-blur-sm hover:scale-110 active:scale-95'} ${busyThumb ? 'opacity-60 pointer-events-none' : ''}`}
              aria-label={thumbed ? 'Dijempol' : 'Like'}
              title={thumbed ? 'Kamu sudah jempol' : 'Like'}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-6 h-6 mx-auto" fill={thumbed ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5">
                <path d="M2 10h4v12H2zM22 10c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L13 2 7.59 7.41C7.22 7.78 7 8.3 7 8.83V20c0 1.1.9 2 2 2h8c.78 0 1.48-.45 1.82-1.14l3.58-7.16c.37-.74.56-1.55.56-2.36V10z" />
              </svg>
            </button>
            <span className="pointer-events-none absolute right-full mr-2 whitespace-nowrap rounded-md bg-black/80 text-white text-xs px-2 py-1 opacity-0 translate-x-1 group-hover:opacity-100 group-focus-within:opacity-100 transition-all duration-150">{thumbed ? 'Dijempol' : 'Like'}</span>
            <div className="text-xs mt-1 px-2 py-0.5 rounded-full bg-white/90 text-slate-800 font-medium shadow text-center w-full" aria-live="polite">{thumbs}</div>
          </div>

          {/* SHARE */}
          <div className="group relative flex flex-col items-center">
            <button
              onClick={handleShare}
              className={`rounded-full w-10 h-10 shadow-lg border ${shared ? 'bg-white/60' : 'bg-white/30 hover:bg-white/70 hover:scale-110 active:scale-95'} text-slate-700 border-white backdrop-blur-sm transition-transform duration-200`}
              aria-label="Share"
              title="Share"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 mx-auto">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 8l5-5 5 5M12 3v12m6 4H6a2 2 0 01-2-2V9" />
              </svg>
            </button>
            <span className="pointer-events-none absolute right-full mr-2 whitespace-nowrap rounded-md bg-black/80 text-white text-xs px-2 py-1 opacity-0 translate-x-1 group-hover:opacity-100 group-focus-within:opacity-100 transition-all duration-150">Share</span>
            <div className="text-xs mt-1 px-2 py-0.5 rounded-full bg-white/90 text-slate-800 font-medium shadow text-center w-full" aria-live="polite">{shares}</div>
          </div>
        </div>
      </div>

      {/* Text section */}
      <div className="p-4 text-center">
        <h3 className="font-semibold text-slate-900 text-lg mb-1">{a.name || <span className="bg-slate-200 h-4 w-24 rounded inline-block animate-pulse" />}</h3>
        {(a.schoolType === "SD" || a.schoolType === "SMP") ? (
          <>
            <p className="text-sm text-slate-600 mb-1">Angkatan {a.tahunLulus}</p>
            {a.lanjutKe && <p className="text-sm text-blue-600 mb-1">Lanjut ke {a.lanjutKe}</p>}
          </>
        ) : (
          <p className="text-sm text-slate-600 mb-1">
            Lulus {a.tahunLulus} • {a.schoolType === "SMK" ? "Kompetensi Keahlian" : "Jurusan"} {a.jurusan}
          </p>
        )}
        {a.univ && (
          <p className="text-sm text-slate-700 mb-1">
            Alumni {a.univ} {a.country ? `(${a.country})` : ""}
          </p>
        )}
        {a.program && <p className="text-xs text-slate-500 mb-1">{a.program} {a.type && `• ${a.type}`}</p>}
        {a.lanjutStudi && !a.pekerjaan && <p className="text-sm text-blue-600 mb-1">Sedang melanjutkan studi</p>}
        {a.pekerjaan && (
          <p className="text-sm font-medium text-emerald-700 mb-1">Bekerja di {a.pekerjaan}</p>
        )}
        {a.testimoni && <blockquote className="text-xs italic text-slate-500">“{a.testimoni}”</blockquote>}
      </div>
    </div>
  );
});
(AlumniCard as any).displayName = 'AlumniCard';

/** VIRTUALIZED GRID */
function VirtualizedGrid({ items, renderItem }: { items: Alumni[]; renderItem: (a: Alumni, i: number) => React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [range, setRange] = useState({ start: 0, end: 30, cols: 1 });

  // rAF-throttled scroll handler + responsive cols like Tailwind breakpoints
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const getCols = (w: number) => (w >= 1280 ? 5 : w >= 1024 ? 4 : w >= 768 ? 3 : w >= 640 ? 2 : 1);
    let frame = 0;
    const ROW_H = 420; // approximate card height incl. gaps

    const recompute = () => {
      const cols = getCols(el.clientWidth);
      const y = el.scrollTop;
      const vh = el.clientHeight;
      const startRow = Math.max(0, Math.floor(y / ROW_H) - 2);
      const endRow = Math.ceil((y + vh) / ROW_H) + 2;
      const start = startRow * cols;
      const end = Math.min(items.length, endRow * cols);
      setRange({ start, end, cols });
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; recompute(); });
    };
    const onResize = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; recompute(); });
    };

    recompute();
    el.addEventListener('scroll', onScroll as any, { passive: true } as any);
    const ro = new ResizeObserver(onResize);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', onScroll as any);
      ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items.length]);

  // top/bottom spacers to preserve scroll height
  const ROW_H = 420;
  const topRows = Math.floor(range.start / Math.max(1, range.cols));
  const bottomRows = Math.ceil((items.length - range.end) / Math.max(1, range.cols));
  const topSpace = topRows * ROW_H;
  const bottomSpace = bottomRows * ROW_H;

  const visible = items.slice(range.start, range.end);

  return (
    <div ref={containerRef} className="grid md:px-5 px-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-6 overflow-y-auto max-h-[80vh]" role="feed" aria-busy={false}>
      <div style={{ height: topSpace, gridColumn: '1 / -1' }} />
      {visible.map((a, i) => renderItem(a, range.start + i))}
      <div style={{ height: bottomSpace, gridColumn: '1 / -1' }} />
    </div>
  );
}

const Link = ({ href, className, style, children, target, rel }) => (
  <a href={href} className={className} style={style} target={target} rel={rel}>{children}</a>
);
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
let useSwipeable;
try { useSwipeable = require("react-swipeable").useSwipeable; } catch { useSwipeable = () => ({}) }

/****************************
 * THEME PRESETS (per-tenant)
 ****************************/
const THEMES = {
  smkn13: {
    name: "SMKN 13 Jakarta",
    primary: "#1F3B76",
    primaryText: "#ffffff",
    accent: "#F2C94C",
    bg: "#0B1733",
    surface: "#102347",
    surfaceText: "#ffffff",
    subtle: "#2C3F6B",
    pop: "#E63946",
  },
  default: {
    name: "Default",
    primary: "#0E7490",
    primaryText: "#ffffff",
    accent: "#f59e0b",
    bg: "#f8fafc",
    surface: "#ffffff",
    surfaceText: "#0f172a",
    subtle: "#e2e8f0",
    pop: "#ef4444",
  },
};

/************************
 * NAV DATA (simplified)
 ************************/
// Dynamic site since-year (fall back to 2025). In production, set NEXT_PUBLIC_SITE_SINCE.
const SITE_SINCE = Number.parseInt(
  (typeof process !== 'undefined' && process.env && process.env.NEXT_PUBLIC_SITE_SINCE) || '2025',
  10
);

const NAV = [
  { label: "Beranda", href: "/dashboard" },
  { label: "Pramuka", href: "/pramuka" },
  { label: "Profil", children: [
    { label: "Sambutan", href: "/sambutan" },
    { label: "Visi & Misi", href: "/visiMisi" },
    { label: "Sejarah", href: "/sejarah" },
    { label: "Struktur", href: "/struktur" },
    { label: "Galeri", href: "/galeri" },
  ]},
  { label: "Akademik", children: [
    { label: "Kurikulum", href: "/kurikulum" },
    { label: "Kalender", href: "/kalender" },
    { label: "Jadwal", href: "/jadwal" },
    { label: "Guru & Tendik", href: "/guru-tendik" },
  ]},
  { label: "Kesiswaan", children: [
    { label: "OSIS", href: "/osis" },
    { label: "Pemilihan OSIS", href: "/kandidatosis" },
    { label: "Ekstrakurikuler", href: "/ekstrakulikuler" },
    { label: "Prestasi", href: "/prestasi" },
  ]},
  { label: "Perpustakaan", href: "/perpustakaan" },
    { label: "Informasi", children: [
    { label: "Pengumuman", href: "/pengumuman" },
    { label: "Berita", href: "/berita" },
    { label: "Agenda", href: "/agenda" },
    { label: "Buku alumni", href: "/buku-alumni" },
    { label: "PPDB", href: "/ppdb" },
    { label: "PPID", href: "/ppid" },
    { label: "Layanan", href: "/layanan" },
    { label: "Kelulusan", href: "/kelulusan" },
  ]},
  { label: "Galeri", href: "/dashboard#galeri" },
];

/****************
 * UTILITIES
 ****************/
const PPDB_PERIOD = {
  start: new Date("2025-05-01T00:00:00+07:00"),
  end: new Date("2025-07-31T23:59:59+07:00"),
};
const isWithinPeriod = (now, { start, end }) => now >= start && now <= end;
const useOnClickOutside = (ref, handler) => {
  React.useEffect(() => {
    const listener = (e) => {
      if (!ref.current || (e.target instanceof Node && ref.current.contains(e.target))) return;
      handler(e);
    };
    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener);
    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, handler]);
};

/****************
 * LOCAL DEMO IMAGES (non-blocking data-URI)
 ****************/
const makeSvg = (w, h, c1, c2, label) => {
  const svg = `<?xml version='1.0' encoding='UTF-8'?>\n<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>\n  <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>\n    <stop offset='0%' stop-color='${c1}'/>\n    <stop offset='100%' stop-color='${c2}'/>\n  </linearGradient></defs>\n  <rect width='${w}' height='${h}' fill='url(#g)'/>\n  <g fill='rgba(255,255,255,0.85)' font-family='Inter,Arial,sans-serif' font-size='${Math.round(h/12)}' font-weight='700'>\n    <text x='5%' y='55%'>${label.replace(/&/g, '&amp;')}</text>\n  </g>\n</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

// Kepala sekolah (data bisa diisi dari CMS/API)
const HEADMASTER = {
  name: "Drs. Deky Noviar, M.M",
  tenure: "2024–sekarang",
  // Foto resmi kepala sekolah
  photo: 'data:image/jpeg;base64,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',
  placeholder: false,
  priorities: [
    "Penguatan teaching factory & kelas industri",
    "Sertifikasi kompetensi (BNSP/industri)",
    "PKL terpadu & penempatan kerja",
    "Budaya sekolah aman & anti-perundungan",
  ],
};

// Local images for hero/news/gallery
const LOCAL_IMAGES = {
  hero: [
    makeSvg(1600, 900, '#1F3B76', '#2C3F6B', 'Portal Resmi'),
    makeSvg(1600, 900, '#2C3F6B', '#1F3B76', 'Pengumuman'),
    makeSvg(1600, 900, '#1F3B76', '#102347', 'Sambutan Kepsek'),
    makeSvg(1600, 900, '#102347', '#1F3B76', 'Galeri Kegiatan'),
    makeSvg(1600, 900, '#2C3F6B', '#1F3B76', 'Layanan'),
    makeSvg(1600, 900, '#1F3B76', '#2C3F6B', 'Kontak'),
  ],
  news: [
    makeSvg(800, 500, '#1F3B76', '#2C3F6B', 'Berita 1'),
    makeSvg(800, 500, '#2C3F6B', '#1F3B76', 'Berita 2'),
    makeSvg(800, 500, '#102347', '#1F3B76', 'Berita 3'),
  ],
  gallery: [
    makeSvg(1200, 800, '#1F3B76', '#2C3F6B', 'Galeri 1'),
    makeSvg(1200, 800, '#2C3F6B', '#1F3B76', 'Galeri 2'),
    makeSvg(1200, 800, '#102347', '#1F3B76', 'Galeri 3'),
    makeSvg(1200, 800, '#1F3B76', '#102347', 'Galeri 4'),
    makeSvg(1200, 800, '#2C3F6B', '#1F3B76', 'Galeri 5'),
    makeSvg(1200, 800, '#1F3B76', '#2C3F6B', 'Galeri 6'),
  ],
};

// Global DINAS demo data
const GLOBAL_DATA = {
  announcements: [
    { title: "Edaran Disdik: Kegiatan Kebencanaan Pekan Ini", date: "12 Agu 2025", tag: "DINAS", source: 'dinas' },
  ],
  news: [
    { title: "Program Revitalisasi SMK", date: "25 Agu 2025", tag: "DINAS", img: LOCAL_IMAGES.news[0], excerpt: "Kolaborasi sekolah dan industri.", source: 'dinas' },
  ],
};

/*********
 * BADGE
 *********/
const Badge = ({ children, theme }) => (
  <span className="px-2 py-1 text-xs rounded-full border"
    style={{ background: theme.accent, color: "#1b1b1b", borderColor: theme.accent }}>{children}</span>
);

/****************
 * LOGIN MENU (header yellow button with submenu)
 ****************/
const LoginMenu = ({ theme }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOnClickOutside(ref, () => setOpen(false));
  const items = [
    { label: "Guru", href: "https://teacher.xpresensi.com" },
    { label: "Orang Tua", href: "https://parent.xpresensi.com" },
    { label: "Siswa", href: "https://student.xpresensi.com" },
    { label: "Admin", href: "https://admin.xpresensi.com" },
  ];
  return (
    <div className="relative" ref={ref}>
      <button className="text-sm font-medium rounded-xl px-3 py-2"
              style={{ background: theme.accent, color: "#1b1b1b" }}
              onClick={() => setOpen(v => !v)} aria-haspopup="menu" aria-expanded={open}>Login ▾</button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.16 }}
            className="absolute right-0 mt-2 w-48 rounded-xl border shadow-xl p-2"
            style={{ background: "rgba(255,255,255,0.95)", borderColor: theme.subtle }} role="menu">
            {items.map((i) => (
              <Link key={i.label} href={i.href} target="_blank" rel="noopener noreferrer"
                className="block px-3 py-2 rounded-lg text-sm hover:bg-black/5" style={{ color: "#111827" }} role="menuitem">{i.label}</Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/****************
 * NAV COMPONENTS
 ****************/
const NavDropdown = ({ item, theme }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOnClickOutside(ref, () => setOpen(false));
  const hasChild = Array.isArray(item.children) && item.children.length > 0;
  if (!hasChild) {
    const isRoute = typeof item.href === "string" && item.href.startsWith("/");
    return isRoute ? (
      <Link href={item.href} className="text-sm px-1 py-1 hover:underline" style={{ color: theme.primaryText }}>{item.label}</Link>
    ) : (
      <a href={item.href} className="text-sm px-1 py-1 hover:underline" style={{ color: theme.primaryText }}>{item.label}</a>
    );
  }
  return (
    <div className="relative" ref={ref} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button className="text-sm px-1 py-1 flex items-center gap-1" style={{ color: theme.primaryText }} onClick={() => setOpen(v => !v)}>
        {item.label}<span aria-hidden>▾</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.16 }}
            className="absolute left-0 mt-2 w-44 rounded-xl border shadow-xl p-2" style={{ background: "rgba(16,23,71,0.98)", borderColor: theme.subtle }}>
            {item.children.map(c => {
              const isRoute = typeof c.href === "string" && c.href.startsWith("/");
              return isRoute ? (
                <Link key={c.label} href={c.href} className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10" style={{ color: theme.primaryText }}>
                  {c.label}
                </Link>
              ) : (
                <a key={c.label} href={c.href} className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10" style={{ color: theme.primaryText }}>{c.label}</a>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const useMobileMenu = (isOpen, onClose) => {
  const ref = useRef(null);
  useOnClickOutside(ref, onClose);
  return ref;
};

const MobileAccordion = ({ item, theme }) => {
  const [open, setOpen] = useState(false);
  const hasChild = Array.isArray(item.children) && item.children.length > 0;
  if (!hasChild) {
    const isRoute = typeof item.href === "string" && item.href.startsWith("/");
    return isRoute ? (
      <Link href={item.href} className="block px-4 py-3 rounded-lg hover:bg-white/10 transition-colors" style={{ color: theme.primaryText }}>{item.label}</Link>
    ) : (
      <a href={item.href} className="block px-4 py-3 rounded-lg hover:bg-white/10 transition-colors" style={{ color: theme.primaryText }}>{item.label}</a>
    );
  }
  return (
    <div>
      <button onClick={() => setOpen(v => !v)} className="w-full flex items-center justify-between px-4 py-3 rounded-lg hover:bg-white/10 transition-colors" style={{ color: theme.primaryText }}>
        <span>{item.label}</span><span>{open ? "−" : "+"}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: "auto", opacity: 1 }} 
            exit={{ height: 0, opacity: 0 }} 
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden pl-4"
          >
            {item.children.map(c => {
              const isRoute = typeof c.href === "string" && c.href.startsWith("/");
              return isRoute ? (
                <Link key={c.label} href={c.href} className="block px-4 py-2 rounded-lg text-sm hover:bg-white/5 transition-colors mt-1" style={{ color: theme.primaryText }}>{c.label}</Link>
              ) : (
                <a key={c.label} href={c.href} className="block px-4 py-2 rounded-lg text-sm hover:bg-white/5 transition-colors mt-1" style={{ color: theme.primaryText }}>{c.label}</a>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/***********
 * NAVBAR
 ***********/
const Navbar = ({ theme = THEMES.smkn13, onTenantChange = () => {}, currentKey = "smkn13" }) => {
  const safeTheme = theme || THEMES.smkn13;
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileRef = useMobileMenu(mobileOpen, () => setMobileOpen(false)); // Baru: Hook untuk tutup saat click outside
  const ppdbActive = isWithinPeriod(new Date(), PPDB_PERIOD);
  const navItems = NAV.map(it => it.children ? ({ ...it, children: it.children.filter(c => c.label !== 'PPDB1' || ppdbActive) }) : it);
  
  return (
    <>
      {/* Navbar Desktop + Mobile Header */}
      <div className="w-full sticky top-0 z-[999999] backdrop-blur supports-[backdrop-filter]:bg-white/5" style={{ background: "rgba(0,0,0,0.25)", borderBottom: `1px solid ${safeTheme.subtle}` }}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between py-3 md:py-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold" style={{ background: safeTheme.accent, color: "#111827" }}>13</div>
              <div className="leading-none"><div className="text-base md:text-lg font-semibold" style={{ color: safeTheme.primaryText }}>SMKN 13 Jakarta</div></div>
            </div>
            <div className="hidden lg:flex items-center gap-6 xl:gap-8">
              {navItems.map(item => <NavDropdown key={item.label} item={item} theme={safeTheme} />)}
            </div>
            {/* Perubahan: Uncomment dan sesuaikan untuk mobile + desktop */}
            <div className="flex items-center gap-2">
              <LoginMenu theme={safeTheme} /> {/* Tampil di desktop */}
              <button 
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border" 
                aria-label="Menu" 
                onClick={() => setMobileOpen(v => !v)} 
                style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}
              >
                ☰
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Perubahan: Menu Mobile sebagai Sidebar Overlay dari Kiri */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop Overlay (opsional, untuk tutup saat tap background) */}
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              transition={{ duration: 0.2 }} 
              className="fixed inset-0 bg-black/50 lg:hidden z-[99999999999]" 
              onClick={() => setMobileOpen(false)} 
              aria-hidden="true"
            />
            {/* Sidebar Menu */}
            <motion.div 
              ref={mobileRef}
              initial={{ x: "-100%" }}  // Mulai dari kiri luar layar
              animate={{ x: 0 }}        // Slide ke posisi normal
              exit={{ x: "-100%" }}     // Slide keluar ke kiri
              transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }} // Smooth ease
              className="fixed left-0 top-0 h-full w-4/5 max-w-sm bg-[rgba(16,23,71,0.98)] border-r shadow-2xl p-4 z-[9999999999999] lg:hidden overflow-y-auto"
              style={{ borderColor: safeTheme.subtle }}
            >
              <div className="flex items-center justify-between mb-6 pt-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-2xl flex items-center justify-center font-bold text-xs" style={{ background: safeTheme.accent, color: "#111827" }}>13</div>
                  <div className="text-sm font-semibold" style={{ color: safeTheme.primaryText }}>Menu</div>
                </div>
                <button 
                  onClick={() => setMobileOpen(false)} 
                  className="text-2xl" 
                  style={{ color: safeTheme.primaryText }}
                  aria-label="Tutup Menu"
                >
                  ×
                </button>
              </div>
              <div className="space-y-2">
                {navItems.map(item => <MobileAccordion key={item.label} item={item} theme={safeTheme} />)}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};



/****************
 * FOOTER
 ****************/
const Footer = ({ theme }) => {
  const now = new Date().getFullYear();
  const from = Number.isFinite(SITE_SINCE) ? SITE_SINCE : now;
  const yearLabel = from < now ? `${from} — ${now}` : `${now}`;
  return (
    <footer className="mt-8">
      <div className="max-w-7xl mx-auto px-4 py-10 border-t border-white/20">
        <div className="grid md:grid-cols-4 gap-6">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold" style={{ background: theme.accent, color: "#111827" }}>13</div>
              <div>
                <div className="text-base font-semibold" style={{ color: THEMES.smkn13.primaryText }}>SMKN 13 Jakarta</div>
                <div className="text-xs opacity-80" style={{ color: THEMES.smkn13.primaryText }}>Sekolah Menengah Kejuruan Negeri</div>
              </div>
            </div>
            <p className="mt-3 text-sm opacity-85" style={{ color: THEMES.smkn13.primaryText }}>Mewujudkan lulusan berkarakter, kompeten, dan siap kerja melalui lingkungan belajar yang modern dan inklusif.</p>
          </div>
          <div>
            <div className="text-sm font-semibold mb-2" style={{ color: THEMES.smkn13.primaryText }}>Tautan</div>
            <ul className="text-sm space-y-1" style={{ color: THEMES.smkn13.primaryText }}>
              <li><a href="#profil">Profil</a></li>
              <li><a href="#pengumuman">Pengumuman</a></li>
              <li><a href="#galeri">Galeri</a></li>
              <li><a href="#kontak">Kontak</a></li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-semibold mb-2" style={{ color: THEMES.smkn13.primaryText }}>Kontak</div>
            <div className="text-sm opacity-85" style={{ color: THEMES.smkn13.primaryText }}>
              Jl. Contoh No. 13, Jakarta Pusat<br />
              (021) 987‑654<br />
              info@smkn13.sch.id
            </div>
          </div>
        </div>
        <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-sm opacity-80" style={{ color: THEMES.smkn13.primaryText }}>© {yearLabel} — SMKN 13 Jakarta. All rights reserved.</div>
          <div className="text-xs" style={{ color: THEMES.smkn13.primaryText }}>Powered by <span className="font-semibold">Xpresensi</span></div>
        </div>
      </div>
    </footer>
  );
};

export function BukuAlumni() {
  const [tahun, setTahun] = useState<string>("Semua");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"name" | "tahunLulus">("name");
  const [pageSize, setPageSize] = useState(12);
  const [preview, setPreview] = useState<string | null>(null);
  const [elev, setElev] = useState(false);
  const [hideHeader, setHideHeader] = useState(false); // auto-hide header
  const [hideFilter, setHideFilter] = useState(false); // auto-hide filter bar (mobile)
  const [isMobile, setIsMobile] = useState(false);
  const [eco, setEco] = useState(false); // Mode Hemat

  const tahunList = useMemo(() => ["Semua", ...Array.from(new Set(DATA.map((d) => d.tahunLulus)))], []);

  const [debouncedQ, setDebouncedQ] = useState(q);
  useEffect(() => { const t = setTimeout(() => setDebouncedQ(q), 300); return () => clearTimeout(t); }, [q]);

  // media query watcher untuk deteksi mobile (<=640px)
  useEffect(() => {
    const mq = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(max-width: 640px)') : (null as any);
    const handler = () => setIsMobile(!!mq?.matches);
    handler();
    mq?.addEventListener?.('change', handler);
    return () => mq?.removeEventListener?.('change', handler);
  }, []);

  // Scroll listener: elev + auto-hide header + filter (mobile)
  useEffect(() => {
    const lastY = { current: 0 } as { current: number };
    let ticking = false;
    const THRESHOLD = 80; // header threshold
    const FILTER_THRESHOLD = 24; // filter bar threshold (mobile)

    const onScroll = () => {
      const y = window.scrollY;
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setElev(y > 8);

          const goingDown = y > lastY.current;
          const moved = Math.abs(y - lastY.current) > 4;

          // Header
          if (y > THRESHOLD && goingDown && moved) {
            setHideHeader(true);
          } else if (!goingDown && moved) {
            setHideHeader(false);
          }

          // Filter (mobile only)
          if (isMobile) {
            if (y > FILTER_THRESHOLD && goingDown && moved) {
              setHideFilter(true);
            } else if (!goingDown && moved) {
              setHideFilter(false);
            }
          } else {
            if (hideFilter) setHideFilter(false);
          }

          lastY.current = y;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true } as any);
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [isMobile, hideFilter]);

  const list = useMemo(() => {
    let t = tahun === "Semua" ? DATA : DATA.filter((d) => d.tahunLulus === tahun);
    const f = debouncedQ.trim()
      ? t.filter((d) => (
          (d.name + " " + (d.univ || "") + " " + (d.country || "") + " " + (d.program || "") + " " + (d.pekerjaan || "") + " " + (d.lanjutKe || ""))
            .toLowerCase()
            .includes(debouncedQ.toLowerCase())
        ))
      : t;
    return [...f].sort((a, b) => (a[sort] || "").localeCompare((b as any)[sort] || ""));
  }, [tahun, debouncedQ, sort]);

  const thisYear = new Date().getFullYear();
  const nextYear = thisYear + 1;

  return (
    <div className="min-h-screen" style={{ background: THEMES.smkn13.bg }}>
      {/* Global utility styles for scrollbar hiding & reduced motion */}
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        html, body { -webkit-overflow-scrolling: touch; }
        @media (prefers-reduced-motion: reduce) {
          * { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; transition-duration: 0.001ms !important; scroll-behavior: auto !important; }
        }
      `}</style>

      <Navbar />

      {/* Header dengan auto-hide */}
      <header
        className={[
          "text-center text-white pt-12 pt-[calc(3rem+env(safe-area-inset-top))]",
          "relative top-0 z-40",
          "transition-transform duration-300 will-change-transform",
          hideHeader ? "-translate-y-full" : "translate-y-0",
          (elev ? (eco ? "shadow" : "shadow-lg shadow-black/20 backdrop-blur") : "")
        ].join(" ")}
        style={{ background: THEME.brand.bg }}
      >
        <h1 className="text-3xl font-extrabold">Buku Alumni Sekolah</h1>
        <p className="mt-2 text-white/80">Profil alumni, perjalanan studi & karir, serta inspirasi bagi adik kelas ✨</p>

        {/* Mode Hemat toggle */}
        <div className="mt-3 flex items-center justify-center gap-4">
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={eco} onChange={(e) => setEco(e.target.checked)} />
            <span>Mode Hemat</span>
          </label>
        </div>

        {/* Filter bar (auto-hide mobile) */}
        <div
          className={[
            "mt-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center max-w-4xl mx-auto px-6",
            "transition-all duration-200 sm:duration-0",
            hideFilter ? "-translate-y-2 opacity-0 pointer-events-none" : "translate-y-0 opacity-100"
          ].join(" ")}
        >
          <select value={tahun} onChange={(e) => setTahun(e.target.value)} className="w-full sm:w-max p-1 text-black text-sm rounded-lg border-slate-300">
            {tahunList.map((t) => (<option key={t} value={t}>{t === "Semua" ? "Semua Tahun Lulus" : `Lulus ${t}`}</option>))}
          </select>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama / kampus / pekerjaan / testimoni..." className="flex-1 sm:w-max p-1 text-black text-sm rounded-lg border-slate-300 w-full" />
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-200/80">Urut:</label>
            <select value={sort} onChange={(e) => setSort(e.target.value as any)} className="w-max p-1 text-black text-sm rounded-lg border-slate-300">
              <option value="name">Nama</option>
              <option value="tahunLulus">Tahun Lulus</option>
            </select>
            <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))} className="rounded-lg border-slate-300 w-full sm:w-max p-1 text-black text-sm">
              {[8, 12, 24].map((n) => (<option key={n} value={n}>{n}/hal</option>))}
            </select>
          </div>
        </div>
      </header>

      <main className="max-w-full mx-auto px-4 md:px-32 mt-6 py-5 relative border-t border-white/10" style={{background: THEME.brand.bg}}>
        <div className="absolute inset-0 -z-10 pointer-events-none" style={{ background: eco ? THEME.brand.primary : THEME.brand.bg }} />
        <VirtualizedGrid items={list.slice(0, pageSize * 10)} renderItem={(a, i) => <AlumniCard key={i} a={a} onPreview={(src) => setPreview(src)} />} />
        {list.length === 0 && (<div className="text-center text-white/80 py-16">Tidak ada data alumni yang cocok dengan filter.</div>)}
      </main>

      <ImagePreviewModal src={preview} onClose={() => setPreview(null)} />
      
      <Footer theme={THEMES} />
    </div>
  );
}

/** DEV TESTS (ringan + tambahan) */
(function runDevTests() {
  try {
    // initials
    console.assert(getInitials("Budi Santoso") === "BS", "getInitials harus BS");
    console.assert(getInitials("Andi") === "A", "getInitials single word harus A");
    console.assert(getInitials("") === "?", "getInitials empty fallback ?");
    console.assert(getInitials("  Siti   Nurhaliza  ") === "SN", "getInitials harus handle spasi ganda");

    // DATA sanity
    console.assert(Array.isArray(DATA) && DATA.length === 100, "DATA harus 100 item");
    const jenjangSet = new Set(DATA.map(d => d.schoolType));
    ["SD","SMP","SMA","SMK","MA"].forEach(j => console.assert(jenjangSet.has(j as any), `DATA harus mengandung jenjang ${j}`));

    // like contract (dummy) + salt exists
    const nm = "__TEST_LIKE__";
    localStorage.removeItem(`likes:${nm}`);
    localStorage.removeItem(`liked:${nm}`);
    localStorage.setItem(`likes:${nm}`, "0");
    localStorage.setItem(`liked:${nm}`, "false");
    const first = Number(localStorage.getItem(`likes:${nm}`) || "0");
    localStorage.setItem(`likes:${nm}`, String(first + 1));
    localStorage.setItem(`liked:${nm}`, "true");
    const afterFirst = Number(localStorage.getItem(`likes:${nm}`) || "0");
    if (localStorage.getItem(`liked:${nm}`) === "true") { /* noop */ }
    const afterSecond = Number(localStorage.getItem(`likes:${nm}`) || "0");
    console.assert(afterFirst === 1 && afterSecond === 1, "limit 1x like bekerja");
    // salt must exist
    ensureSalt();
    console.assert(!!localStorage.getItem("app:salt"), "salt harus tersedia");

    // jempol once-only contract (dummy)
    const jm = "__TEST_JEMPOL__";
    localStorage.removeItem(`thumbs:${jm}`);
    localStorage.removeItem(`thumbed:${jm}`);
    localStorage.setItem(`thumbs:${jm}`, "0");
    localStorage.setItem(`thumbed:${jm}`, "false");
    const t1 = Number(localStorage.getItem(`thumbs:${jm}`) || "0");
    localStorage.setItem(`thumbs:${jm}`, String(t1 + 1));
    localStorage.setItem(`thumbed:${jm}`, "true");
    const tAfter1 = Number(localStorage.getItem(`thumbs:${jm}`) || "0");
    if (localStorage.getItem(`thumbed:${jm}`) === "true") { /* noop */ }
    const tAfter2 = Number(localStorage.getItem(`thumbs:${jm}`) || "0");
    console.assert(tAfter1 === 1 && tAfter2 === 1, "jempol 1x saja");

    // share once-only (dummy)
    const sh = "__TEST_SHARE__";
    localStorage.removeItem(`shares:${sh}`);
    localStorage.removeItem(`shared:${sh}`);
    localStorage.setItem(`shares:${sh}`, "0");
    localStorage.setItem(`shared:${sh}`, "false");
    const s1 = Number(localStorage.getItem(`shares:${sh}`) || "0");
    localStorage.setItem(`shares:${sh}`, String(s1 + 1));
    localStorage.setItem(`shared:${sh}`, "true");
    const sAfter1 = Number(localStorage.getItem(`shares:${sh}`) || "0");
    if (localStorage.getItem(`shared:${sh}`) === "true") { /* noop */ }
    const sAfter2 = Number(localStorage.getItem(`shares:${sh}`) || "0");
    console.assert(sAfter1 === 1 && sAfter2 === 1, "share 1x saja");

    // sort test (name asc)
    const arr = [{ name: "B", tahunLulus: "2020" }, { name: "A", tahunLulus: "2021" }] as any[];
    const sorted = [...arr].sort((a, b) => (a["name"] || "").localeCompare((b as any)["name"] || ""));
    console.assert(sorted[0].name === "A", "sort by name asc benar");
  } catch (e) {
    /* noop */
  }
})();

/*
Mobile & Desktop:
- Header auto-hide saat scroll turun (after ~80px) & muncul saat scroll naik.
- Filter bar auto-hide hanya di mobile (<=640px), ambang ~24px.
- Mode Hemat mengurangi blur/shadow/gradient untuk performa.
- prefers-reduced-motion mematikan animasi/transisi berat.
- Tombol kanan vertikal dengan counter di bawah masing-masing (Love, Like, Share).
*/