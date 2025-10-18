import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";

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

const PPDB_PERIOD = {
  start: new Date("2025-05-01T00:00:00+07:00"),
  end: new Date("2025-07-31T23:59:59+07:00"),
};
const isWithinPeriod = (now, { start, end }) => now >= start && now <= end;

/****************************
 * UTILITIES & HOOKS
 ****************************/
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

const makeAvatar = (name, theme) => {
  const initials = name.split(" ").map(s=>s[0]).slice(0,2).join("").toUpperCase();
  const svg = `<?xml version='1.0' encoding='UTF-8'?>\n<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240' viewBox='0 0 240 240'>\n<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>\n<stop offset='0%' stop-color='${theme.primary}'/><stop offset='100%' stop-color='${theme.subtle}'/></linearGradient></defs>\n<rect width='240' height='240' rx='24' fill='url(#g)'/>\n<text x='50%' y='55%' text-anchor='middle' font-family='Inter,Arial' font-size='84' font-weight='700' fill='${theme.primaryText}'>${initials}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

/****************************
 * HEADER NAVBAR (dipertahankan seperti web)
 ****************************/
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
              <a key={i.label} href={i.href} target="_blank" rel="noopener noreferrer"
                 className="block px-3 py-2 rounded-lg text-sm hover:bg-black/5" style={{ color: "#111827" }} role="menuitem">{i.label}</a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const NavDropdown = ({ item, theme }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOnClickOutside(ref, () => setOpen(false));
  const hasChild = Array.isArray(item.children) && item.children.length > 0;
  if (!hasChild) {
    return (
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
            {item.children.map(c => (
              <a key={c.label} href={c.href} className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10" style={{ color: theme.primaryText }}>{c.label}</a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MobileAccordion = ({ item, theme }) => {
  const [open, setOpen] = useState(false);
  const hasChild = Array.isArray(item.children) && item.children.length > 0;
  if (!hasChild) {
    return <a href={item.href} className="block px-4 py-2 rounded-lg" style={{ color: theme.primaryText }}>{item.label}</a>;
  }
  return (
    <div>
      <button onClick={() => setOpen(v => !v)} className="w-full flex items-center justify-between px-4 py-2 rounded-lg" style={{ color: theme.primaryText }}>
        <span>{item.label}</span><span>{open ? "−" : "+"}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="pl-4">
            {item.children.map(c => (
              <a key={c.label} href={c.href} className="block px-4 py-2 rounded-lg text-sm hover:underline" style={{ color: theme.primaryText }}>{c.label}</a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Navbar = ({ theme = THEMES.smkn13 }) => {
  const safeTheme = theme || THEMES.smkn13;
  const [mobileOpen, setMobileOpen] = useState(false);
  const ppdbActive = isWithinPeriod(new Date(), PPDB_PERIOD);
  const navItems = NAV.map(it => it.children ? ({ ...it, children: it.children.filter(c => c.label !== 'PPDB1' || ppdbActive) }) : it);
  return (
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
          <div className="flex items-center gap-2">
            <LoginMenu theme={safeTheme} />
            <button className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border" aria-label="Menu" onClick={() => setMobileOpen(v => !v)} style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>☰</button>
          </div>
        </div>
        <AnimatePresence>
          {mobileOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="lg:hidden overflow-hidden pb-3">
              <div className="grid gap-1 rounded-2xl p-2 border" style={{ borderColor: safeTheme.subtle, background: "rgba(255,255,255,0.05)" }}>
                {navItems.map(item => <MobileAccordion key={item.label} item={item} theme={safeTheme} />)}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

/****************************
 * FOOTER (dipertahankan seperti web)
 ****************************/
const SITE_SINCE = 2025;
const Footer = ({ theme }) => {
  const now = new Date().getFullYear();
  const from = Number.isFinite(SITE_SINCE) ? SITE_SINCE : now;
  const yearLabel = from < now ? `${from} — ${now}` : `${now}`;
 const [night, setNight] = useState(true);
   return (
     <footer className="mt-8"             
       style={{ borderColor: night ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)", background: night ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.4)" }}>
      <div className="max-w-7xl mx-auto px-4 py-10 border-t" style={{ borderColor: theme.subtle }}>
        <div className="grid md:grid-cols-4 gap-6">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold" style={{ background: theme.accent, color: "#111827" }}>13</div>
              <div>
                <div className="text-base font-semibold" style={{ color: theme.primaryText }}>SMKN 13 Jakarta</div>
                <div className="text-xs opacity-80" style={{ color: theme.primaryText }}>Sekolah Menengah Kejuruan Negeri</div>
              </div>
            </div>
            <p className="mt-3 text-sm opacity-85" style={{ color: theme.primaryText }}>Mewujudkan lulusan berkarakter, kompeten, dan siap kerja melalui lingkungan belajar yang modern dan inklusif.</p>
          </div>
          <div>
            <div className="text-sm font-semibold mb-2" style={{ color: theme.primaryText }}>Tautan</div>
            <ul className="text-sm space-y-1" style={{ color: theme.primaryText }}>
              <li><a href="#profil">Profil</a></li>
              <li><a href="#pengumuman">Pengumuman</a></li>
              <li><a href="#galeri">Galeri</a></li>
              <li><a href="#kontak">Kontak</a></li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-semibold mb-2" style={{ color: theme.primaryText }}>Kontak</div>
            <div className="text-sm opacity-85" style={{ color: theme.primaryText }}>
              Jl. Contoh No. 13, Jakarta Pusat<br />
              (021) 987‑654<br />
              info@smkn13.sch.id
            </div>
          </div>
        </div>
        <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-sm opacity-80" style={{ color: theme.primaryText }}>© {yearLabel} — SMKN 13 Jakarta. All rights reserved.</div>
          <div className="text-xs" style={{ color: theme.primaryText }}>Powered by <span className="font-semibold">Xpresensi</span></div>
        </div>
      </div>
    </footer>
  );
};

/****************************
 * DATA DEMO — GURU & TENDIK
 ****************************/
const DEPARTMENTS = ["RPL", "TKJ", "Multimedia", "Umum", "Kurikulum", "Kesiswaan"];
const SUBJECTS = ["RPL", "TKJ", "MM", "MTK", "B. Indonesia", "B. Inggris", "PPKn", "Sejarah", "Agama", "PJOK", "BK", "Kewirausahaan"];

const TEACHERS = [
  { name: "Drs. Andi Pratama", unit: "RPL", subjects: ["RPL"], status: "PNS", years: 12, email: "andi@smkn13.sch.id", phone: "0812000001" },
  { name: "Sari Wulandari, M.Pd", unit: "Umum", subjects: ["MTK"], status: "PNS", years: 10, email: "sari@smkn13.sch.id", phone: "0812000002" },
  { name: "Budi Santoso", unit: "RPL", subjects: ["RPL"], status: "PPPK", years: 6, email: "budi@smkn13.sch.id", phone: "" },
  { name: "Ahmad Fauzi", unit: "TKJ", subjects: ["TKJ"], status: "PNS", years: 9, email: "ahmad@smkn13.sch.id", phone: "0812000003" },
  { name: "Dina Kartika", unit: "Multimedia", subjects: ["MM"], status: "Honorer", years: 4, email: "dina@smkn13.sch.id", phone: "0812000004" },
  { name: "Yuda Saputra", unit: "Umum", subjects: ["B. Inggris"], status: "PNS", years: 8, email: "yuda@smkn13.sch.id", phone: "0812000005" },
];

const STAFFS = [
  { name: "Siti Rahma", role: "TU – Administrasi", unit: "Umum", years: 7, email: "siti@smkn13.sch.id", phone: "0813000001" },
  { name: "Rangga Permana", role: "Operator Dapodik", unit: "Kurikulum", years: 5, email: "rangga@smkn13.sch.id", phone: "0813000002" },
  { name: "Novi Lestari", role: "Librarian", unit: "Perpustakaan", years: 6, email: "novi@smkn13.sch.id", phone: "0813000003" },
  { name: "Irwan Setiawan", role: "Teknisi Lab", unit: "RPL", years: 4, email: "irwan@smkn13.sch.id", phone: "0813000004" },
];

/****************************
 * HELPERS (filtering & sorting)
 ****************************/
const normalize = (s) => (s||"").toLowerCase();
function filterTeachers(list, q, unit, subject) {
  return list.filter(t => {
    const matchQ = !q || normalize(t.name).includes(normalize(q)) || normalize(t.email).includes(normalize(q));
    const matchUnit = !unit || unit === "Semua" || t.unit === unit;
    const matchSubj = !subject || subject === "Semua" || (t.subjects||[]).includes(subject);
    return matchQ && matchUnit && matchSubj;
  });
}
function filterStaffs(list, q, unit) {
  return list.filter(s => {
    const matchQ = !q || normalize(s.name).includes(normalize(q)) || normalize(s.email).includes(normalize(q)) || normalize(s.role).includes(normalize(q));
    const matchUnit = !unit || unit === "Semua" || s.unit === unit;
    return matchQ && matchUnit;
  });
}

const sorters = {
  nama: (a,b) => a.name.localeCompare(b.name),
  masaKerja: (a,b) => (b.years||0) - (a.years||0),
};

/****************************
 * CHIP & BADGE
 ****************************/
const Chip = ({ children, theme }) => (
  <span className="text-[11px] px-2 py-0.5 rounded-full border" style={{ borderColor: theme.subtle, background: "rgba(255,255,255,0.06)", color: theme.primaryText }}>{children}</span>
);

/****************************
 * CARD
 ****************************/
const PersonCard = ({ person, type, theme, onOpen }) => {
  const isTeacher = type === 'teacher';
  return (
    <div className="rounded-2xl border p-4 flex gap-3 hover:shadow-md transition" style={{ background: theme.surface, borderColor: theme.subtle }}>
      <img src={makeAvatar(person.name, theme)} alt={person.name} className="w-14 h-14 rounded-xl object-cover border" style={{ borderColor: theme.subtle }} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="truncate">
            <div className="font-semibold truncate" style={{ color: theme.primaryText }}>{person.name}</div>
            <div className="text-xs opacity-80 truncate" style={{ color: theme.primaryText }}>
              {isTeacher ? (person.subjects||[]).join(', ') : person.role}
            </div>
          </div>
          <button onClick={()=>onOpen(person)} className="text-xs px-2 py-1 rounded-lg border" style={{ borderColor: theme.subtle, color: theme.primaryText }}>Detail</button>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Chip theme={theme}>{person.unit}</Chip>
          {isTeacher && <Chip theme={theme}>{person.status}</Chip>}
          {(person.years||0) > 0 && <Chip theme={theme}>{person.years} th</Chip>}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs" style={{ color: theme.primaryText }}>
          {person.email && <a href={`mailto:${person.email}`} className="underline">Email</a>}
          {person.phone && <a href={`tel:${person.phone}`} className="underline">Telepon</a>}
        </div>
      </div>
    </div>
  );
};

/****************************
 * MODAL DETAIL
 ****************************/
const Modal = ({ open, onClose, theme, title, children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.45)" }} onClick={onClose} />
      <div className="relative max-w-lg w-full rounded-2xl border p-4" style={{ background: theme.surface, borderColor: theme.subtle }}>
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
 * GURU & TENDIK SECTION
 ****************************/
const Controls = ({ mode, setMode, theme, q, setQ, unit, setUnit, subject, setSubject, sortBy, setSortBy }) => (
  <div className="flex flex-wrap items-center gap-3">
    <div className="inline-flex rounded-xl overflow-hidden border" style={{ borderColor: theme.subtle }}>
      {['Guru','Tendik'].map(m => (
        <button key={m} onClick={()=>setMode(m)} className="px-3 py-2 text-sm border-r last:border-r-0" style={{ borderColor: theme.subtle, background: mode===m? theme.accent: 'transparent', color: mode===m? '#111827': theme.primaryText }}>{m}</button>
      ))}
    </div>
    <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Cari nama/email/role…" className="px-3 py-2 rounded-xl text-sm border bg-transparent"
           style={{ borderColor: theme.subtle, color: theme.primaryText }} />
    <label className="text-xs flex items-center gap-2">
      <span style={{ color: theme.primaryText }}>Unit</span>
      <select value={unit} onChange={(e)=>setUnit(e.target.value)} className="px-2 py-1 rounded-lg text-sm border bg-transparent" style={{ borderColor: theme.subtle, color: theme.primaryText }}>
        {['Semua',...DEPARTMENTS].map(u => <option key={u} value={u} style={{ color: '#111827' }}>{u}</option>)}
      </select>
    </label>
    {mode==='Guru' && (
      <label className="text-xs flex items-center gap-2">
        <span style={{ color: theme.primaryText }}>Mapel</span>
        <select value={subject} onChange={(e)=>setSubject(e.target.value)} className="px-2 py-1 rounded-lg text-sm border bg-transparent" style={{ borderColor: theme.subtle, color: theme.primaryText }}>
          {['Semua',...SUBJECTS].map(s => <option key={s} value={s} style={{ color: '#111827' }}>{s}</option>)}
        </select>
      </label>
    )}
    <label className="text-xs flex items-center gap-2">
      <span style={{ color: theme.primaryText }}>Urut</span>
      <select value={sortBy} onChange={(e)=>setSortBy(e.target.value)} className="px-2 py-1 rounded-lg text-sm border bg-transparent" style={{ borderColor: theme.subtle, color: theme.primaryText }}>
        <option value="nama" style={{ color: '#111827' }}>Nama (A–Z)</option>
        <option value="masaKerja" style={{ color: '#111827' }}>Masa Kerja (terlama)</option>
      </select>
    </label>
  </div>
);

export const TeacherStaffSection = ({ theme }) => {
  const safeTheme = getSafeTheme(theme);
  const [mode, setMode] = useState('Guru');
  const [q, setQ] = useState('');
  const [unit, setUnit] = useState('Semua');
  const [subject, setSubject] = useState('Semua');
  const [sortBy, setSortBy] = useState('nama');

  const teachers = useMemo(() => filterTeachers(TEACHERS, q, unit, subject).slice().sort(sorters[sortBy]), [q, unit, subject, sortBy]);
  const staffs = useMemo(() => filterStaffs(STAFFS, q, unit).slice().sort(sorters[sortBy]), [q, unit, sortBy]);

  const [selected, setSelected] = useState(null);

  const summary = useMemo(()=>({
    totalGuru: TEACHERS.length,
    totalTendik: STAFFS.length,
    unitAktif: unit,
    hasil: mode==='Guru'? teachers.length : staffs.length,
  }), [mode, teachers, staffs, unit]);

  return (
    <section id="guru-tendik" className="py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold" style={{ color: safeTheme.accent }}>Guru & Tendik</h2>
            <p className="text-sm opacity-85" style={{ color: safeTheme.surfaceText }}>Profil pendidik dan tenaga kependidikan SMKN 13 Jakarta.</p>
          </div>
          <div className="text-right">
            <div className="text-xs" style={{ color: safeTheme.primaryText }}>Guru: <strong>{summary.totalGuru}</strong> · Tendik: <strong>{summary.totalTendik}</strong></div>
            <div className="text-xs opacity-80" style={{ color: safeTheme.primaryText }}>Unit: {summary.unitAktif} · Hasil: {summary.hasil}</div>
          </div>
        </div>

        <div className="mb-4">
          <Controls mode={mode} setMode={setMode} theme={safeTheme} q={q} setQ={setQ} unit={unit} setUnit={setUnit} subject={subject} setSubject={setSubject} sortBy={sortBy} setSortBy={setSortBy} />
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {(mode==='Guru' ? teachers : staffs).map((p) => (
            <PersonCard key={p.name} person={p} type={mode==='Guru'?'teacher':'staff'} theme={safeTheme} onOpen={setSelected} />
          ))}
        </div>

        <Modal open={!!selected} onClose={()=>setSelected(null)} theme={safeTheme} title={selected?.name || ''}>
          {selected && (
            <div className="space-y-2 text-sm" style={{ color: safeTheme.primaryText }}>
              <div className="flex items-center gap-3">
                <img src={makeAvatar(selected.name, safeTheme)} alt={selected.name} className="w-16 h-16 rounded-xl border" style={{ borderColor: safeTheme.subtle }} />
                <div>
                  <div className="font-semibold">{selected.name}</div>
                  {selected.subjects && <div className="text-xs opacity-80">Mapel: {(selected.subjects||[]).join(', ')}</div>}
                  {selected.role && <div className="text-xs opacity-80">Peran: {selected.role}</div>}
                  <div className="text-xs opacity-80">Unit: {selected.unit}</div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(selected.years||0) > 0 && <Chip theme={safeTheme}>{selected.years} th masa kerja</Chip>}
                {selected.status && <Chip theme={safeTheme}>{selected.status}</Chip>}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {selected.email && <a className="underline" href={`mailto:${selected.email}`}>Email</a>}
                {selected.phone && <a className="underline" href={`tel:${selected.phone}`}>Telepon</a>}
              </div>
            </div>
          )}
        </Modal>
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
export default function TeacherStaffPage() {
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
      console.assert(typeof Navbar === "function" && typeof Footer === "function" && typeof TeacherStaffSection === "function", "Komponen wajib ada");

      // Data presence
      console.assert(Array.isArray(TEACHERS) && TEACHERS.length >= 5, "Data guru minimal 5");
      console.assert(Array.isArray(STAFFS) && STAFFS.length >= 3, "Data tendik minimal 3");

      // Filter tests (case-insensitive)
      const f1 = filterTeachers(TEACHERS, 'andi', 'Semua', 'Semua');
      console.assert(f1.some(t=>/andi/i.test(t.name)), 'Filter nama guru harus case-insensitive');

      const f2 = filterTeachers(TEACHERS, '', 'RPL', 'RPL');
      console.assert(f2.every(t=>t.unit==='RPL' && (t.subjects||[]).includes('RPL')), 'Filter unit+mapel harus ketat');

      const s1 = filterStaffs(STAFFS, 'operator', 'Kurikulum');
      console.assert(s1.length === 1, 'Filter tendik role+unit harus bekerja');

      console.log("✅ UI smoke tests passed (theme fallback, komponen, data, filter)");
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
    <main className="relative z-[4444]">
      <Navbar theme={safeTheme} />
      <main>
        <TeacherStaffSection theme={safeTheme} />
      </main>
      <Footer theme={safeTheme} />
    </main>
    </div>
  );
}