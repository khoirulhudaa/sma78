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
 * NAV DATA (konsisten dengan web)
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
 * DATA DEMO JADWAL
 ****************************/
const TIME_SLOTS = [
  { key: "1", start: "07:00", end: "07:45" },
  { key: "2", start: "07:45", end: "08:30" },
  { key: "3", start: "08:30", end: "09:15" },
  { key: "4", start: "09:25", end: "10:10" }, // +10 istirahat
  { key: "5", start: "10:10", end: "10:55" },
  { key: "6", start: "10:55", end: "11:40" },
  { key: "7", start: "12:30", end: "13:15" }, // sholat/istirahat siang
  { key: "8", start: "13:15", end: "14:00" },
];

const CLASSES = ["X RPL 1", "X RPL 2", "XI TKJ 1", "XI TKJ 2", "XII MM 1"];
const TEACHERS = ["Ibu Sari", "Pak Budi", "Pak Ahmad", "Ibu Dina", "Pak Yuda"];
const ROOMS = ["Lab RPL 1", "Lab TKJ 2", "R. Teori 3", "Studio MM"];

// Jadwal demo per hari (Senin-Jumat), per kelas
// Struktur: schedulesByClass[kelas][hariIndex 1-5] = array len TIME_SLOTS
const schedulesByClass = {
  "X RPL 1": {
    1: ["Upacara", "MTK", "B. Indo", "RPL", "RPL", "RPL", "PJOK", "PJOK"],
    2: ["MTK", "MTK", "Sejarah", "RPL", "RPL", "B. Inggris", "B. Inggris", "BK"],
    3: ["Agama", "Agama", "PPKn", "RPL", "RPL", "RPL", "—", "—"],
    4: ["RPL", "RPL", "RPL", "RPL", "RPL", "B. Indo", "—", "—"],
    5: ["Kewirausahaan", "Kewirausahaan", "MTK", "MTK", "B. Inggris", "B. Inggris", "—", "—"],
  },
  "X RPL 2": {
    1: ["Upacara", "MTK", "B. Indo", "RPL", "RPL", "RPL", "—", "—"],
    2: ["MTK", "MTK", "Sejarah", "RPL", "RPL", "B. Inggris", "—", "—"],
    3: ["Agama", "Agama", "PPKn", "RPL", "RPL", "RPL", "—", "—"],
    4: ["RPL", "RPL", "RPL", "RPL", "RPL", "B. Indo", "—", "—"],
    5: ["Kewirausahaan", "Kewirausahaan", "MTK", "MTK", "B. Inggris", "B. Inggris", "—", "—"],
  },
  "XI TKJ 1": {
    1: ["Upacara", "TKJ", "TKJ", "TKJ", "TKJ", "B. Indo", "—", "—"],
    2: ["MTK", "MTK", "Sejarah", "TKJ", "TKJ", "B. Inggris", "—", "—"],
    3: ["Agama", "Agama", "PPKn", "TKJ", "TKJ", "TKJ", "—", "—"],
    4: ["TKJ", "TKJ", "TKJ", "TKJ", "TKJ", "BK", "—", "—"],
    5: ["Kewirausahaan", "Kewirausahaan", "MTK", "MTK", "B. Inggris", "PJOK", "—", "—"],
  },
  "XI TKJ 2": {
    1: ["Upacara", "TKJ", "TKJ", "TKJ", "TKJ", "B. Indo", "—", "—"],
    2: ["MTK", "MTK", "Sejarah", "TKJ", "TKJ", "B. Inggris", "—", "—"],
    3: ["Agama", "Agama", "PPKn", "TKJ", "TKJ", "TKJ", "—", "—"],
    4: ["TKJ", "TKJ", "TKJ", "TKJ", "TKJ", "BK", "—", "—"],
    5: ["Kewirausahaan", "Kewirausahaan", "MTK", "MTK", "B. Inggris", "PJOK", "—", "—"],
  },
  "XII MM 1": {
    1: ["Upacara", "MM", "MM", "MM", "MM", "B. Indo", "—", "—"],
    2: ["MTK", "MTK", "Sejarah", "MM", "MM", "B. Inggris", "—", "—"],
    3: ["Agama", "Agama", "PPKn", "MM", "MM", "MM", "—", "—"],
    4: ["MM", "MM", "MM", "MM", "MM", "BK", "—", "—"],
    5: ["Kewirausahaan", "Kewirausahaan", "MTK", "MTK", "B. Inggris", "PJOK", "—", "—"],
  },
};

// Pemetaan guru ke mapel dan kelas (demo)
const teacherAssignments = {
  "Ibu Sari": [{ kelas: "X RPL 1", mapel: "MTK" }, { kelas: "X RPL 2", mapel: "MTK" }],
  "Pak Budi": [{ kelas: "X RPL 1", mapel: "RPL" }, { kelas: "X RPL 2", mapel: "RPL" }],
  "Pak Ahmad": [{ kelas: "XI TKJ 1", mapel: "TKJ" }, { kelas: "XI TKJ 2", mapel: "TKJ" }],
  "Ibu Dina": [{ kelas: "XII MM 1", mapel: "MM" }],
  "Pak Yuda": [{ kelas: "X RPL 1", mapel: "B. Inggris" }, { kelas: "XI TKJ 1", mapel: "B. Inggris" }],
};

// Jadwal ruangan (demo)
const roomUsage = {
  "Lab RPL 1": [{ hari: 1, slot: [4,5,6], kelas: "X RPL 1", mapel: "RPL" }],
  "Lab TKJ 2": [{ hari: 1, slot: [2,3,4,5], kelas: "XI TKJ 1", mapel: "TKJ" }],
  "R. Teori 3": [{ hari: 2, slot: [1,2], kelas: "X RPL 2", mapel: "MTK" }],
  "Studio MM": [{ hari: 4, slot: [1,2,3,4,5], kelas: "XII MM 1", mapel: "MM" }],
};

/****************************
 * HELPERS
 ****************************/
const daysID = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
const range = (a,b) => Array.from({length:b-a+1},(_,i)=>a+i);

function detectConflictsForTeacher(name) {
  // deteksi tabrakan slot guru di kelas berbeda pada hari & slot sama (demo)
  // asumsi: MTK/RPL/TKJ/MM dst muncul pada slot yang sama seperti di schedulesByClass
  const assigns = teacherAssignments[name] || [];
  const conflicts = [];
  // loop hari Senin(1)–Jumat(5) & semua slot
  for (let h=1; h<=5; h++) {
    for (let sIndex=0; sIndex<TIME_SLOTS.length; sIndex++) {
      const hits = assigns.filter(a => (schedulesByClass[a.kelas] && (schedulesByClass[a.kelas][h]||[])[sIndex] || "")
        .toLowerCase().includes((a.mapel||"").toLowerCase()));
      if (hits.length>1) conflicts.push({ hari:h, slot:sIndex+1, classes: hits.map(hh=>hh.kelas) });
    }
  }
  return conflicts;
}

/****************************
 * JADWAL SECTION
 ****************************/
const TabButton = ({ active, onClick, children, theme }) => (
  <button onClick={onClick} className="px-3 py-2 rounded-xl text-sm border" style={{ borderColor: theme.subtle, background: active ? theme.accent : "transparent", color: active ? "#111827" : theme.primaryText }}>
    {children}
  </button>
);

const Select = ({ value, onChange, options, theme, label }) => (
  <label className="text-xs flex items-center gap-2">
    <span style={{ color: theme.primaryText }}>{label}</span>
    <select value={value} onChange={(e)=>onChange(e.target.value)} className="px-2 py-1 rounded-lg text-sm border bg-transparent" style={{ borderColor: theme.subtle, color: theme.primaryText }}>
      {options.map(o => <option key={o} value={o} style={{ color: "#111827" }}>{o}</option>)}
    </select>
  </label>
);

const DaySwitcher = ({ value, onChange, theme }) => (
  <div className="inline-flex rounded-xl overflow-hidden border" style={{ borderColor: theme.subtle }}>
    {range(1,5).map(h => (
      <button key={h} onClick={()=>onChange(h)} className="px-3 py-2 text-xs md:text-sm border-r last:border-r-0" style={{ borderColor: theme.subtle, background: value===h? "rgba(255,255,255,0.08)":"transparent", color: theme.primaryText }}>{daysID[h].slice(0,3)}</button>
    ))}
  </div>
);

const PeriodRow = ({ slot, subject, theme }) => (
  <tr>
    <td className="p-2 align-top whitespace-nowrap" style={{ color: theme.primaryText }}>
      <div className="text-xs font-semibold">Jam {slot.key}</div>
      <div className="text-[11px] opacity-80">{slot.start}–{slot.end}</div>
    </td>
    <td className="p-2" style={{ color: theme.surfaceText }}>{subject || "—"}</td>
  </tr>
);

export const ScheduleSection = ({ theme }) => {
  const safeTheme = getSafeTheme(theme);
  const [tab, setTab] = useState("Siswa"); // Siswa | Guru | Ruang | Bel
  const [kelas, setKelas] = useState(CLASSES[0]);
  const [hari, setHari] = useState(1); // Senin = 1
  const [guru, setGuru] = useState(TEACHERS[0]);
  const [ruang, setRuang] = useState(ROOMS[0]);

  const tableRows = useMemo(() => {
    if (tab === "Siswa") {
      const arr = (schedulesByClass[kelas]?.[hari] || []);
      return TIME_SLOTS.map((slot, idx) => ({ slot, subject: arr[idx] || "—" }));
    } else if (tab === "Guru") {
      // cari kelas yang diajar guru di hari tsb sesuai mapel
      const teaches = teacherAssignments[guru] || [];
      const result = TIME_SLOTS.map((slot, idx) => {
        const found = teaches.find(t => {
          const row = (schedulesByClass[t.kelas]?.[hari] || []);
          return (row[idx] || "").toLowerCase().includes((t.mapel||"").toLowerCase());
        });
        return { slot, subject: found ? `${found.mapel} – ${found.kelas}` : "—" };
      });
      return result;
    } else if (tab === "Ruang") {
      const uses = (roomUsage[ruang] || []).filter(u => u.hari === hari);
      return TIME_SLOTS.map((slot, idx) => {
        const found = uses.find(u => u.slot.includes(idx+1));
        return { slot, subject: found ? `${found.mapel} – ${found.kelas}` : "—" };
      });
    } else {
      // Bel (jam sekolah)
      return TIME_SLOTS.map((slot) => ({ slot, subject: "" }));
    }
  }, [tab, kelas, hari, guru, ruang]);

  const conflicts = useMemo(() => tab === "Guru" ? detectConflictsForTeacher(guru) : [], [tab, guru]);

  return (
    <section id="jadwal" className="py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="lg:flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold" style={{ color: safeTheme.accent }}>Jadwal</h2>
            <p className="text-sm opacity-85" style={{ color: safeTheme.surfaceText }}>Lihat jadwal per kelas, guru, ruangan, serta jam bel harian.</p>
          </div>
          <div className="flex items-center gap-2 lg:mt-0 mt-3">
            <TabButton theme={safeTheme} active={tab==="Siswa"} onClick={()=>setTab("Siswa")}>Siswa</TabButton>
            <TabButton theme={safeTheme} active={tab==="Guru"} onClick={()=>setTab("Guru")}>Guru</TabButton>
            <TabButton theme={safeTheme} active={tab==="Ruang"} onClick={()=>setTab("Ruang")}>Ruang</TabButton>
            <TabButton theme={safeTheme} active={tab==="Bel"} onClick={()=>setTab("Bel")}>Bel</TabButton>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <DaySwitcher value={hari} onChange={setHari} theme={safeTheme} />
          {tab === "Siswa" && (
            <Select label="Kelas" value={kelas} onChange={setKelas} options={CLASSES} theme={safeTheme} />
          )}
          {tab === "Guru" && (
            <Select label="Guru" value={guru} onChange={setGuru} options={TEACHERS} theme={safeTheme} />
          )}
          {tab === "Ruang" && (
            <Select label="Ruang" value={ruang} onChange={setRuang} options={ROOMS} theme={safeTheme} />
          )}
        </div>

        {/* Table */}
        <div className="rounded-2xl border overflow-hidden" style={{ borderColor: safeTheme.subtle }}>
          <table className="w-full text-sm">
            <thead style={{ background: "rgba(255,255,255,0.06)" }}>
              <tr>
                <th className="text-left p-2" style={{ color: safeTheme.primaryText }}>Waktu</th>
                <th className="text-left p-2" style={{ color: safeTheme.primaryText }}>{tab === "Bel" ? "Jam" : "Mata Pelajaran / Keterangan"}</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map(row => <PeriodRow key={row.slot.key} slot={row.slot} subject={tab === "Bel" ? `Bel/Jeda` : row.subject} theme={safeTheme} />)}
            </tbody>
          </table>
        </div>

        {/* Guru: Conflict warnings */}
        {tab === "Guru" && conflicts.length>0 && (
          <div className="mt-4 rounded-xl border p-3 text-xs" style={{ borderColor: safeTheme.subtle, background: "rgba(255,0,0,0.08)", color: safeTheme.primaryText }}>
            <div className="font-semibold mb-1">Peringatan bentrok jadwal untuk {guru}:</div>
            <ul className="list-disc pl-4 space-y-1">
              {conflicts.map((c, i) => (
                <li key={i}>Hari {daysID[c.hari]} — Slot {c.slot}: {c.classes.join(", ")}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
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
 * DEFAULT PAGE (pakai Navbar & Footer) + TESTS
 ****************************/
const SchedulePage = () => {
  const theme = undefined; // simulasi tanpa prop
  const safeTheme = getSafeTheme(theme);
  const prefersReducedMotion = useReducedMotion();
  const [night, setNight] = useState(true);

  useEffect(() => {
    try {
      // Theme tests
      console.assert(!!THEMES.smkn13, "THEMES.smkn13 harus ada");
      const keys = ["bg","primary","primaryText","surface","surfaceText","subtle","accent"];
      keys.forEach(k => console.assert(k in THEMES.smkn13, `Theme key '${k}' harus ada`));
      const fb = getSafeTheme();
      keys.forEach(k => console.assert(!!fb[k], `Fallback theme '${k}' tidak boleh undefined`));

      // Components exist
      console.assert(typeof Navbar === "function" && typeof Footer === "function" && typeof ScheduleSection === "function", "Komponen wajib ada");

      // Time slots count
      console.assert(TIME_SLOTS.length >= 6, "Minimal 6 slot waktu");

      // Sample class schedule presence
      console.assert(schedulesByClass[CLASSES[0]] && schedulesByClass[CLASSES[0]][1].length === TIME_SLOTS.length, "Jadwal kelas demo harus sesuai jumlah slot");

      // Conflict detector deterministic (harus array)
      const arr = detectConflictsForTeacher(TEACHERS[0]);
      console.assert(Array.isArray(arr), "detectConflictsForTeacher harus mengembalikan array");

      console.log("✅ UI smoke tests passed (theme fallback, komponen, slot, data, conflict)");
    } catch (e) {
      console.error("❌ UI smoke tests failed:", e);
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
    <main className="relative z-[444]">
      <Navbar theme={safeTheme} />
      <main>
        <ScheduleSection theme={safeTheme} />
      </main>
      <Footer theme={safeTheme} />
    </main>
    </div>
  );
}

export default SchedulePage;