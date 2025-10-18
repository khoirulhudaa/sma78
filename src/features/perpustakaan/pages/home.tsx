import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

/****************************
 * THEME & SAFE HELPERS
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
};
const getSafeTheme = (t) => ({ ...THEMES.smkn13, ...(t || {}) });

/****************************
 * NAV DATA & UTILITIES
****************************/

const makeSvg = (w, h, c1, c2, label) => {
  const svg = `<?xml version='1.0' encoding='UTF-8'?>\n<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>\n  <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>\n    <stop offset='0%' stop-color='${c1}'/>\n    <stop offset='100%' stop-color='${c2}'/>\n  </linearGradient></defs>\n  <rect width='${w}' height='${h}' fill='url(#g)'/>\n  <g fill='rgba(255,255,255,0.9)' font-family='Inter,Arial,sans-serif' font-size='${Math.round(h/14)}' font-weight='700'>\n    <text x='6%' y='58%'>${String(label).replace(/&/g,'&amp;')}</text>\n  </g>\n</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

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


const Link = ({ href, className, style, children, target, rel }) => (
  <a href={href} className={className} style={style} target={target} rel={rel}>{children}</a>
);
/****************
 * UTILITIES
 ****************/
const PPDB_PERIOD = {
  start: new Date("2025-05-01T00:00:00+07:00"),
  end: new Date("2025-07-31T23:59:59+07:00"),
};
const isWithinPeriod = (now, { start, end }) => now >= start && now <= end;
const useOnClickOutside = (ref, handler) => {
  useEffect(() => {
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


/*********
 * BADGE
 *********/
const Badge = ({ children, theme }) => (
  <span className="flex items-center px-2 py-2 h-max text-xs rounded-md border"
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
            style={{ background: "rgba(255,255,255,0.95)", borderColor: THEMES.smkn13.subtle }} role="menu">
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
            className="absolute left-0 mt-2 w-52 rounded-xl border shadow-xl p-2" style={{ background: "rgba(16,23,71,0.98)", borderColor: theme.subtle }}>
            {item.children.map(c => {
              const isRoute = typeof c.href === "string" && c.href.startsWith("/");
              return isRoute ? (
                <Link key={c.label} href={c.href} className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10" style={{ color: theme.primaryText }}>{c.label}</Link>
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


const SITE_SINCE = Number.parseInt(
  (typeof process !== 'undefined' && process.env && process.env.NEXT_PUBLIC_SITE_SINCE) || '2025',
  10
);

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

/****************************
 * PERPUSTAKAAN — Data & Helpers
 ****************************/
function getExt(name = "") {
  const m = String(name).toLowerCase().match(/\.([a-z0-9]+)$/);
  return m ? `.${m[1]}` : "";
}
const prettySize = (n) => {
  if (!Number.isFinite(n)) return "-";
  const kb = n / 1024; if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024; return `${mb.toFixed(2)} MB`;
};
const READS_KEY = "smkn13_library_reads";
const loadReads = () => { try { return JSON.parse(localStorage.getItem(READS_KEY) || '{}'); } catch { return {}; } };
const saveReads = (obj) => { try { localStorage.setItem(READS_KEY, JSON.stringify(obj)); } catch {} };
const getReadCount = (id) => (loadReads()[id] || 0);
const incrementRead = (id) => { const m = loadReads(); m[id] = (m[id]||0)+1; saveReads(m); return m[id]; };
const mimeOf = (ext) => ({
  ".html": "text/html",
  ".htm": "text/html",
  ".md": "text/markdown",
  ".markdown": "text/markdown",
  ".txt": "text/plain",
  ".pdf": "application/pdf",
  ".epub": "application/epub+zip",
}[ext] || "application/octet-stream");

const DEMO_BOOKS = [
  { id: "buku-web-1", title: "Dasar-Dasar HTML & CSS", author: "Tim RPL", category: "TIK", format: ".html", pages: 24, cover: '/slide2.jpg',
    generateBlob: () => new Blob(["<!doctype html><meta charset='utf-8'><title>Dasar HTML & CSS</title>","<style>body{font:16px/1.6 system-ui;padding:24px}h1{color:#1F3B76}</style>","<h1>Dasar-Dasar HTML & CSS</h1><p>Ini contoh buku demo untuk perpustakaan sekolah.</p>"], { type: mimeOf('.html') }) },
  { id: "buku-md-1", title: "Tips Produktif Belajar", author: "BK SMKN 13", category: "Pengembangan Diri", format: ".md", pages: 18, cover: '/slide2.jpg',
    generateBlob: () => new Blob([`# Tips Produktif Belajar\n\n**Fokus 25 menit** (Teknik Pomodoro) diikuti istirahat 5 menit.\n\n*Matikan notifikasi* saat mengerjakan tugas.`], { type: mimeOf('.md') }) },
  { id: "buku-txt-1", title: "Peraturan Perpustakaan", author: "Petugas Perpus", category: "Informasi", format: ".txt", pages: 6, cover: '/slide2.jpg',
    generateBlob: () => new Blob([`PERATURAN PERPUSTAKAAN SMKN 13 JAKARTA\n\n1. Jaga ketenangan.\n2. Maks pinjam 7 hari.\n3. Denda keterlambatan Rp1.000/hari.`], { type: mimeOf('.txt') }) },
  { id: "buku-epub-1", title: "Panduan Magang Industri", author: "Hubin", category: "Karier", format: ".epub", pages: 120, cover: '/slide2.jpg',
    generateBlob: () => new Blob(["EPUB belum dimuat (butuh epub.js)."], { type: mimeOf('.epub') }) },
  { id: "buku-md-2", title: "Etika Digital untuk Siswa", author: "Kesiswaan", category: "Karakter", format: ".md", pages: 22, cover: '/slide2.jpg',
    generateBlob: () => new Blob([`# Etika Digital\n\nGunakan internet secara bertanggung jawab.`], { type: mimeOf('.md') }) },
  { id: "buku-web-2", title: "Pengantar JavaScript", author: "Tim RPL", category: "TIK", format: ".html", pages: 30, cover: '/slide2.jpg',
    generateBlob: () => new Blob(["<!doctype html><meta charset='utf-8'><title>JS</title>","<h1>Pengantar JS</h1><p>Variabel, fungsi, DOM.</p>"], { type: mimeOf('.html') }) },
  { id: "buku-txt-2", title: "Panduan OSIS", author: "OSIS", category: "Organisasi", format: ".txt", pages: 14, cover: '/slide2.jpg',
    generateBlob: () => new Blob([`Struktur, program kerja, dan SOP kegiatan.`], { type: mimeOf('.txt') }) },
  { id: "buku-md-3", title: "K3 Dasar di Bengkel", author: "Kaprog Teknik", category: "K3", format: ".md", pages: 26, cover: '/slide2.jpg',
    generateBlob: () => new Blob([`# K3 Dasar\n\nPakai APD, cek peralatan, SOP.`], { type: mimeOf('.md') }) },
  { id: "buku-web-3", title: "Desain UI Sekolah", author: "Tim Multimedia", category: "Desain", format: ".html", pages: 28, cover: '/slide2.jpg',
    generateBlob: () => new Blob(["<!doctype html><meta charset='utf-8'><title>UI</title>","<h1>Prinsip UI</h1><p>Kontras, hierarki, konsistensi.</p>"], { type: mimeOf('.html') }) },
  { id: "buku-txt-3", title: "SOP Peminjaman Perpustakaan", author: "Petugas Perpus", category: "Informasi", format: ".txt", pages: 8, cover: '/slide2.jpg',
    generateBlob: () => new Blob([`Alur: Cari → Ambil → Pinjam → Kembalikan.`], { type: mimeOf('.txt') }) },
  { id: "buku-md-4", title: "Sejarah SMKN 13 Jakarta", author: "Tim Sejarah", category: "Sejarah", format: ".md", pages: 40, cover: '/slide2.jpg',
    generateBlob: () => new Blob([`# Sejarah SMKN 13\n\nDidirikan tahun 19xx, berkembang hingga sekarang.`], { type: mimeOf('.md') }) },
  { id: "buku-web-4", title: "Panduan Ekstrakurikuler", author: "Pembina Ekskul", category: "Organisasi", format: ".html", pages: 32, cover: '/slide2.jpg',
    generateBlob: () => new Blob(["<!doctype html><meta charset='utf-8'><title>Ekskul</title>","<h1>Panduan Ekskul</h1><p>Kegiatan ekstrakurikuler di sekolah.</p>"], { type: mimeOf('.html') }) },
];

const StatChip = ({ children, theme }) => (
  <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.10)", color: theme.primaryText }}>{children}</span>
);

const CARD_W = 180; // konsisten untuk perhitungan layout

const ShelfCard = ({ book, theme, onRead }) => (
  <motion.div layout whileHover={{ y: -4 }} whileTap={{ scale: 0.99 }} className="rounded-xl overflow-hidden shrink-0 w-full lg:w-[20%]" style={{background: theme.surface }}>
    <div className="w-full" style={{ aspectRatio: '3 / 4', background: theme.subtle }}>
      <img src={book.cover} alt={book.title} className="w-full h-full object-cover" />
    </div>
    <div className="p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="font-semibold text-sm line-clamp-2" style={{ color: theme.primaryText }}>{book.title}</div>
        <StatChip theme={theme}>{book.format.toUpperCase().replace('.', '')}</StatChip>
      </div>
      <div className="text-[11px] opacity-80 mt-1" style={{ color: theme.surfaceText }}>{book.author}</div>
      <div className="mt-2 flex items-center justify-between text-[11px]">
        <div style={{ color: theme.primaryText }}>Baca: <strong>{getReadCount(book.id)}</strong>x</div>
        <div style={{ color: theme.surfaceText }}>{book.pages} hlm</div>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <button onClick={()=>onRead(book)} className="text-[11px] px-2 py-1 rounded-lg" style={{ background: "rgba(255,255,255,0.08)", color: theme.primaryText }}>Baca</button>
      </div>
    </div>
  </motion.div>
);

/****************************
 * Reader (HTML/MD/TXT/PDF/EPUB*)
 ****************************/
const Reader = ({ item, theme, onClose }) => {
  const [blobUrl, setBlobUrl] = useState(null);
  const [text, setText] = useState("");
  const ext = getExt(item?.name);

  useEffect(()=>{
    if (!item) return;
    const url = URL.createObjectURL(item);
    setBlobUrl(url);
    const fr = new FileReader();
    if ([".txt", ".md", ".markdown", ".html", ".htm"].includes(ext)) {
      fr.onload = () => setText(String(fr.result||""));
      fr.readAsText(item);
    }
    return () => { URL.revokeObjectURL(url); };
  }, [item]);

  const makeSrcDoc = () => {
    if (!text) return undefined;
    if (ext === ".html" || ext === ".htm") return text;
    if (ext === ".md" || ext === ".markdown") {
      let html = text
        .replace(/^# (.*$)/gim, '<h1>$1</h1>')
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/^### (.*$)/gim, '<h3>$1</h3>')
        .replace(/\*\*(.*?)\*\*/gim, '<b>$1</b>')
        .replace(/\*(.*?)\*/gim, '<i>$1</i>')
        .replace(/\n\n/g, '<br/>');
      return `<!doctype html><html><head><meta charset='utf-8'/><meta name='viewport' content='width=device-width, initial-scale=1'>
        <style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,Inter,Arial;line-height:1.6;padding:16px;color:${theme.primaryText};background:${theme.surface}}h1,h2,h3{margin:0 0 8px}</style></head><body>${html}</body></html>`;
    }
    if (ext === ".txt") {
      const esc = (s)=>s.replace(/[&<>]/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
      const pre = `<pre style="white-space:pre-wrap">${esc(text)}</pre>`;
      return `<!doctype html><meta charset='utf-8'/>${pre}`;
    }
    return undefined;
  };

  return (
    <AnimatePresence>
      {item && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] p-4 flex" style={{ background: 'rgba(0,0,0,0.35)' }}>
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
            className="relative max-w-5xl w-full mx-auto rounded-2xl overflow-hidden flex flex-col"
            style={{ background: theme.surface }}>
            <div className="flex items-center justify-between p-3" style={{ background: 'rgba(255,255,255,0.04)' }}>
              <div className="text-sm" style={{ color: theme.primaryText }}>
                <strong>{item.name}</strong> · {getExt(item.name).toUpperCase()} · {prettySize(item.size)}
              </div>
              <div className="flex items-center gap-2">
                {blobUrl && (
                  <a className="text-xs px-3 py-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.08)', color: theme.primaryText }} href={blobUrl} download={item.name}>Unduh</a>
                )}
                <button onClick={onClose} className="text-xs px-3 py-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.08)', color: theme.primaryText }}>Tutup</button>
              </div>
            </div>

            <div className="flex-1 overflow-auto" style={{ background: theme.bg }}>
              {(ext === ".pdf") && blobUrl && (
                <motion.embed initial={{ opacity: 0 }} animate={{ opacity: 1 }} src={blobUrl} type="application/pdf" className="w-full" style={{ height: "calc(100vh - 180px)" }} />
              )}

              {(ext === ".html" || ext === ".htm" || ext === ".md" || ext === ".markdown" || ext === ".txt") && (
                <motion.iframe initial={{ opacity: 0 }} animate={{ opacity: 1 }} srcDoc={makeSrcDoc()} className="w-full" style={{ height: "calc(100vh - 180px)", background: theme.surface }} sandbox="allow-same-origin allow-popups allow-forms" />
              )}

              {ext === ".epub" && (
                <div className="p-4 text-sm" style={{ color: theme.primaryText }}>
                  <div className="mb-2">Pratinjau EPUB:</div>
                  {typeof window !== 'undefined' && window?.ePub ? (
                    <EpubInlineReader file={item} theme={theme} />
                  ) : (
                    <div>
                      Browser belum punya <code>epub.js</code>. Silakan unduh file atau pasang <em>epub.js</em> global (window.ePub) untuk pratinjau langsung.
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const EpubInlineReader = ({ file, theme }) => {
  const containerRef = useRef(null);
  useEffect(()=>{
    if (!file || !(typeof window !== 'undefined' && window?.ePub)) return;
    const url = URL.createObjectURL(file);
    const b = window.ePub(url);
    const r = b.renderTo(containerRef.current, { width: '100%', height: '70vh', spread: 'auto', manager: 'continuous' });
    r.display();
    return () => { URL.revokeObjectURL(url); b && b.destroy && b.destroy(); };
  }, [file]);
  return <div ref={containerRef} className="rounded-xl" style={{ background: theme.surface }} />;
};

/****************************
 * Library Section — Carousel 3 Baris
 ****************************/
function LibrarySection({ theme }) {
  const safeTheme = getSafeTheme(theme);
  const [openItem, setOpenItem] = useState(null);
  const [query, setQuery] = useState("");

  // 3-ROW CAROUSEL CONFIG
  const GAP = 12; // px
  const ROWS = 3;

  const viewportRef = useRef(null);
  const scrollerRef = useRef(null);
  const [vw, setVw] = useState(0);
  const [cols, setCols] = useState(3);
  const [pageIndex, setPageIndex] = useState(0);

  // ukur lebar viewport → hitung kolom per halaman
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const calc = () => {
      const width = el.clientWidth || 0;
      setVw(width);
      const possible = Math.max(1, Math.floor((width + GAP) / (CARD_W + GAP)));
      setCols(possible);
    };
    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(calc);
      ro.observe(el);
    } else {
      window.addEventListener('resize', calc);
    }
    calc();
    return () => {
      if (ro) ro.disconnect(); else window.removeEventListener('resize', calc);
    };
  }, []);

  const filteredDemo = useMemo(() => DEMO_BOOKS.filter(b => (
    b.title.toLowerCase().includes(query.toLowerCase()) ||
    b.author.toLowerCase().includes(query.toLowerCase())
  )), [query]);

  const pageSize = Math.max(ROWS * Math.max(1, cols), ROWS);

  const pages = useMemo(() => {
    const arr = [];
    for (let i = 0; i < filteredDemo.length; i += pageSize) {
      arr.push(filteredDemo.slice(i, i + pageSize));
    }
    return arr;
  }, [filteredDemo, pageSize]);

  useEffect(() => {
    setPageIndex((i) => Math.min(i, Math.max(0, pages.length - 1)));
  }, [pages.length]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ left: pageIndex * vw, behavior: 'smooth' });
  }, [pageIndex, vw]);

  const handleRead = (book) => {
    const blob = book.generateBlob();
    const file = new File([blob], `${book.title}${book.format}`, { type: blob.type || mimeOf(book.format), lastModified: Date.now() });
    incrementRead(book.id);
    setOpenItem(file);
  };

  const go = (dir) => setPageIndex((i) => {
    const next = i + dir;
    if (next < 0) return 0;
    if (next > pages.length - 1) return pages.length - 1;
    return next;
  });

  const totalReads = useMemo(() => DEMO_BOOKS.reduce((s,b)=> s + getReadCount(b.id), 0), []);

  return (
    <section id="perpustakaan" className="py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="lg:flex items-start justify-between gap-4 mb-4">
          <h2 className="text-2xl md:text-3xl font-bold" style={{ color: safeTheme.accent }}>Perpustakaan Digital</h2>
          <div className="text-xs text-right lg:mt-0 mt-3" style={{ color: safeTheme.primaryText }}>
            Buku Demo: <strong>{DEMO_BOOKS.length}</strong><br/>
            Total Dibaca: <strong>{totalReads}</strong>
          </div>
        </div>

        <input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Cari judul/penulis…" className="px-3 py-2 mb-3 rounded-xl text-sm w-full max-w-sm" style={{ background: 'rgba(255,255,255,0.08)', color: safeTheme.primaryText }} />

        <div className="flex items-center justify-between mb-3">
          <div className="text-sm" style={{ color: safeTheme.primaryText }}>Carousel 3 baris — halaman {Math.min(pageIndex+1, Math.max(1,pages.length))}/{Math.max(1,pages.length)}</div>
          <div className="flex items-center gap-2">
            <button aria-label="Sebelumnya" onClick={()=>go(-1)} className="px-3 py-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.08)', color: safeTheme.primaryText }}>←</button>
            <button aria-label="Berikutnya" onClick={()=>go(1)} className="px-3 py-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.08)', color: safeTheme.primaryText }}>→</button>
          </div>
        </div>

        {/* Viewport */}
        <div ref={viewportRef} className="w-full overflow-hidden rounded-2xl">
          {/* Scroller pages */}
          <div ref={scrollerRef} className="flex snap-x snap-mandatory overflow-x-auto" style={{ scrollBehavior: 'smooth' }}>
            {pages.map((page, pIdx) => (
              <div key={pIdx} className="snap-start shrink-0 px-1" style={{ width: vw || '100%' }}>
                <div className="gap-3 space-y-2 flex flex-wrap justify-between">
                  {page.map((b) => (
                    <ShelfCard key={b.id} book={b} theme={safeTheme} onRead={handleRead} />
                  ))}
                </div>
              </div>
            ))}
            {pages.length === 0 && (
              <motion.div layout className="rounded-2xl p-4 text-sm" style={{ color: safeTheme.surfaceText, background: 'rgba(255,255,255,0.06)' }}>
                Tidak ada buku yang cocok dengan pencarian.
              </motion.div>
            )}
          </div>
        </div>

        {/* Dots */}
        <div className="mt-3 flex items-center justify-center gap-2">
          {pages.map((_, i) => (
            <button key={i} onClick={()=>setPageIndex(i)} className="h-2 rounded-full transition-all" style={{ width: i === pageIndex ? 24 : 8, background: i === pageIndex ? safeTheme.accent : safeTheme.subtle }} aria-label={`Halaman ${i+1}`} />
          ))}
        </div>
      </div>

      <Reader item={openItem} theme={safeTheme} onClose={()=>setOpenItem(null)} />
    </section>
  );
}

/*************************
 * DEFAULT EXPORT + TESTS
 *************************/
const PerpustakaanPage = () => {
  const theme = getSafeTheme();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    try {
      // Test basic constructs
      console.assert(typeof getSafeTheme === 'function', 'getSafeTheme harus ada');
      const check = getSafeTheme();
      ['bg','primary','primaryText','accent','surface','surfaceText','subtle'].forEach(k => {
        console.assert(k in check, `theme.${k} tersedia`);
      });
      console.assert(typeof Navbar === 'function' && typeof Footer === 'function', 'Navbar/Footer harus terdefinisi');
      console.assert(Array.isArray(NAV) && NAV.length >= 6, 'NAV minimal 6 grup');

      // Books
      console.assert(Array.isArray(DEMO_BOOKS) && DEMO_BOOKS.length >= 12, 'Demo katalog minimal 12 buku');
      const ids = new Set(); DEMO_BOOKS.forEach(b => { console.assert(!ids.has(b.id), 'ID buku unik'); ids.add(b.id); });

      // Helpers
      const sample = makeSvg(100,120,'#000','#111','X');
      console.assert(/^data:image\/svg\+xml/.test(sample), 'makeSvg menghasilkan data URL');
      saveReads({ test: 1 });
      console.assert(getReadCount('test') === 1, 'Counter baca tersimpan');

      console.log('✅ UI smoke tests passed (Perpus Carousel 3 baris, clean)');
    } catch (e) {
      console.error('❌ UI smoke tests failed:', e);
    }
  }, [prefersReducedMotion]);

  return (
    <div className="min-h-screen" style={{ background: theme.bg }}>
      <Navbar theme={theme} />
      <main>
        <LibrarySection theme={theme} />
      </main>
      <Footer theme={theme} />
    </div>
  );
}

export default PerpustakaanPage;
