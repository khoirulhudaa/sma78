import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * PPDB PAGE (Single-file React component)
 * - Header & Footer disertakan di bawah (pertahankan gaya konsisten)
 * - Tanpa dependensi eksternal selain React & framer-motion (Tailwind-ready)
 * - Siap di-split ke Next.js App Router jika dibutuhkan
 */

// === THEME (bisa di-override per-tenant) ===
const THEME = {
  primary: "#1F3B76",
  primaryText: "#ffffff",
  accent: "#F2C94C",
  bg: "#0B1733",
  surface: "#102347",
  surfaceText: "#ffffff",
  subtle: "#2C3F6B",
  muted: "#7B8AB3",
};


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


const cx = (...cls) => cls.filter(Boolean).join(" ");

// === SHARED UI ===
const Chip = ({ children }) => (
  <span className="lg:w-max w-full inline-flex items-center rounded-full px-2.5 py-1 lg:py-0.5 text-xs border border-white/15 bg-white/10 backdrop-blur">
    {children}
  </span>
);

const Badge = ({ children }) => (
  <span className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium border border-white/15 bg-white/5">
    {children}
  </span>
);

const Card = ({ className = "", children }) => (
  <div className={cx("rounded-2xl border border-white/10 bg-white/5 p-5", className)}>
    {children}
  </div>
);

const Section = ({ id, title, subtitle, children }) => (
  <section id={id} className="relative py-10 md:py-14">
    <div className="max-w-6xl mx-auto px-4">
      <div className="mb-6 md:mb-8">
        <h2 className="text-2xl md:text-3xl font-semibold text-white">{title}</h2>
        {subtitle && (
          <p className="text-sm md:text-base text-white/70 mt-1">{subtitle}</p>
        )}
      </div>
      {children}
    </div>
  </section>
);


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
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold" style={{ background: theme.smkn13.accent, color: "#111827" }}>13</div>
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

// === CONTENT ===
const Timeline = ({ items = [] }) => (
  <ol className="relative border-s border-white/15 pl-4 space-y-6">
    {items.map((it, i) => (
      <li key={i} className="ms-4">
        <div className="absolute w-2 h-2 rounded-full border-2 border-white/70 bg-[#0B1733] -left-[5px] mt-2" />
        <Card className="bg-white/5">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-white font-medium">{it.title}</h4>
              <p className="text-white/70 text-sm">{it.desc}</p>
            </div>
            <Badge>{it.date}</Badge>
          </div>
        </Card>
      </li>
    ))}
  </ol>
);

const Step = ({ idx, title, desc }) => (
  <div className="relative">
    <div className="flex items-start gap-3">
      <div className="h-7 w-7 rounded-full grid place-items-center border border-white/20 bg-white/10 text-sm font-semibold">
        {idx}
      </div>
      <div>
        <div className="text-white font-medium">{title}</div>
        <div className="text-white/70 text-sm">{desc}</div>
      </div>
    </div>
  </div>
);

const KuotaTable = ({ data }) => (
  <div className="overflow-x-auto">
    <table className="min-w-full text-sm">
      <thead>
        <tr className="text-left text-white/80 border-b border-white/10">
          <th className="py-2">Program Keahlian</th>
          <th className="py-2">Kuota</th>
          <th className="py-2">Peminat</th>
          <th className="py-2">Sisa</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-white/5">
        {data.map((r, i) => (
          <tr key={i} className="hover:bg-white/5">
            <td className="py-2 text-white">{r.nama}</td>
            <td className="py-2">{r.kuota}</td>
            <td className="py-2">{r.peminat}</td>
            <td className="py-2">{Math.max(0, r.kuota - r.peminat)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const FAQ = ({ items }) => {
  const [open, setOpen] = useState(null);
  return (
    <div className="space-y-3">
      {items.map((it, i) => (
        <Card key={i}>
          <button
            className="w-full text-left flex items-center justify-between gap-3"
            onClick={() => setOpen(open === i ? null : i)}
            aria-expanded={open === i}
          >
            <span className="text-white font-medium">{it.q}</span>
            <span className="text-white/70">{open === i ? "−" : "+"}</span>
          </button>
          <AnimatePresence>
            {open === i && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-3 text-white/80 text-sm">{it.a}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      ))}
    </div>
  );
};

const PPDBPage = () => {
  // Mock state
  const [pendaftar, setPendaftar] = useState(237);
  const [jalur, setJalur] = useState("Zonasi");
  const [nama, setNama] = useState("");
  const [nik, setNik] = useState("");
  const [email, setEmail] = useState("");
  const [berkas, setBerkas] = useState(null);
  const [kirimOk, setKirimOk] = useState(false);
  const [noPendaftaran, setNoPendaftaran] = useState("");
  const [hasil, setHasil] = useState(null);

  const jadwal = [
    { title: "Pendaftaran Dibuka", desc: "Form online aktif 24 jam", date: "10 Sep 2025" },
    { title: "Verifikasi Berkas", desc: "Oleh panitia sekolah", date: "11–15 Sep 2025" },
    { title: "Tes/Seleksi (jika ada)", desc: "Jadwal per program keahlian", date: "17 Sep 2025" },
    { title: "Pengumuman Hasil", desc: "Cek di menu Cek Hasil", date: "20 Sep 2025" },
    { title: "Daftar Ulang", desc: "Konfirmasi dan unggah berkas ulang", date: "22–24 Sep 2025" },
  ];

  const kuota = [
    { nama: "RPL", kuota: 108, peminat: 92 },
    { nama: "TKJ", kuota: 108, peminat: 101 },
    { nama: "DKV", kuota: 72, peminat: 66 },
    { nama: "Akuntansi", kuota: 72, peminat: 54 },
  ];

  const faq = [
    { q: "Apakah pendaftaran 100% online?", a: "Ya. Bila terkendala, datang ke Helpdesk PPDB di sekolah pada jam kerja membawa berkas asli." },
    { q: "Apa saja jalur yang tersedia?", a: "Zonasi, Afirmasi, Perpindahan Orang Tua, dan Prestasi (akademik/non-akademik)." },
    { q: "Bagaimana jika salah unggah berkas?", a: "Anda dapat memperbarui unggahan selama masa pendaftaran masih berlangsung." },
  ];

  const handleKirim = (e) => {
    e.preventDefault();
    // Simulasi submit
    setKirimOk(true);
    setPendaftar((n) => n + 1);
    setTimeout(() => setKirimOk(false), 2600);
  };

  const handleCek = (e) => {
    e.preventDefault();
    // Simulasi hasil berdasarkan pola nomor
    if (/^PPDB25-/.test(noPendaftaran)) {
      setHasil({ status: "LULUS", jurusan: "RPL", keterangan: "Silakan daftar ulang pada 22–24 Sep 2025." });
    } else if (noPendaftaran.trim()) {
      setHasil({ status: "MENUNGGU", jurusan: "-", keterangan: "Verifikasi berkas sedang diproses." });
    } else {
      setHasil(null);
    }
  };

  return (
    <div style={{ background: THEME.bg, color: THEME.primaryText }} className="min-h-screen">
      <Navbar />

      {/* HERO */}
      <section id="ppdb" className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-30" style={{ background: `radial-gradient(600px 300px at 20% 0%, ${THEME.accent}, transparent 60%)` }} />
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="text-3xl md:text-5xl font-bold leading-tight">PPDB {new Date().getFullYear()}<br /> SMKN 13 Jakarta</h1>
              <p className="text-white/80 mt-3 text-sm lg:text-lg">
                Terbuka dan transparan. Akses pendaftaran 24/7, pemantauan status real‑time,
                dan bantuan langsung dari panitia.
              </p>
              <div className="lg:flex lg:space-y-0 space-y-2 items-center gap-2 mt-4">
                <Chip>Counter pendaftar: <b className="ml-1">{pendaftar.toLocaleString()}</b></Chip>
                <Chip>Kuota total: 360</Chip>
                <Chip>Jalur aktif: {jalur}</Chip>
              </div>
              <div className="flex gap-3 mt-6">
                <a href="#pendaftaran" className="px-4 py-2 rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 font-medium">Daftar Sekarang</a>
                <a href="#alur" className="px-4 py-2 rounded-xl border border-white/15 hover:bg-white/10 font-medium">Lihat Alur</a>
              </div>
            </div>
            <Card className="md:ml-auto">
              <div className="text-white font-medium">Jadwal Utama PPDB</div>
              <div className="mt-3">
                <Timeline items={jadwal} />
              </div>
              <div className="mt-4 text-xs text-white/70">Catatan: Jadwal dapat berubah sesuai kebijakan Dinas Pendidikan.</div>
            </Card>
          </div>
        </div>
      </section>

      {/* ALUR */}
      <Section id="alur" title="Alur Pendaftaran" subtitle="Ikuti langkah-langkah berikut agar proses berjalan lancar.">
        <div className="grid md:grid-cols-4 gap-4">
          <Step idx={1} title="Registrasi Akun" desc="Masukkan email/WhatsApp yang aktif." />
          <Step idx={2} title="Lengkapi Form" desc="Isi biodata & pilih program keahlian." />
          <Step idx={3} title="Unggah Berkas" desc="KK, Akta, Rapor, SKL/Surat Lulus, dsb." />
          <Step idx={4} title="Kirim & Pantau" desc="Cek status verifikasi dan pengumuman." />
        </div>
      </Section>

      {/* PERSYARATAN */}
      <Section id="persyaratan" title="Persyaratan" subtitle="Rangkum syarat umum dan khusus per jalur.">
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <div className="text-white font-medium mb-2">Syarat Umum</div>
            <ul className="list-disc list-inside text-white/80 text-sm space-y-1">
              <li>Usia maksimal sesuai ketentuan PPDB Dinas Pendidikan.</li>
              <li>Memiliki NIK/KK DKI Jakarta (untuk jalur zonasi).</li>
              <li>Mengisi formulir pendaftaran online dan unggah berkas.</li>
            </ul>
          </Card>
          <Card>
            <div className="text-white font-medium mb-2">Jalur Pendaftaran</div>
            <div className="flex flex-wrap gap-2">
              <Badge>Zonasi</Badge>
              <Badge>Afirmasi</Badge>
              <Badge>Perpindahan Orang Tua</Badge>
              <Badge>Prestasi</Badge>
            </div>
            <p className="text-sm text-white/70 mt-2">Detail nilai minimal/ketentuan tiap jalur mengikuti juknis resmi.</p>
          </Card>
        </div>
      </Section>

      {/* KUOTA */}
      <Section id="kuota" title="Kuota & Peminat" subtitle="Pantau ketersediaan kursi di setiap program keahlian.">
        <Card>
          <KuotaTable data={kuota} />
          <div className="text-xs text-white/60 mt-2">Terakhir diperbarui: {new Date().toLocaleDateString()}</div>
        </Card>
      </Section>

      {/* PENDAFTARAN */}
      <Section id="pendaftaran" title="Formulir Pendaftaran Online" subtitle="Isi data calon peserta didik dengan benar.">
        <Card>
          <form onSubmit={handleKirim} className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-white/80">Nama Lengkap</label>
              <input value={nama} onChange={(e) => setNama(e.target.value)} required className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none" placeholder="Nama sesuai ijazah" />
            </div>
            <div>
              <label className="text-sm text-white/80">NIK</label>
              <input value={nik} onChange={(e) => setNik(e.target.value)} required className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none" placeholder="16 digit" />
            </div>
            <div>
              <label className="text-sm text-white/80">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none" placeholder="email@contoh.com" />
            </div>
            <div>
              <label className="text-sm text-white/80">Jalur Pendaftaran</label>
              <select value={jalur} onChange={(e) => setJalur(e.target.value)} className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none">
                <option className="text-black">Zonasi</option>
                <option className="text-black">Afirmasi</option>
                <option className="text-black">Perpindahan Orang Tua</option>
                <option className="text-black">Prestasi</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="text-sm text-white/80">Unggah Berkas (PDF/IMG, zip opsional)</label>
              <input type="file" onChange={(e) => setBerkas(e.target.files?.[0] ?? null)} className="mt-1 block w-full text-sm" />
              <p className="text-xs text-white/60 mt-1">Maks 10MB/berkas. Format: KK, Akta, Rapor, SKL/Surat Lulus, dll.</p>
            </div>
            <div className="md:col-span-2 flex items-center gap-3">
              <button type="submit" className="px-4 py-2 rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 font-medium">Kirim Pendaftaran</button>
              {kirimOk && (
                <span className="text-sm text-emerald-300">Berhasil terkirim! Nomor pendaftaran dikirim via email/WA.</span>
              )}
            </div>
          </form>
        </Card>
        <div className="text-xs text-white/60 mt-3">Dengan mengirim, Anda menyetujui kebijakan privasi & penggunaan data sekolah.</div>
      </Section>

      {/* BIAYA & BEASISWA */}
      <Section id="biaya" title="Biaya Pendidikan & Beasiswa" subtitle="Transparan dan akuntabel.">
        <div className="grid md:grid-cols-3 gap-4">
          <Card>
            <div className="text-white font-medium">Seragam & Atribut</div>
            <div className="text-2xl font-bold mt-2">Rp 1.250.000</div>
            <div className="text-xs text-white/60 mt-1">Opsional cicilan, detail saat daftar ulang.</div>
          </Card>
          <Card>
            <div className="text-white font-medium">Kegiatan Awal Tahun</div>
            <div className="text-2xl font-bold mt-2">Rp 650.000</div>
            <div className="text-xs text-white/60 mt-1">Termasuk MPLS & orientasi.</div>
          </Card>
          <Card>
            <div className="text-white font-medium">Beasiswa</div>
            <p className="text-sm text-white/80 mt-2">Tersedia skema afirmasi & prestasi. Ajukan pada saat pendaftaran (unggah bukti pendukung)."</p>
          </Card>
        </div>
      </Section>

      {/* CEK HASIL */}
      <Section id="hasil" title="Cek Hasil PPDB" subtitle="Masukkan nomor pendaftaran untuk melihat status.">
        <Card>
          <form onSubmit={handleCek} className="flex flex-col md:flex-row gap-3 items-start md:items-end">
            <div className="flex-1 w-full">
              <label className="text-sm text-white/80">Nomor Pendaftaran</label>
              <input value={noPendaftaran} onChange={(e) => setNoPendaftaran(e.target.value)} className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none" placeholder="mis. PPDB25-001234" />
            </div>
            <button type="submit" className="px-4 py-2 rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 font-medium">Cek</button>
          </form>
          {hasil && (
            <Card className="mt-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className={cx("text-sm px-2.5 py-1 rounded-md font-semibold", hasil.status === "LULUS" ? "bg-emerald-500/20 text-emerald-200" : "bg-yellow-500/20 text-yellow-200")}>{hasil.status}</div>
                <div className="text-white/80 text-sm">Program Keahlian: <b className="text-white">{hasil.jurusan}</b></div>
              </div>
              <div className="text-white mt-2 text-sm">{hasil.keterangan}</div>
            </Card>
          )}
        </Card>
      </Section>

      {/* FAQ & KONTAK */}
      <Section id="faq" title="FAQ" subtitle="Pertanyaan yang sering diajukan.">
        <FAQ items={faq} />
      </Section>

      <Section id="kontak" title="Kontak Panitia" subtitle="Butuh bantuan? Hubungi kami.">
        <Card>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <div className="text-white font-medium">Helpdesk PPDB</div>
              <p className="text-sm text-white/80">Senin–Jumat, 08:00–15:00 WIB</p>
            </div>
            <div>
              <div className="text-white">WhatsApp</div>
              <a className="text-sm text-white/80 hover:text-white" href="https://wa.me/6281234567890" target="_blank" rel="noreferrer">+62 812-3456-7890</a>
            </div>
            <div>
              <div className="text-white">Email</div>
              <a className="text-sm text-white/80 hover:text-white" href="mailto:ppdb@smkn13.sch.id">ppdb@smkn13.sch.id</a>
            </div>
          </div>
        </Card>
      </Section>

      <Footer theme={THEMES} />
      {/* BG Decoration */}
      <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden>
        <div className="absolute -top-24 -right-24 w-[520px] h-[520px] rounded-full blur-3xl opacity-20" style={{ background: THEME.primary }} />
        <div className="absolute -bottom-24 -left-24 w-[420px] h-[420px] rounded-full blur-3xl opacity-10" style={{ background: THEME.accent }} />
      </div>
    </div>
  );
}

export default PPDBPage;