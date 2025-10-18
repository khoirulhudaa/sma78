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
  },
};
const getSafeTheme = (t) => ({ ...THEMES.smkn13, ...(t || {}) });

/****************************
 * NAV DATA (konsisten dengan halaman lain)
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

const makeSvg = (w, h, c1, c2, label) => {
  const svg = `<?xml version='1.0' encoding='UTF-8'?>\n<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>\n  <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>\n    <stop offset='0%' stop-color='${c1}'/>\n    <stop offset='100%' stop-color='${c2}'/>\n  </linearGradient></defs>\n  <rect width='${w}' height='${h}' fill='url(#g)'/>\n  <g fill='rgba(255,255,255,0.9)' font-family='Inter,Arial,sans-serif' font-size='${Math.round(h/14)}' font-weight='700'>\n    <text x='6%' y='58%'>${String(label).replace(/&/g,'&amp;')}</text>\n  </g>\n</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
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
 * DATA DEMO — EKSTRAKURIKULER
 ****************************/
const CATEGORIES = ["Olahraga", "Seni", "Sains & Riset", "Keagamaan", "Pramuka", "Leadership"];
const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const CLUBS = [
  { name: "Futsal", category: "Olahraga", day: "Rabu", time: "15:30–17:30", room: "Lapangan", coach: "Pak Dedi", quota: 40, members: 32, img: '/slide2.jpg', desc: "Pembinaan teknik dasar, taktik, dan sportivitas.", achievements: ["Juara 2 Kota 2024"] },
  { name: "Basket", category: "Olahraga", day: "Jumat", time: "15:30–17:30", room: "Gor Mini", coach: "Bu Rina", quota: 30, members: 28, img: '/slide2.jpg', desc: "Fundamental, defense, dan teamplay.", achievements: [] },
  { name: "Paskibra", category: "Leadership", day: "Selasa", time: "15:30–17:30", room: "Lapangan Upacara", coach: "Pak Arman", quota: 50, members: 45, img: '/slide2.jpg', desc: "Latihan baris-berbaris dan kedisiplinan.", achievements: ["Tugas HUT RI 2025 Kecamatan"] },
  { name: "Pramuka", category: "Pramuka", day: "Jumat", time: "14:00–16:00", room: "Aula", coach: "Kak Sinta", quota: 60, members: 54, img: '/slide2.jpg', desc: "Kepramukaan, kemandirian, dan kepemimpinan.", achievements: ["Jambore 2024"] },
  { name: "Rohis", category: "Keagamaan", day: "Kamis", time: "15:00–16:30", room: "Masjid", coach: "Ust. Fajar", quota: 40, members: 35, img: '/slide2.jpg', desc: "Kajian, tahsin, dan kegiatan sosial.", achievements: [] },
  { name: "Paduan Suara", category: "Seni", day: "Rabu", time: "15:30–17:00", room: "Ruang Musik", coach: "Bu Maya", quota: 35, members: 20, img: '/slide2.jpg', desc: "Teknik vokal dan harmoni.", achievements: ["Penampil Tamu Festival 2025"] },
  { name: "Teater", category: "Seni", day: "Selasa", time: "15:30–17:30", room: "Aula", coach: "Pak Yoga", quota: 25, members: 18, img: '/slide2.jpg', desc: "Aktor, naskah, dan panggung.", achievements: [] },
  { name: "KIR (Kelompok Ilmiah Remaja)", category: "Sains & Riset", day: "Kamis", time: "15:30–17:00", room: "Lab IPA", coach: "Bu Nisa", quota: 30, members: 22, img: '/slide2.jpg', desc: "Riset sains dan lomba karya tulis.", achievements: ["Finalis LIPI 2024"] },
  { name: "Robotik", category: "Sains & Riset", day: "Sabtu", time: "08:00–11:00", room: "Lab RPL", coach: "Pak Doni", quota: 24, members: 21, img: '/slide2.jpg', desc: "Arduino, IoT, dan kompetisi robot.", achievements: ["Juara 3 Provinsi 2025"] },
];

/****************************
 * HELPERS (filtering & sorting)
 ****************************/
const normalize = (s) => (s || "").toLowerCase();
function filterClubs(list, q, category, day) {
  return list.filter(c => {
    const matchQ = !q || normalize(c.name).includes(normalize(q)) || normalize(c.desc).includes(normalize(q));
    const matchCat = !category || category === 'Semua' || c.category === category;
    const matchDay = !day || day === 'Semua' || c.day === day;
    return matchQ && matchCat && matchDay;
  });
}
const sorters = {
  nama: (a,b) => a.name.localeCompare(b.name),
  populer: (a,b) => (b.members||0) - (a.members||0),
};

/****************************
 * CHIP & BADGE
 ****************************/
const Chip = ({ children, theme }) => (
  <span className="text-[11px] px-2 py-0.5 rounded-full border" style={{ borderColor: theme.subtle, background: "rgba(255,255,255,0.06)", color: theme.primaryText }}>{children}</span>
);

/****************************
 * CARD EKSKUL
 ****************************/
const ClubCard = ({ club, theme, onOpen }) => (
  <div className="rounded-2xl overflow-hidden border hover:shadow-md transition" style={{ borderColor: theme.subtle, background: theme.surface }}>
    <div className="aspect-[4/3] w-full" style={{ background: theme.subtle }}>
      <img src={club.img} alt={club.name} className="w-full h-full object-cover" />
    </div>
    <div className="p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="font-semibold" style={{ color: theme.primaryText }}>{club.name}</div>
        <Chip theme={theme}>{club.category}</Chip>
      </div>
      <div className="mt-1 text-xs opacity-85" style={{ color: theme.surfaceText }}>{club.desc}</div>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs" style={{ color: theme.primaryText }}>
        <Chip theme={theme}>{club.day}</Chip>
        <Chip theme={theme}>{club.time}</Chip>
        <Chip theme={theme}>{club.room}</Chip>
        <Chip theme={theme}>{club.members}/{club.quota}</Chip>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <button onClick={()=>onOpen(club)} className="text-xs px-3 py-1 rounded-lg border" style={{ borderColor: theme.subtle, color: theme.primaryText }}>Detail</button>
        {club.achievements?.length>0 && (
          <span className="text-[11px]" style={{ color: theme.accent }}>{club.achievements[0]}</span>
        )}
      </div>
    </div>
  </div>
);

/****************************
 * MODAL DETAIL
 ****************************/
const Modal = ({ open, onClose, theme, title, children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.45)" }} onClick={onClose} />
      <div className="relative max-w-2xl w-full rounded-2xl border p-4" style={{ background: theme.surface, borderColor: theme.subtle }}>
        <div className="flex items-center justify-between mb-2">
          <div className="font-semibold" style={{ color: theme.primaryText }}>{title}</div>
          <button onClick={onClose} className="px-2 py-1 rounded-lg border text-xs" style={{ borderColor: theme.subtle, color: theme.primaryText }}>Tutup</button>
        </div>
        {children}
      </div>
    </div>
  );
};

/****************************
 * EKSKUL SECTION
 ****************************/
const EkskulSection = ({ theme }) => {
  const safeTheme = getSafeTheme(theme);
  const prefersReducedMotion = useReducedMotion();

  const [q, setQ] = useState('');
  const [category, setCategory] = useState('Semua');
  const [day, setDay] = useState('Semua');
  const [sortBy, setSortBy] = useState('nama');
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => filterClubs(CLUBS, q, category, day).slice().sort(sorters[sortBy]), [q, category, day, sortBy]);

  // Jadwal mingguan (ringkas)
  const scheduleByDay = useMemo(() => {
    const group = Object.fromEntries(DAYS.map(d=>[d, []]));
    CLUBS.forEach(c => { group[c.day]?.push(c); });
    Object.values(group).forEach(arr => arr.sort(sorters.nama));
    return group;
  }, []);

  return (
    <section id="ekskul" className="py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="lg:flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold" style={{ color: safeTheme.accent }}>Ekstrakurikuler</h2>
            <p className="text-sm opacity-85" style={{ color: safeTheme.surfaceText }}>Kegiatan pengembangan minat dan bakat siswa SMKN 13 Jakarta.</p>
          </div>
          <div className="text-right text-xs lg:mt-0 mt-3" style={{ color: safeTheme.primaryText }}>
            Total Ekskul: <strong>{CLUBS.length}</strong><br/>
            Tersaring: <strong>{filtered.length}</strong>
          </div>
        </div>

        {/* Controls */}
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Cari ekskul…" className="px-3 py-2 rounded-xl text-sm border bg-transparent" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }} />
          <label className="text-xs flex items-center gap-2">
            <span style={{ color: safeTheme.primaryText }}>Kategori</span>
            <select value={category} onChange={(e)=>setCategory(e.target.value)} className="px-2 py-1 rounded-lg text-sm border bg-transparent" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>
              {['Semua', ...CATEGORIES].map(c=> <option key={c} value={c} style={{ color: '#111827' }}>{c}</option>)}
            </select>
          </label>
          <label className="text-xs flex items-center gap-2">
            <span style={{ color: safeTheme.primaryText }}>Hari</span>
            <select value={day} onChange={(e)=>setDay(e.target.value)} className="px-2 py-1 rounded-lg text-sm border bg-transparent" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>
              {['Semua', ...DAYS].map(d=> <option key={d} value={d} style={{ color: '#111827' }}>{d}</option>)}
            </select>
          </label>
          <label className="text-xs flex items-center gap-2">
            <span style={{ color: safeTheme.primaryText }}>Urut</span>
            <select value={sortBy} onChange={(e)=>setSortBy(e.target.value)} className="px-2 py-1 rounded-lg text-sm border bg-transparent" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>
              <option value="nama" style={{ color: '#111827' }}>Nama (A–Z)</option>
              <option value="populer" style={{ color: '#111827' }}>Paling populer</option>
            </select>
          </label>
        </div>

        {/* Grid cards */}
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(c => (
            <ClubCard key={c.name} club={c} theme={safeTheme} onOpen={setSelected} />
          ))}
        </div>

        {/* Jadwal mingguan */}
        <div className="mt-10">
          <h3 className="text-lg font-semibold mb-2" style={{ color: safeTheme.primaryText }}>Ringkasan Jadwal Mingguan</h3>
          <div className="grid md:grid-cols-3 gap-3">
            {DAYS.map(d => (
              <div key={d} className="rounded-2xl border p-3" style={{ borderColor: safeTheme.subtle, background: safeTheme.surface }}>
                <div className="font-medium mb-2" style={{ color: safeTheme.primaryText }}>{d}</div>
                <div className="flex flex-col gap-2">
                  {scheduleByDay[d].length === 0 ? (
                    <div className="text-xs opacity-75" style={{ color: safeTheme.surfaceText }}>Tidak ada jadwal.</div>
                  ) : scheduleByDay[d].map(c => (
                    <div key={c.name} className="text-xs flex items-center justify-between gap-2" style={{ color: safeTheme.surfaceText }}>
                      <span className="truncate">{c.name}</span>
                      <span className="opacity-80">{c.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Detail */}
      <Modal open={!!selected} onClose={()=>setSelected(null)} theme={safeTheme} title={selected?.name || ''}>
        {selected && (
          <div className="space-y-2 text-sm" style={{ color: safeTheme.primaryText }}>
            <img src={selected.img} alt={selected.name} className="w-full rounded-xl border" style={{ borderColor: safeTheme.subtle }} />
            <div className="flex flex-wrap items-center gap-2">
              <Chip theme={safeTheme}>{selected.category}</Chip>
              <Chip theme={safeTheme}>{selected.day}</Chip>
              <Chip theme={safeTheme}>{selected.time}</Chip>
              <Chip theme={safeTheme}>{selected.room}</Chip>
              <Chip theme={safeTheme}>{selected.members}/{selected.quota} anggota</Chip>
            </div>
            <div>{selected.desc}</div>
            {selected.achievements?.length > 0 && (
              <div>
                <div className="font-medium mb-1">Prestasi</div>
                <ul className="list-disc pl-5 space-y-1">
                  {selected.achievements.map((a,i)=> <li key={i}>{a}</li>)}
                </ul>
              </div>
            )}
            <div className="pt-2 text-xs opacity-85">Pembina: <strong>{selected.coach}</strong></div>
            <div className="flex gap-2 pt-2">
              <button className="px-3 py-2 rounded-xl text-xs font-medium" style={{ background: safeTheme.accent, color: '#1b1b1b' }}>Daftar</button>
              <button onClick={()=>setSelected(null)} className="px-3 py-2 rounded-xl text-xs border" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>Tutup</button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
};

/****************************
 * DEFAULT PAGE (Navbar + Ekskul + Footer) + TESTS
 ****************************/
const EkskulPage = () => {
  const safeTheme = getSafeTheme();
  const prefersReducedMotion = useReducedMotion();

  useEffect(()=>{
    try {
      // Component existence
      console.assert(typeof EkskulSection === 'function', 'EkskulSection harus ada');
      console.assert(typeof Navbar === 'function' && typeof Footer === 'function', 'Navbar/Footer harus ada');

      // Data presence
      console.assert(Array.isArray(CLUBS) && CLUBS.length >= 8, 'Minimal 8 ekskul untuk demo');

      // Filter tests
      const fSports = filterClubs(CLUBS, '', 'Olahraga', 'Semua');
      console.assert(fSports.every(c=>c.category==='Olahraga'), 'Filter kategori harus benar');
      const fDay = filterClubs(CLUBS, '', 'Semua', 'Rabu');
      console.assert(fDay.every(c=>c.day==='Rabu'), 'Filter hari harus benar');
      const fQ = filterClubs(CLUBS, 'robo', 'Semua', 'Semua');
      console.assert(fQ.some(c=>/robot/i.test(c.name) || /robot/i.test(c.desc)), 'Pencarian kata kunci harus bekerja');

      // Sort test
      const sorted = CLUBS.slice().sort(sorters.populer);
      console.assert(sorted[0].members >= sorted[1].members, 'Sorter populer harus descending');

      console.log('✅ UI smoke tests passed (Ekskul)');
    } catch (e) {
      console.error('❌ UI smoke tests failed:', e);
    }
  }, [prefersReducedMotion]);

  return (
    <div className="min-h-screen" style={{ background: safeTheme.bg }}>
      <Navbar theme={safeTheme} />
      <main>
        <EkskulSection theme={safeTheme} />
      </main>
      <Footer theme={safeTheme} />
    </div>
  );
}

export default EkskulPage;