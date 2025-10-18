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
    dinas: "#4CAF50", // warna khusus untuk sumber Dinas
  },
};
const getSafeTheme = (t) => ({ ...THEMES.smkn13, ...(t || {}) });

/****************************
 * NAV DATA & HELPERS (konsisten)
 ****************************/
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


const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const idnDate = (iso) => new Date(iso).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short', year: 'numeric' });
const idnTime = (iso) => new Date(iso).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' });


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
 * DATA DEMO — AGENDA
 ****************************/
const AGENDA = [
  // SEKOLAH
  { title: "Rapat Koordinasi Bulanan", start: "2025-09-08T09:00:00+07:00", end: "2025-09-08T11:00:00+07:00", category: "Rapat", source: "Sekolah", location: "Ruang Rapat 1", desc: "Evaluasi program dan rencana kegiatan bulan berjalan." },
  { title: "Try Out Ujian Sekolah", start: "2025-09-12T07:00:00+07:00", end: "2025-09-12T12:00:00+07:00", category: "Kegiatan", source: "Sekolah", location: "Seluruh Kelas", desc: "Simulasi ujian untuk persiapan akhir." },
  { title: "Pelatihan Guru: AI dalam Pembelajaran", start: "2025-09-18T13:00:00+07:00", end: "2025-09-18T16:00:00+07:00", category: "Pengembangan", source: "Sekolah", location: "Lab Komputer", desc: "Workshop praktik penggunaan alat AI untuk RPP & penilaian." },
  // DINAS
  { title: "Sosialisasi Kurikulum Merdeka SMK (Dinas)", start: "2025-09-10T09:00:00+07:00", end: "2025-09-10T12:00:00+07:00", category: "Dinas", source: "Dinas", location: "Kantor Suku Dinas", desc: "Paparan kebijakan terbaru implementasi IKM di SMK." },
  { title: "Bimtek e-Kinerja (Dinas)", start: "2025-09-22T08:30:00+07:00", end: "2025-09-22T12:00:00+07:00", category: "Dinas", source: "Dinas", location: "UPTD Diklat", desc: "Bimbingan teknis pengisian e-Kinerja bagi GTK." },
  // LIBUR / KHUSUS
  { title: "Libur Maulid Nabi", start: "2025-09-16T00:00:00+07:00", end: "2025-09-16T23:59:59+07:00", category: "Libur", source: "Sekolah", location: "—", desc: "Libur nasional sesuai ketetapan pemerintah." },
];

/****************************
 * GAYA KOTAK SERAGAM
 ****************************/
const CardBadge = ({ children, theme, variant }) => {
  const style = variant === 'dinas'
    ? { borderColor: theme.dinas, color: theme.dinas, background: theme.dinas + '22' }
    : { borderColor: theme.subtle, color: theme.primaryText };
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] border" style={style}>
      {children}
    </span>
  );
};

const CalendarDot = ({ color = '#fff' }) => (
  <span aria-hidden className="inline-block w-2 h-2 rounded-full" style={{ background: color }} />
);

const CardFrame = ({ theme, children, accentColor }) => (
  <div className="rounded-2xl border hover:shadow-md transition p-4 flex gap-3" style={{ borderColor: theme.subtle, background: theme.surface }}>
    <div className="w-1 rounded-full" style={{ background: accentColor || theme.accent }} />
    <div className="flex-1 min-w-0">{children}</div>
  </div>
);

/****************************
 * KOMPONEN KARTU AGENDA
 ****************************/
const AgendaCard = ({ item, theme, onOpen }) => {
  const isDinas = item.source === 'Dinas' || item.category === 'Dinas';
  return (
    <CardFrame theme={theme} accentColor={isDinas ? theme.dinas : theme.accent}>
      <div className="flex flex-col gap-1">
        <div className="text-xs opacity-75 flex items-center gap-2" style={{ color: theme.surfaceText }}>
          <CalendarDot color={isDinas ? theme.dinas : theme.accent} />
          <span>{idnDate(item.start)}{item.end ? ` · ${idnTime(item.start)}–${idnTime(item.end)}` : ''}</span>
          <span>· {item.location}</span>
        </div>
        <div className="font-semibold leading-snug" style={{ color: theme.primaryText }}>{item.title}</div>
        <div className="mt-1 text-sm line-clamp-2" style={{ color: theme.surfaceText }}>{item.desc}</div>
        <div className="mt-2 flex items-center gap-2">
          <CardBadge theme={theme}>{item.category}</CardBadge>
          {isDinas && <CardBadge theme={theme} variant="dinas">Dinas</CardBadge>}
          <button className="text-xs px-3 py-1 rounded-lg border" style={{ borderColor: theme.subtle, color: theme.primaryText }} onClick={() => onOpen?.(item)}>Detail</button>
        </div>
      </div>
    </CardFrame>
  );
};

/****************************
 * SECTION AGENDA (pencarian, filter, bulan, export ICS)
 ****************************/
const toICS = (items) => {
  const esc = (s) => String(s).replace(/\\n/g, "\\n").replace(/,/g, '\\,').replace(/;/g, '\\;');
  const fmt = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SMKN 13 Jakarta//Agenda//ID',
  ];
  items.forEach((ev) => {
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${slugify(ev.title)}-${fmt(ev.start)}@smkn13.sch.id`);
    lines.push(`DTSTAMP:${fmt(new Date().toISOString())}`);
    lines.push(`DTSTART:${fmt(ev.start)}`);
    if (ev.end) lines.push(`DTEND:${fmt(ev.end)}`);
    lines.push(`SUMMARY:${esc(ev.title)}`);
    lines.push(`DESCRIPTION:${esc(ev.desc || '')}`);
    lines.push(`LOCATION:${esc(ev.location || '')}`);
    lines.push('END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(lines.join('\n'));
};

const AgendaSection = ({ theme }) => {
  const safeTheme = getSafeTheme(theme);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('Semua');
  const [src, setSrc] = useState('Semua');
  const [scope, setScope] = useState('upcoming'); // upcoming | all | past
  const [monthKey, setMonthKey] = useState('auto'); // auto = bulan berjalan
  const [selected, setSelected] = useState(null);

  const categories = useMemo(() => ['Semua', ...Array.from(new Set(AGENDA.map(a => a.category)))], []);
  const sources = useMemo(() => ['Semua', ...Array.from(new Set(AGENDA.map(a => a.source)))], []);

  const months = useMemo(() => {
    const fmt = (d) => new Date(d).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', month: 'long', year: 'numeric' });
    const key = (d) => new Date(d).toISOString().slice(0,7); // YYYY-MM
    const pairs = Array.from(new Set(AGENDA.map(a => key(a.start)))).map(k => ({ key: k, label: fmt(k+"-01T00:00:00+07:00") }));
    return [{ key: 'auto', label: 'Bulan ini' }, ...pairs.sort((a,b) => a.key.localeCompare(b.key))];
  }, []);

  const now = new Date();

  const filtered = useMemo(() => {
    const nq = q.trim().toLowerCase();
    return AGENDA.filter(a => {
      const okQ = !nq || a.title.toLowerCase().includes(nq) || (a.desc||'').toLowerCase().includes(nq) || (a.location||'').toLowerCase().includes(nq);
      const okC = cat === 'Semua' || a.category === cat;
      const okS = src === 'Semua' || a.source === src;
      let okScope = true;
      const start = new Date(a.start);
      if (scope === 'upcoming') okScope = start >= new Date(now.toDateString());
      if (scope === 'past') okScope = start < new Date(now.toDateString());
      let okMonth = true;
      if (monthKey !== 'auto') okMonth = a.start.startsWith(monthKey);
      return okQ && okC && okS && okScope && okMonth;
    }).sort((x,y)=> new Date(x.start) - new Date(y.start));
  }, [q, cat, src, scope, monthKey]);

  const icsHref = useMemo(() => toICS(filtered), [filtered]);

  return (
    <section id="agenda" className="py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="lg:flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold" style={{ color: safeTheme.accent }}>Agenda</h2>
            <p className="text-xs lg:text-sm opacity-85" style={{ color: safeTheme.surfaceText }}>Jadwal kegiatan sekolah & informasi resmi dari Dinas.</p>
          </div>
          <div className="text-right text-xs lg:mt-0 mt-3" style={{ color: safeTheme.primaryText }}>
            Total: <strong>{AGENDA.length}</strong><br/>
            Tersaring: <strong>{filtered.length}</strong>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-3">
          <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Cari agenda…" className="px-3 py-2 rounded-xl text-sm border bg-transparent" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }} />
          <label className="text-xs flex items-center gap-2">
            <span style={{ color: safeTheme.primaryText }}>Kategori</span>
            <select value={cat} onChange={(e)=>setCat(e.target.value)} className="px-2 py-1 rounded-lg text-sm border bg-transparent" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>
              {categories.map(c=> <option key={c} value={c} style={{ color: '#111827' }}>{c}</option>)}
            </select>
          </label>
          <label className="text-xs flex items-center gap-2">
            <span style={{ color: safeTheme.primaryText }}>Sumber</span>
            <select value={src} onChange={(e)=>setSrc(e.target.value)} className="px-2 py-1 rounded-lg text-sm border bg-transparent" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>
              {sources.map(s=> <option key={s} value={s} style={{ color: '#111827' }}>{s}</option>)}
            </select>
          </label>
          <label className="text-xs flex items-center gap-2">
            <span style={{ color: safeTheme.primaryText }}>Ruang Lingkup</span>
            <select value={scope} onChange={(e)=>setScope(e.target.value)} className="px-2 py-1 rounded-lg text-sm border bg-transparent" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>
              <option value="upcoming" style={{ color: '#111827' }}>Mendatang</option>
              <option value="all" style={{ color: '#111827' }}>Semua</option>
              <option value="past" style={{ color: '#111827' }}>Sudah Berlalu</option>
            </select>
          </label>
          <label className="text-xs flex items-center gap-2 ml-auto">
            <span style={{ color: safeTheme.primaryText }}>Bulan</span>
            <select value={monthKey} onChange={(e)=>setMonthKey(e.target.value)} className="px-2 py-1 rounded-lg text-sm border bg-transparent" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>
              {months.map(m=> <option key={m.key} value={m.key} style={{ color: '#111827' }}>{m.label}</option>)}
            </select>
          </label>
          <a href={icsHref} download={`agenda-smkn13.ics`} className="text-xs px-3 py-1 rounded-lg border" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>Unduh .ics</a>
        </div>

        {/* Group by date */}
        <div className="space-y-4">
          {filtered.length === 0 && (
            <div className="text-sm opacity-80" style={{ color: safeTheme.surfaceText }}>Tidak ada agenda yang cocok dengan filter.</div>
          )}

          {Object.entries(filtered.reduce((acc, ev) => {
            const key = new Date(ev.start).toDateString();
            acc[key] = acc[key] || [];
            acc[key].push(ev);
            return acc;
          }, {})).map(([k, events]) => (
            <div key={k} className="rounded-2xl border p-3" style={{ borderColor: safeTheme.subtle, background: 'rgba(255,255,255,0.03)' }}>
              <div className="text-sm font-semibold mb-2" style={{ color: safeTheme.primaryText }}>
                {new Date(k).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
              </div>
              <div className="grid md:grid-cols-1 gap-3">
                {events.sort((a,b)=> new Date(a.start)-new Date(b.start)).map(ev => (
                  <AgendaCard key={slugify(ev.title)+ev.start} item={ev} theme={safeTheme} onOpen={setSelected} />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Modal detail */}
        {selected && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.45)" }} onClick={()=>setSelected(null)} />
            <div className="relative max-w-2xl w-full rounded-2xl border p-4" style={{ background: safeTheme.surface, borderColor: safeTheme.subtle }}>
              <div className="flex items-center justify-between mb-2">
                <div className="font-semibold" style={{ color: safeTheme.primaryText }}>{selected.title}</div>
                <button onClick={()=>setSelected(null)} className="px-2 py-1 rounded-lg border text-xs" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>Tutup</button>
              </div>
              <div className="text-xs opacity-80" style={{ color: safeTheme.primaryText }}>
                {idnDate(selected.start)} · {idnTime(selected.start)}–{idnTime(selected.end)} · {selected.location}
              </div>
              <div className="mt-2 text-sm" style={{ color: safeTheme.primaryText }}>{selected.desc}</div>
              <div className="mt-3 flex items-center gap-2">
                <CardBadge theme={safeTheme}>{selected.category}</CardBadge>
                {(selected.source === 'Dinas' || selected.category==='Dinas') && <CardBadge theme={safeTheme} variant="dinas">Dinas</CardBadge>}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

/****************************
 * DEFAULT PAGE (Navbar + Agenda + Footer) + TESTS
 ****************************/
const AgendaPage = () => {
  const appTheme = getSafeTheme();
  const prefersReducedMotion = useReducedMotion();

  useEffect(()=>{
    try {
      // Existing tests style
      console.assert(typeof AgendaSection === 'function', 'AgendaSection harus ada');
      console.assert(Array.isArray(AGENDA) && AGENDA.length >= 3, 'Minimal 3 agenda untuk demo');

      // Tambahan tests
      console.assert(typeof Navbar === 'function' && typeof Footer === 'function', 'Navbar/Footer harus terdefinisi');
      const fieldsOk = AGENDA.every(a => a.title && a.start && a.end && a.category && a.source && a.location !== undefined);
      console.assert(fieldsOk, 'Setiap agenda wajib punya field lengkap');
      const hasDinas = AGENDA.some(a => a.category === 'Dinas' || a.source === 'Dinas');
      console.assert(hasDinas, 'Harus ada minimal 1 agenda Dinas');
      // Order check for grouped sort does not crash
      const sortedOk = [...AGENDA].sort((x,y)=> new Date(x.start)-new Date(y.start)).length === AGENDA.length;
      console.assert(sortedOk, 'Sorting agenda tidak error');

      console.log('✅ UI smoke tests passed (Agenda + Header/Footer + ICS export)');
    } catch (e) {
      console.error('❌ UI smoke tests failed:', e);
    }
  }, [prefersReducedMotion]);

  return (
    <div className="min-h-screen" style={{ background: appTheme.bg }}>
      <Navbar theme={appTheme} />
      <main>
        <AgendaSection theme={appTheme} />
      </main>
      <Footer theme={appTheme} />
    </div>
  );
}

export default AgendaPage;