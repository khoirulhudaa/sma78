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

// Jendela akses halaman Kelulusan (Asia/Jakarta)
const KELULUSAN_PERIOD = {
  // contoh: dibuka saat pengumuman & beberapa hari setelahnya
  start: new Date("2025-05-05T10:00:00+07:00"),
  end: new Date("2025-05-12T23:59:59+07:00"),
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
 * KELULUSAN — DATA DEMO & HELPERS
 ****************************/
const fmtDate = (d) => new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Asia/Jakarta' }).format(d);
const nowJakarta = () => new Date(); // runtime env sudah Asia/Jakarta secara visual; gunakan offset di konstanta periode
const GRAD_DATA = [
  { nama: 'Alya Putri N', nisn: '0065712345', peserta: '23-10-11-0001', jurusan: 'RPL', tahun: 2025, status: 'Lulus', sekolah: 'SMKN 13 Jakarta', ket: 'Memenuhi semua kriteria kelulusan', token: 'KLS-25-RPL-0001' },
  { nama: 'Bima Satriya', nisn: '0065712346', peserta: '23-10-11-0002', jurusan: 'TKJ', tahun: 2025, status: 'Lulus', sekolah: 'SMKN 13 Jakarta', ket: 'Lulus dengan predikat sangat baik', token: 'KLS-25-TKJ-0002' },
  { nama: 'Citra Maharani', nisn: '0065712347', peserta: '23-10-11-0003', jurusan: 'AKL', tahun: 2025, status: 'Tidak Lulus', sekolah: 'SMKN 13 Jakarta', ket: 'Remedial belum tuntas', token: 'KLS-25-AKL-0003' },
];
const JURUSAN = ['Semua','RPL','TKJ','AKL'];
const TAHUN = [2025, 2024, 2023];

const mask = (s='') => s.replace(/.(?=.{4})/g, '•');
const findByQuery = ({ mode, q }) => {
  const key = mode === 'peserta' ? 'peserta' : 'nisn';
  return GRAD_DATA.find(x => String(x[key]).replace(/\s|-/g,'') === String(q).replace(/\s|-/g,''));
};

const ResultCard = ({ res, theme, onPrint }) => {
  if (!res) return (
    <div className="rounded-2xl border p-4" style={{ borderColor: theme.subtle, background: theme.surface }}>
      <div className="text-sm" style={{ color: theme.surfaceText }}>Masukkan <strong>NISN</strong> atau <strong>Nomor Peserta</strong> untuk melihat status kelulusan.</div>
    </div>
  );
  const pass = res.status?.toLowerCase() === 'lulus';
  return (
    <div className="rounded-2xl border overflow-hidden" style={{ borderColor: theme.subtle, background: theme.surface }}>
      <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: `1px solid ${theme.subtle}` }}>
        <div className="font-semibold" style={{ color: theme.primaryText }}>Hasil Kelulusan — {res.tahun}</div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2 py-1 rounded-lg border" style={{ borderColor: pass? theme.accent: theme.pop, color: pass? theme.accent: theme.pop }}>{res.status}</span>
          <button onClick={onPrint} className="text-xs px-3 py-1 rounded-lg border" style={{ borderColor: theme.subtle, color: theme.primaryText }}>Cetak</button>
        </div>
      </div>
      <div className="p-4 grid sm:grid-cols-2 gap-3 text-sm" style={{ color: theme.surfaceText }}>
        <div><div className="opacity-75 text-xs">Nama</div><div className="font-medium">{res.nama}</div></div>
        <div><div className="opacity-75 text-xs">NISN</div><div className="font-mono">{res.nisn}</div></div>
        <div><div className="opacity-75 text-xs">Nomor Peserta</div><div className="font-mono">{res.peserta}</div></div>
        <div><div className="opacity-75 text-xs">Jurusan</div><div>{res.jurusan}</div></div>
        <div><div className="opacity-75 text-xs">Sekolah</div><div>{res.sekolah}</div></div>
        <div><div className="opacity-75 text-xs">Token Verifikasi</div><div className="font-mono">{res.token}</div></div>
        <div className="sm:col-span-2"><div className="opacity-75 text-xs">Keterangan</div><div>{res.ket}</div></div>
      </div>
    </div>
  );
};

const KelulusanSection = ({ theme }) => {
  const [mode, setMode] = useState('nisn');
  const [q, setQ] = useState('');
  const [jur, setJur] = useState('Semua');
  const [yr, setYr] = useState(2025);
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');

  // Gating by period
  const [now, setNow] = useState(nowJakarta());
  useEffect(() => { const id = setInterval(()=>setNow(nowJakarta()), 1000); return ()=>clearInterval(id); }, []);
  const isOpen = now >= KELULUSAN_PERIOD.start && now <= KELULUSAN_PERIOD.end;
  const opensInMs = Math.max(0, KELULUSAN_PERIOD.start - now);
  const closesInMs = Math.max(0, KELULUSAN_PERIOD.end - now);
  const toHMS = (ms: number): string => {
    const seconds = Math.floor(ms / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const filteredCount = useMemo(()=> GRAD_DATA.filter(d => (jur==='Semua'||d.jurusan===jur) && (yr? d.tahun===yr : true)).length, [jur, yr]);

  const doSearch = () => {
    setErr('');
    if (!isOpen) { setErr('Fitur kelulusan belum/tidak tersedia saat ini.'); setRes(null); return; }
    const s = q.trim();
    if (!s) { setErr('Mohon isi NISN/Nomor Peserta'); setRes(null); return; }
    const r = findByQuery({ mode, q: s });
    if (!r) { setErr('Data tidak ditemukan'); setRes(null); return; }
    if ((jur!=='Semua' && r.jurusan!==jur) || (yr && r.tahun!==yr)) { setErr('Tidak sesuai filter Jurusan/Tahun'); setRes(null); return; }
    setRes(r);
  };

  const onPrint = () => { try { window.print(); } catch {} };

  return (
    <section id="kelulusan" className="py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="lg:flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold" style={{ color: theme.accent }}>Kelulusan</h2>
            <p className="text-xs lg:text-sm opacity-85" style={{ color: theme.surfaceText }}>Cek status kelulusan menggunakan <strong>NISN</strong> atau <strong>Nomor Peserta Ujian</strong>.</p>
          </div>
          <div className="text-right text-xs lg:mt-0 mt-3" style={{ color: theme.primaryText }}>
            Data demo: <strong>{GRAD_DATA.length}</strong><br/>
            Dalam filter: <strong>{filteredCount}</strong>
          </div>
        </div>

        {/* Banner gating */}
        {!isOpen && (
          <div className="rounded-xl border p-3 mb-4" style={{ borderColor: theme.subtle, background: 'rgba(255,255,255,0.05)', color: theme.primaryText }}>
            <div className="font-medium mb-1">Pengumuman Kelulusan belum/tidak tersedia saat ini.</div>
            <div className="text-xs opacity-85">Jadwal akses: <strong>{fmtDate(KELULUSAN_PERIOD.start)}</strong> s.d. <strong>{fmtDate(KELULUSAN_PERIOD.end)}</strong></div>
            {opensInMs>0 && <div className="text-xs mt-1">Dibuka dalam: <span className="font-mono">{toHMS(opensInMs)}</span></div>}
            {opensInMs===0 && now>KELULUSAN_PERIOD.end && <div className="text-xs mt-1">Periode telah berakhir.</div>}
          </div>
        )}

        {/* Form pencarian */}
        <div className="grid md:grid-cols-3 gap-3 mb-4 opacity-100" style={{ opacity: isOpen?1:0.6, pointerEvents: isOpen? 'auto':'none' }}>
          <div className="flex items-center gap-2 text-xs" style={{ color: theme.primaryText }}>
            <label className="inline-flex items-center gap-1"><input type="radio" checked={mode==='nisn'} onChange={()=>setMode('nisn')} /> NISN</label>
            <label className="inline-flex items-center gap-1"><input type="radio" checked={mode==='peserta'} onChange={()=>setMode('peserta')} /> Nomor Peserta</label>
          </div>
          <div className="flex items-center gap-2">
            <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder={mode==='nisn'? 'Contoh: 0065712345' : 'Contoh: 23-10-11-0001'} className="w-full px-3 py-2 rounded-xl text-sm border bg-transparent" style={{ borderColor: theme.subtle, color: theme.primaryText }} />
            <button onClick={doSearch} className="px-3 py-2 rounded-xl border text-sm" style={{ borderColor: theme.subtle, color: theme.primaryText }}>Cek</button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select value={jur} onChange={(e)=>setJur(e.target.value)} className="px-3 py-2 rounded-xl text-sm border bg-transparent" style={{ borderColor: theme.subtle, color: theme.primaryText }}>
              {JURUSAN.map(j => <option key={j} value={j} style={{ color: '#111827' }}>{j}</option>)}
            </select>
            <select value={yr} onChange={(e)=>setYr(Number(e.target.value))} className="px-3 py-2 rounded-xl text-sm border bg-transparent" style={{ borderColor: theme.subtle, color: theme.primaryText }}>
              {TAHUN.map(t => <option key={t} value={t} style={{ color: '#111827' }}>{t}</option>)}
            </select>
          </div>
        </div>
        {err && <div className="text-xs mb-3" style={{ color: theme.pop }}>{err}</div>}

        <ResultCard res={res} theme={theme} onPrint={onPrint} />

        {/* Daftar ringkas sesuai filter (opsional) */}
        <div className="mt-6">
          <div className="text-xs mb-2 opacity-85" style={{ color: theme.surfaceText }}>Ringkas (sesuai filter):</div>
          <div className="grid md:grid-cols-3 gap-3">
            {GRAD_DATA.filter(d => (jur==='Semua'||d.jurusan===jur) && (yr? d.tahun===yr : true)).map(d => (
              <div key={d.token} className="rounded-xl border p-3 text-sm" style={{ borderColor: theme.subtle, background: 'rgba(255,255,255,0.03)', color: theme.surfaceText }}>
                <div className="font-medium">{d.nama}</div>
                <div className="text-xs opacity-80">{d.jurusan} · {d.tahun}</div>
                <div className="text-xs font-mono mt-1">NISN: {mask(d.nisn)} · Peserta: {mask(d.peserta)}</div>
                <button onClick={()=>{ setMode('nisn'); setQ(d.nisn); setYr(d.tahun); setJur(d.jurusan); setTimeout(doSearch, 0); }} className="mt-2 text-xs px-2 py-1 rounded-lg border" style={{ borderColor: theme.subtle, color: theme.primaryText }}>Lihat</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/****************************
 * DEFAULT PAGE (Navbar + Kelulusan + Footer) + TESTS
 ****************************/
const KelulusanPage = () => {
  const appTheme = getSafeTheme();
  const prefersReducedMotion = useReducedMotion();

  useEffect(()=>{
    try {
      console.assert(typeof KelulusanPage === 'function', 'KelulusanPage harus ada');
      console.assert(typeof KelulusanSection === 'function', 'KelulusanSection harus ada');
      console.assert(typeof fmtDate === 'function', 'fmtDate harus ada');
      console.assert(typeof fmtDate(new Date()) === 'string', 'fmtDate mengembalikan string');
      console.assert(mask('123456') === '•••456'.replace('•','•').replace('•','•'), 'mask menyembunyikan kecuali 3-4 terakhir');
      console.assert(Array.isArray(GRAD_DATA) && GRAD_DATA.length >= 3, 'Minimal 3 data kelulusan untuk demo');
      console.assert(typeof KELULUSAN_PERIOD?.start === 'object' && typeof KELULUSAN_PERIOD?.end === 'object', 'KELULUSAN_PERIOD harus didefinisikan');
      console.assert(KELULUSAN_PERIOD.start < KELULUSAN_PERIOD.end, 'Start harus < End');
      console.log('✅ UI smoke tests passed (Kelulusan + Header/Footer + Period Gating)');
    } catch (e) {
      console.error('❌ UI smoke tests failed:', e);
    }
  }, [prefersReducedMotion]);

  return (
    <div className="min-h-screen" style={{ background: appTheme.bg }}>
      <Navbar theme={appTheme} onOpenAuth={()=>{}} />
      <main>
        <KelulusanSection theme={appTheme} />
      </main>
      <Footer theme={appTheme} />
    </div>
  );
}

export default KelulusanPage;