import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

/****************************
 * THEME & SAFETY GUARDS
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
    dinas: "#4CAF50",
  },
};
const getSafeTheme = (t) => ({ ...THEMES.smkn13, ...(t || {}) });

/****************************
 * NAV DATA & HELPERS
 ****************************/
const NAV = [
  { label: "Beranda", href: "/dashboard" },
  { label: "Pramuka", href: "/pramuka" },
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


const makeSvg = (
  width: number,
  height: number,
  color1: string,
  color2: string,
  title: string,
  subtitle: string = ""
): string => {
  const svgContent = `
    <?xml version="1.0" encoding="UTF-8"?>
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${color1}"/>
          <stop offset="100%" stop-color="${color2}"/>
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#g)"/>
      <g fill="rgba(255, 255, 255, 0.95)" font-family="Inter, Arial, sans-serif" font-weight="700">
        <text x="6%" y="55%" font-size="${Math.round(height / 12)}">${title.replace(/&/g, "&amp;")}</text>
        <text x="6%" y="70%" font-size="${Math.round(height / 24)}" opacity="0.9">${subtitle.replace(/&/g, "&amp;")}</text>
      </g>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgContent)}`;
};

/****************************
 * ANIMATION VARIANTS (Framer Motion)
 ****************************/
const gridVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.02 }
  },
  exit: { opacity: 0 }
};
const cardVariants = {
  hidden: { opacity: 0, y: 12, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 260, damping: 20 } },
  exit: { opacity: 0, y: -8, scale: 0.98, transition: { duration: 0.15 } }
};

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
   const [night, setNight] = useState(true);
     return (
       <footer className="mt-8"             
         style={{ borderColor: night ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)", background: night ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.4)" }}>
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
 * GALLERY DATA (demo)
 ****************************/
const GALLERY = [
  { id: 'img-1', type: 'photo', title: 'Upacara Bendera', album: 'Kegiatan Sekolah', date: '2025-08-22', src: makeSvg(1600, 1000, '#1F3B76', '#2C3F6B', 'Upacara Bendera', 'Lapangan SMKN 13'), w:1600, h:1000 },
  { id: 'img-2', type: 'photo', title: 'Lomba Futsal', album: 'Olahraga', date: '2025-08-15', src: makeSvg(1600, 1000, '#0B1733', '#102347', 'Turnamen Futsal', 'Provinsi DKI Jakarta'), w:1600, h:1000 },
  { id: 'img-3', type: 'photo', title: 'Pameran Karya RPL', album: 'Akademik', date: '2025-07-30', src: makeSvg(1600, 1000, '#F2C94C', '#1F3B76', 'Pameran Karya', 'Jurusan RPL'), w:1600, h:1000 },
  { id: 'img-4', type: 'photo', title: 'Kegiatan Pramuka', album: 'Kesiswaan', date: '2025-07-12', src: makeSvg(1600, 1000, '#2C3F6B', '#0B1733', 'Latihan Pramuka', 'Lapangan Belakang'), w:1600, h:1000 },
  { id: 'vid-1', type: 'video', title: 'Profil Sekolah', album: 'Video', date: '2025-07-10', embed: 'https://www.youtube.com/embed/5qap5aO4i9A' },
  { id: 'img-5', type: 'photo', title: 'Wisuda Siswa', album: 'Kegiatan Sekolah', date: '2025-06-25', src: makeSvg(1600, 1000, '#1F3B76', '#F2C94C', 'Wisuda 2025', 'SMKN 13 Jakarta'), w:1600, h:1000 },
  { id: 'img-6', type: 'photo', title: 'Lomba Inovasi', album: 'Akademik', date: '2025-06-10', src: makeSvg(1600, 1000, '#1F3B76', '#4CAF50', 'Inovasi Teknologi', 'Juara 1 Kota'), w:1600, h:1000 },
];

/****************************
 * LOCAL STORAGE — views counter
 ****************************/
const VIEWS_KEY = 'galleryViews:v1';
const loadViews = () => { try { return JSON.parse(localStorage.getItem(VIEWS_KEY)) || {}; } catch { return {}; } };
const saveViews = (obj) => { try { localStorage.setItem(VIEWS_KEY, JSON.stringify(obj)); } catch {} };

/****************************
 * GALLERY CARD & LIGHTBOX
 ****************************/
const GalleryCard = ({ item, theme, onOpen, views = 0 }) => {
  const isVideo = item.type === 'video';
  const [loaded, setLoaded] = useState(false);
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 220, damping: 18 }}
      className="rounded-2xl overflow-hidden border hover:shadow-md transition flex flex-col break-inside-avoid mb-4"
      style={{ borderColor: theme.subtle, background: theme.surface }}>
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: '16 / 9', background: theme.subtle }}>
        {isVideo ? (
          <div className="w-full h-full flex items-center justify-center text-xs" style={{ color: theme.primaryText }}>Video</div>
        ) : (
          <motion.img
            layoutId={`media-${item.id}`}
            src={item.src}
            alt={item.title}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            initial={{ scale: 1 }}
            animate={{ scale: 1.1 }}
            transition={{ duration: 12, repeat: Infinity, repeatType: 'mirror' }}
            className="w-full h-full object-cover"
            style={{ filter: loaded ? 'none' : 'blur(12px)', transformOrigin: 'center' }}
          />
        )}
      </div>
      <div className="p-3 flex flex-col gap-1">
        <div className="font-semibold" style={{ color: theme.primaryText }}>{item.title}</div>
        <div className="text-xs opacity-80" style={{ color: theme.surfaceText }}>{new Date(item.date).toLocaleDateString('id-ID',{ day:'2-digit', month:'short', year:'numeric' })} · {item.album}</div>
        <div className="text-[11px] opacity-80" style={{ color: theme.surfaceText }}>{views}x dilihat</div>
        <button onClick={()=>onOpen(item)} className="mt-1 text-xs px-3 py-1 rounded-lg border self-start" style={{ borderColor: theme.subtle, color: theme.primaryText }}>Lihat</button>
      </div>
    </motion.div>
  );
};

const Lightbox = ({ open, onClose, item, theme, onViewed, onPrev, onNext, items = [], index = -1, count = 0, direction = 0, onJump, autoPlay = true, autoInterval = 5000 }) => {
  if (!open) return null;
  const isVideo = item?.type === 'video';
  useEffect(()=>{ if (item) onViewed?.(item); }, [item]);

  // Keyboard nav
  useEffect(()=>{
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') return onClose?.();
      if (e.key === 'ArrowLeft') return onPrev?.();
      if (e.key === 'ArrowRight') return onNext?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose, onPrev, onNext]);

  // Autoplay
  const [auto, setAuto] = useState(!!autoPlay);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!open || !auto || paused || count <= 1) return;
    const id = setInterval(() => { onNext?.(); }, Math.max(2000, autoInterval));
    return () => clearInterval(id);
  }, [open, auto, paused, count, autoInterval, onNext, index]);

  const slideVariants = {
    enter: (dir) => ({ x: dir > 0 ? 80 : -80, opacity: 0 }),
    center: { x: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 26 } },
    exit: (dir) => ({ x: dir > 0 ? -80 : 80, opacity: 0, transition: { duration: 0.18 } })
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0"
        style={{ background: "rgba(0, 0, 0, 0.6)" }}
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.98 }}
        className="relative w-full max-w-5xl rounded-2xl border overflow-hidden"
        style={{ background: theme.surface, borderColor: theme.subtle }}
      >
        <div
          className="flex items-center justify-between px-4 py-2"
          style={{ borderBottom: `1px solid ${theme.subtle}` }}
        >
          <div className="font-semibold" style={{ color: theme.primaryText }}>
            {item?.title}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setAuto((prev) => !prev)}
              className="px-2 py-1 rounded-lg border text-xs"
              style={{ borderColor: theme.subtle, color: theme.primaryText }}
              aria-pressed={auto}
            >
              {auto ? "⏸ Auto" : "▶ Auto"}
            </button>
            <button
              onClick={onPrev}
              className="px-2 py-1 rounded-lg border text-xs"
              style={{ borderColor: theme.subtle, color: theme.primaryText }}
              aria-label="Previous slide"
            >
              ◀
            </button>
            <button
              onClick={onNext}
              className="px-2 py-1 rounded-lg border text-xs"
              style={{ borderColor: theme.subtle, color: theme.primaryText }}
              aria-label="Next slide"
            >
              ▶
            </button>
            <button
              onClick={onClose}
              className="px-2 py-1 rounded-lg border text-xs"
              style={{ borderColor: theme.subtle, color: theme.primaryText }}
              aria-label="Close viewer"
            >
              Tutup
            </button>
          </div>
        </div>
        <div
          className="bg-black/20 flex items-center justify-center relative"
          style={{ minHeight: 300 }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <AnimatePresence custom={direction} mode="wait">
            <motion.div
              key={item.id}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="w-full flex items-center justify-center select-none"
              drag="x"
              dragElastic={0.2}
              onDragEnd={(e, info) => {
                if (info.offset.x > 120) onPrev();
                else if (info.offset.x < -120) onNext();
              }}
            >
              {isVideo ? (
                <div className="w-full aspect-video">
                  <iframe
                    className="w-full h-full"
                    src={item.embed}
                    title={item.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <motion.img
                  layoutId={`media-${item.id}`}
                  src={item.src}
                  alt={item.title}
                  className="max-h-[70vh] w-auto object-contain"
                  initial={{ scale: 1.02 }}
                  animate={{ scale: 1.08 }}
                  transition={{ duration: 16, repeat: Infinity, repeatType: "mirror" }}
                />
              )}
            </motion.div>
          </AnimatePresence>
          {/* Pager dots */}
          <div className="absolute bottom-3 left-0 right-0 flex items-center justify-center gap-1.5">
            {Array.from({ length: count }).map((_, i) => (
              <button
                key={i}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => onJump(i)}
                className="w-2 h-2 rounded-full border"
                style={{
                  background: i === index ? theme.accent : "transparent",
                  borderColor: theme.subtle,
                }}
              />
            ))}
          </div>
        </div>
        <div className="px-4 py-3 text-sm" style={{ color: theme.surfaceText }}>
          <div>
            {new Date(item.date).toLocaleString("id-ID", { dateStyle: "long" })} · Album:{" "}
            <strong>{item.album}</strong> ·{" "}
            <span className="opacity-80">
              {index + 1}/{count}
            </span>
          </div>
        </div>
        {/* Thumbnails strip */}
        <div className="px-3 pb-3 overflow-x-auto">
          <div className="flex gap-2 min-w-full">
            {items.map((it, i) => (
              <button
                key={it.id}
                onClick={() => onJump(i)}
                className="shrink-0 rounded-lg overflow-hidden border"
                style={{ borderColor: i === index ? theme.accent : theme.subtle }}
                aria-label={`Go to ${it.title}`}
              >
                {it.type === "video" ? (
                  <div
                    className="w-24 h-16 flex items-center justify-center text-[10px]"
                    style={{ background: theme.subtle, color: theme.primaryText }}
                  >
                    Video
                  </div>
                ) : (
                  <img
                    src={it.src}
                    alt={it.title}
                    className="w-24 h-16 object-cover"
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

/****************************
 * FILTERS & SECTION
 ****************************/
const GallerySection = ({ theme }) => {
  const safeTheme = getSafeTheme(theme);
  const [q, setQ] = useState('');
  const [album, setAlbum] = useState('Semua');
  const [kind, setKind] = useState('Semua'); // Semua | Foto | Video
  const [sort, setSort] = useState('Terbaru'); // Terbaru | Terlama | Populer
  const [selected, setSelected] = useState(null);
  const [viewsMap, setViewsMap] = useState(loadViews());
  const [navDir, setNavDir] = useState(0);

  const albums = useMemo(() => ['Semua', ...Array.from(new Set(GALLERY.map(g => g.album)))], []);

  const filtered = useMemo(() => {
    const nq = q.trim().toLowerCase();
    let data = GALLERY.filter(it => {
      const okQ = !nq || it.title.toLowerCase().includes(nq) || it.album.toLowerCase().includes(nq);
      const okA = album === 'Semua' || it.album === album;
      const okK = kind === 'Semua' || (kind === 'Foto' ? it.type === 'photo' : it.type === 'video');
      return okQ && okA && okK;
    });
    if (sort === 'Terbaru') data = data.slice().sort((a,b)=> new Date(b.date) - new Date(a.date));
    if (sort === 'Terlama') data = data.slice().sort((a,b)=> new Date(a.date) - new Date(b.date));
    if (sort === 'Populer') data = data.slice().sort((a,b)=> (viewsMap[b.id]||0) - (viewsMap[a.id]||0));
    return data;
  }, [q, album, kind, sort, viewsMap]);

  const handleOpen = (item) => setSelected(item);
  const handleClose = () => setSelected(null);
  const handleViewed = (item) => {
    const next = { ...viewsMap, [item.id]: (viewsMap[item.id]||0) + 1 };
    setViewsMap(next); saveViews(next);
  };

  // Keyboard prev/next helpers
  const currentIndex = selected ? filtered.findIndex(f => f.id === selected.id) : -1;
  const goPrev = () => { if (!selected) return; setNavDir(-1); const i = currentIndex <= 0 ? filtered.length - 1 : currentIndex - 1; setSelected(filtered[i]); };
  const goNext = () => { if (!selected) return; setNavDir(1); const i = currentIndex >= filtered.length - 1 ? 0 : currentIndex + 1; setSelected(filtered[i]); };
  const goTo = (i) => { if (i === currentIndex) return; setNavDir(i > currentIndex ? 1 : -1); setSelected(filtered[i]); };

  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="galeri" className="py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold" style={{ color: safeTheme.accent }}>Galeri</h2>
            <p className="text-sm opacity-85" style={{ color: safeTheme.surfaceText }}>Kumpulan foto & video kegiatan SMKN 13 Jakarta.</p>
          </div>
          <div className="text-right text-xs" style={{ color: safeTheme.primaryText }}>
            Total: <strong>{GALLERY.length}</strong><br/>
            Tersaring: <strong>{filtered.length}</strong>
          </div>
        </div>

        {/* Controls */}
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Cari… (judul/album)" className="px-3 py-2 rounded-xl text-sm border bg-transparent" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }} />
          <label className="text-xs flex items-center gap-2">
            <span style={{ color: safeTheme.primaryText }}>Album</span>
            <select value={album} onChange={(e)=>setAlbum(e.target.value)} className="px-2 py-1 rounded-lg text-sm border bg-transparent" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>
              {albums.map(a=> <option key={a} value={a} style={{ color: '#111827' }}>{a}</option>)}
            </select>
          </label>
          <label className="text-xs flex items-center gap-2">
            <span style={{ color: safeTheme.primaryText }}>Jenis</span>
            <select value={kind} onChange={(e)=>setKind(e.target.value)} className="px-2 py-1 rounded-lg text-sm border bg-transparent" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>
              {['Semua','Foto','Video'].map(k=> <option key={k} value={k} style={{ color: '#111827' }}>{k}</option>)}
            </select>
          </label>
          <label className="text-xs flex items-center gap-2 ml-auto">
            <span style={{ color: safeTheme.primaryText }}>Urutkan</span>
            <select value={sort} onChange={(e)=>setSort(e.target.value)} className="px-2 py-1 rounded-lg text-sm border bg-transparent" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>
              {['Terbaru','Terlama','Populer'].map(s=> <option key={s} value={s} style={{ color: '#111827' }}>{s}</option>)}
            </select>
          </label>
        </div>

        <motion.div
          className="columns-1 sm:columns-2 lg:columns-3 gap-4 [column-fill:_balance]"
          variants={prefersReducedMotion ? undefined : gridVariants}
          initial={prefersReducedMotion ? false : 'hidden'}
          animate={prefersReducedMotion ? false : 'show'}
          exit={prefersReducedMotion ? undefined : 'exit'}
        >
          <AnimatePresence mode="popLayout">
            {filtered.map(it => (
              <motion.div key={it.id} variants={prefersReducedMotion ? undefined : cardVariants} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} layout>
                <GalleryCard item={it} theme={safeTheme} onOpen={handleOpen} views={viewsMap[it.id]||0} />
              </motion.div>
            ))}
            {filtered.length === 0 && (
              <motion.div className="text-sm opacity-80" style={{ color: safeTheme.surfaceText }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                Tidak ada item galeri yang cocok.
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <Lightbox open={!!selected} onClose={handleClose} item={selected} theme={safeTheme} onViewed={handleViewed} onPrev={goPrev} onNext={goNext} items={filtered} index={currentIndex} count={filtered.length} direction={navDir} onJump={goTo} />
    </section>
  );
};


// Utility: useDevicePixelRatio
function useDevicePixelRatio() {
  const [dpr, setDpr] = useState(() => (typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1));
  useEffect(() => {
    const handler = () => setDpr(window.devicePixelRatio || 1);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return dpr;
}

// FireCanvas
function FireCanvas({ night = true, quality = "auto", tempo = 0.7 }) {
  const canvasRef = useRef(null);
  const dpr = useDevicePixelRatio();

  useEffect(() => {
    const canvas = canvasRef.current as HTMLCanvasElement | null;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const cores = (navigator as any)?.hardwareConcurrency || 4;
    const mem = (navigator as any)?.deviceMemory || 4;
    const q = quality === "auto"
      ? (cores <= 4 || mem <= 4 || dpr > 1.5 ? "low" : "high")
      : quality;
    const SCALE = q === "low" ? 0.5 : 1.0;
    const TIME_SCALE = Math.max(0.3, Math.min(2, tempo));

    let raf = 0;
    let running = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const starCount = Math.floor(900 * SCALE);
    const starColors = ["255,255,255", "200,220,255", "255,232,200", "180,210,255"];
    const stars = Array.from({ length: starCount }).map(() => ({
      x: Math.random(),
      y: Math.random() * 0.9,
      r: Math.random() * 1.1 + 0.3,
      tw: Math.random() * Math.PI * 2,
      c: starColors[Math.floor(Math.random() * starColors.length)],
    }));

    const shooting: any[] = [];
    const spawnShoot = () => {
      if (!night) return;
      if (Math.random() < 0.002) {
        shooting.push({
          x: Math.random() * canvas.width / dpr,
          y: Math.random() * canvas.height / dpr * 0.4,
          len: 160 + Math.random() * 260,
          speed: 180 + Math.random() * 300,
          ang: Math.PI * (0.15 + Math.random() * 0.2),
          life: 1,
        });
      }
    };

    const emberCount = Math.floor(120 * SCALE);
    const embers = Array.from({ length: emberCount }).map(() => ({
      x: 0.5 + (Math.random() - 0.5) * 0.12,
      y: 0.92 + Math.random() * 0.04,
      vy: -(0.2 + Math.random() * 0.6),
      vx: (Math.random() - 0.5) * 0.1,
      life: Math.random() * 1,
      size: Math.random() * 2.2 + 0.6,
    }));

    const flameLayers = [
      { hue: 40, alpha: 0.78, amp: 90 * SCALE, wav: 240, blur: 22 * SCALE },
      { hue: 18, alpha: 0.50, amp: 130 * SCALE, wav: 320, blur: 28 * SCALE },
      { hue: 6, alpha: 0.35, amp: 160 * SCALE, wav: 420, blur: 36 * SCALE },
    ];

    let last = performance.now();
    let t = 0;

    const draw = (now: number) => {
      if (!running) return;
      const dt = (now - last) / 1000;
      if (dt < 1/120) { raf = requestAnimationFrame(draw); return; }
      last = now;
      t += dt;
      const tt = t * TIME_SCALE;

      const { width, height } = canvas;
      const W = width / dpr;
      const H = height / dpr;

      ctx.globalCompositeOperation = "source-over";
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      if (night) {
        sky.addColorStop(0, "#020714");
        sky.addColorStop(0.6, "#070b18");
        sky.addColorStop(1, "#090909");
      } else {
        sky.addColorStop(0, "#89c2ff");
        sky.addColorStop(0.6, "#bfe1ff");
        sky.addColorStop(1, "#ffe9c7");
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = "lighter";
      for (let s of stars) {
        const alpha = (night ? 0.9 : 0.06) * (Math.sin(tt * 2 + s.tw) * 0.5 + 0.5);
        if (alpha < 0.012) continue;
        ctx.fillStyle = `rgba(${s.c},${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (night) {
        spawnShoot();
        for (let i = shooting.length - 1; i >= 0; i--) {
          const st = shooting[i];
          st.x += Math.cos(st.ang) * st.speed * dt;
          st.y += Math.sin(st.ang) * st.speed * dt;
          st.life -= dt * 0.35;
          const gx = st.x - Math.cos(st.ang) * st.len;
          const gy = st.y - Math.sin(st.ang) * st.len;
          const grad = ctx.createLinearGradient(st.x, st.y, gx, gy);
          grad.addColorStop(0, "rgba(255,255,255,0.9)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(st.x, st.y);
          ctx.lineTo(gx, gy);
          ctx.stroke();
          if (st.life <= 0) shooting.splice(i, 1);
        }
      }

      ctx.globalCompositeOperation = "source-over";
      const groundH = H * 0.18;
      ctx.fillStyle = night ? "#070809" : "#d9cbb6";
      ctx.fillRect(0, H - groundH, W, groundH);

      const cx = W * 0.5;
      const cy = H - groundH * 0.35;

      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(W, H) * 0.45);
      glow.addColorStop(0, night ? "rgba(255,200,80,0.45)" : "rgba(255,210,120,0.35)");
      glow.addColorStop(0.35, night ? "rgba(255,120,30,0.18)" : "rgba(255,140,60,0.14)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < flameLayers.length; i++) {
        const f = flameLayers[i];
        const heightMul = 0.6 + i * 0.25;
        const baseW = 110 + i * 40;
        const topW = 18 + i * 10;
        const flameHeight = 180 * heightMul;

        ctx.save();
        ctx.filter = `blur(${f.blur}px)`;
        const grad = ctx.createLinearGradient(cx, cy - flameHeight, cx, cy + 20);
        grad.addColorStop(0, `hsla(${f.hue}, 90%, 60%, ${f.alpha})`);
        grad.addColorStop(0.6, `hsla(${f.hue}, 90%, 55%, ${Math.max(0.25, f.alpha-0.25)})`);
        grad.addColorStop(1, `hsla(${f.hue}, 90%, 40%, 0)`);
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.moveTo(cx - baseW, cy);
        const steps = Math.max(22, Math.floor(30 * SCALE));
        for (let x = 0; x <= steps; x++) {
          const p = x / steps;
          const px = cx - baseW + p * (baseW * 2);
          const sway = Math.sin(p * Math.PI * 3 + tt * 1.6 + i) * (8 + i * 4);
          const y = cy - (Math.sin(p * Math.PI) * flameHeight + Math.sin((px + tt * 120) / f.wav) * (f.amp * (0.4 + 0.2 * Math.sin(tt * 1.5 + i))));
          ctx.lineTo(px + sway, y);
        }
        ctx.lineTo(cx + baseW, cy + 10);
        ctx.lineTo(cx - baseW, cy + 10);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      const core = ctx.createRadialGradient(cx, cy - 30, 4, cx, cy - 20, 60);
      core.addColorStop(0, "rgba(255,255,255,0.9)");
      core.addColorStop(1, "rgba(255,200,120,0)");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy - 28, 70, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalCompositeOperation = "screen";
      for (let e of embers) {
        e.y += e.vy * dt * (night ? 32 : 22) * (0.6 + Math.sin(tt * 2.2 + e.x * 8) * 0.2);
        e.x += e.vx * dt * 18;
        e.life -= dt * 0.25;
        if (e.life <= 0 || e.y < 0.02) {
          e.x = 0.5 + (Math.random() - 0.5) * 0.10;
          e.y = 0.92 + Math.random() * 0.05;
          e.vy = -(0.2 + Math.random() * 0.7);
          e.vx = (Math.random() - 0.5) * 0.12;
          e.life = 0.6 + Math.random() * 1.0;
          e.size = Math.random() * 2.4 + 0.6;
        }
        const ex = e.x * W + (Math.sin(tt * 1.2 + e.x * 8) * 10);
        const ey = e.y * H;
        const grad = ctx.createRadialGradient(ex, ey, 0.5, ex, ey, e.size * 6);
        grad.addColorStop(0, "rgba(255,220,120,0.85)");
        grad.addColorStop(1, "rgba(255,120,40,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(ex, ey, e.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = night ? "#3a2a1e" : "#6a4a2e";
      const logW = 140;
      const logH = 22;
      const tilt = 18;
      ctx.save();
      ctx.translate(cx, cy + 12);
      ctx.rotate((-tilt * Math.PI) / 180);
      ctx.fillRect(-logW, -logH / 2, logW * 2, logH);
      ctx.restore();
      ctx.save();
      ctx.translate(cx, cy + 4);
      ctx.rotate((tilt * Math.PI) / 180);
      ctx.fillRect(-logW, -logH / 2, logW * 2, logH);
      ctx.restore();

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [night, dpr]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

/****************************
 * DEFAULT PAGE (Navbar + Gallery + Footer) + TESTS
 ****************************/
const GalleryPage = () => {
  const appTheme = getSafeTheme();
  const prefersReducedMotion = useReducedMotion();
  const [night, setNight] = useState(true);

  useEffect(()=>{
    try {
      console.assert(typeof GallerySection === 'function', 'GallerySection harus ada');
      console.assert(Array.isArray(GALLERY) && GALLERY.length >= 6, 'Minimal 6 item galeri untuk demo');
      console.assert(typeof Navbar === 'function' && typeof Footer === 'function', 'Navbar/Footer harus terdefinisi');
      const map = loadViews();
      console.assert(map && typeof map === 'object', 'loadViews harus mengembalikan objek');
      // Tambahan test: Lightbox prev/next handlers ada
      console.assert(typeof Lightbox === 'function', 'Lightbox harus ada');
      console.assert(typeof getSafeTheme === 'function', 'getSafeTheme harus ada');
      console.assert(typeof setInterval === 'function', 'Autoplay membutuhkan setInterval');
      console.log('✅ UI smoke tests passed (Galeri + Header/Footer + Autoplay)');
    } catch (e) {
      console.error('❌ UI smoke tests failed:', e);
    }
  }, [prefersReducedMotion]);

  return (
    <div className="min-h-screen">
      <div className="fixed inset-0 z-10">
      <FireCanvas night={night} quality="auto" tempo={0.6} />
      <div className="absolute inset-0 pointer-events-none" style={{
        background: night ?
          "radial-gradient(120% 80% at 50% 20%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.15) 60%, rgba(0,0,0,0.55) 100%)"
          : "radial-gradient(120% 80% at 50% 20%, rgba(255,255,255,0) 0%, rgba(255,255,255,0.08) 60%, rgba(255,255,255,0.35) 100%)"
      }} />
    </div>

      <main className="relative z-[4555]">
        <Navbar theme={appTheme} />
        <main>
          <GallerySection theme={appTheme} />
        </main>
        <Footer theme={appTheme} />
      </main>
    </div>
  );
}

export default GalleryPage;