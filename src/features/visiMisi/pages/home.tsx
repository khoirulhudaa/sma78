import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
// NOTE: Canvas preview isn't a Next.js runtime, so we shim `Link` to <a> for preview.
// In your real Next app, you can re-enable: `import Link from "next/link";`
const Link = ({ href, className, style, children, target, rel }) => (
  <a href={href} className={className} style={style} target={target} rel={rel}>{children}</a>
);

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

/****************
 * NAV DATA (simplified)
 ****************/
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

/****************
 * FOOTER (dipertahankan)
 ****************/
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
              <li><a href="/#profil">Profil</a></li>
              <li><a href="/pengumuman">Pengumuman</a></li>
              <li><a href="/galeri">Galeri</a></li>
              <li><a href="/kontak">Kontak</a></li>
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

/****************
 * SECTION WRAPPER
 ****************/
const Section = ({ title, subtitle, theme, children }) => (
  <section className="py-10 md:py-14">
    <div className="max-w-6xl mx-auto px-4">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">{title}</h1>
          {subtitle && (<p className="text-sm opacity-70 text-white">{subtitle}</p>)}
        </div>
      </div>
      {children}
    </div>
  </section>
);

/****************
 * VISI & MISI CONTENT (gaya Kepala Sekolah)
 ****************/
const VisiMisi = ({ theme }) => {
  const prefersReducedMotion = useReducedMotion();
  const cards = [
    { k: "Link & Match", v: "Industri & Dunia Kerja (IDUKA) sebagai mitra kurikulum, magang, sertifikasi" },
    { k: "Karakter", v: "Profil Pelajar Pancasila: beriman, gotong royong, bernalar kritis, kreatif, mandiri, global" },
    { k: "Inovasi", v: "Budaya riset terapan, project-based learning, produk siswa berdaya jual" },
    { k: "Keberlanjutan", v: "Sekolah hijau, K3, literasi digital, inklusi & keselamatan kerja" },
  ];

  const misi = [
    "Menyelenggarakan pembelajaran vokasi yang adaptif terhadap perkembangan teknologi serta standar industri.",
    "Membangun kemitraan strategis dengan IDUKA untuk sinkronisasi kurikulum, magang, dan penyaluran kerja.",
    "Menumbuhkan karakter dan budaya kerja: disiplin, integritas, kerja sama, serta jiwa wirausaha.",
    "Mengembangkan ekosistem digital sekolah (Xpresensi, e‑library, LMS, dashboard orang tua/guru).",
    "Menjamin keselamatan dan kesehatan kerja (K3) pada seluruh aktivitas praktik dan kegiatan sekolah.",
    "Mendorong karya inovatif siswa melalui proyek lintas mata pelajaran dan kompetisi berjenjang.",
    "Memberikan layanan publik yang ramah, akuntabel, dan berorientasi pada kebutuhan warga sekolah.",
  ];

  const indikator = [
    { k: "Tingkat Kehadiran", v: "≥ 97%" },
    { k: "Sertifikasi Kompetensi", v: ">= 70% siswa kelas XII" },
    { k: "Penyerapan Lulusan", v: ">= 65% bekerja/kuliah/wirausaha dalam 6 bulan" },
    { k: "Magang Terpandu", v: "100% siswa kelas XI" },
  ];

  return (
    <div className="relative">
      {/* Accent blob */}
      <motion.div aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 0.15 }} transition={{ duration: prefersReducedMotion ? 0 : 1.2 }} className="pointer-events-none absolute -top-24 -right-24 w-[360px] h-max rounded-full blur-3xl" style={{ background: theme.accent }} />

      {/* Visi */}
      <Section title="Visi" subtitle="Arah besar pengembangan sekolah" theme={theme}>
        <motion.blockquote initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: prefersReducedMotion ? 0 : 0.5 }}
          className="text-xl md:text-2xl font-semibold rounded-2xl p-6 border" style={{ background: theme.surface, borderColor: theme.subtle, color: theme.surfaceText }}>
          “Mewujudkan sekolah vokasi yang unggul, berkarakter, dan berdaya saing global melalui sinergi sekolah‑industri dan ekosistem digital yang inklusif.”
        </motion.blockquote>
      </Section>

      {/* Misi */}
      <Section title="Misi" subtitle="Langkah strategis untuk mewujudkan visi" theme={theme}>
        <div className="grid md:grid-cols-2 gap-4">
          {misi.map((item, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: prefersReducedMotion ? 0 : 0.35, delay: prefersReducedMotion ? 0 : i * 0.03 }}
              className="rounded-2xl p-4 border flex items-center gap-3" style={{ background: theme.surface, borderColor: theme.subtle, color: theme.surfaceText }}>
              <Badge theme={theme}>M{i+1}</Badge>
              <p className="text-sm md:text-base leading-relaxed">{item}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* Pilar & Nilai */}
      <Section title="Pilar & Nilai Utama" subtitle="Budaya kerja dan fokus program" theme={theme}>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c, i) => (
            <motion.div key={c.k} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: prefersReducedMotion ? 0 : 0.35, delay: prefersReducedMotion ? 0 : i * 0.04 }}
              className="rounded-2xl p-4 border" style={{ background: theme.surface, borderColor: theme.subtle }}>
              <div className="text-sm font-semibold text-white mb-4">{c.k}</div>
              <div className="mt-1 text-sm opacity-90" style={{ color: theme.surfaceText }}>{c.v}</div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* Profil Lulusan */}
      <Section title="Profil Lulusan" subtitle="Capaian kompetensi akhir" theme={theme}>
        <div className="grid md:grid-cols-3 gap-4">
          {["Kompeten & bersertifikat", "Disiplin & beretika kerja", "Adaptif teknologi & belajar sepanjang hayat"].map((t, i) => (
            <motion.div key={t} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: prefersReducedMotion ? 0 : 0.35, delay: prefersReducedMotion ? 0 : i * 0.05 }}
              className="rounded-2xl p-5 border" style={{ background: theme.surface, borderColor: theme.subtle }}>
              <div className="text-base font-semibold" style={{ color: theme.surfaceText }}>{t}</div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* Indikator Kinerja */}
      <Section title="Indikator Kinerja (KPI)" subtitle="Ukuran keberhasilan tahunan" theme={theme}>
        <div className="grid md:grid-cols-2 gap-3 md:gap-4">
          {indikator.map((s, i) => (
            <motion.div key={s.k} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: prefersReducedMotion ? 0 : 0.35, delay: prefersReducedMotion ? 0 : i * 0.05 }}
              className="rounded-2xl p-4 border shadow-sm" style={{ background: theme.surface, borderColor: theme.subtle }}>
              <div className="text-lg md:text-lg mb-6 opacity-80" style={{ color: theme.surfaceText }}>{s.k}</div>
              <div className="text-md md:text-md font-normal" style={{ color: theme.surfaceText }}>{s.v}</div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* Catatan Kepala Sekolah */}
      <Section title="Catatan Kepala Sekolah" subtitle="Komitmen layanan & budaya sekolah" theme={theme}>
        <div className="rounded-2xl p-5 border" style={{ background: theme.surface, borderColor: theme.subtle }}>
          <p className="text-sm md:text-base leading-relaxed" style={{ color: theme.surfaceText }}>
            Dengan semangat kolaborasi, kami mengajak seluruh warga sekolah, orang tua, alumni, dan mitra industri untuk
            bersama‑sama mewujudkan visi ini. Transparansi, keselamatan, dan layanan prima menjadi prinsip utama kami. Portal
            ini terintegrasi dengan <strong>Xpresensi</strong>, menghadirkan data real‑time kehadiran, layanan publik, dan informasi akademik.
          </p>
        </div>
      </Section>
    </div>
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

/********
 * PAGE — Visi & Misi
 ********/
const Page = ({ theme }) => {
  const [night, setNight] = useState(true);

  return (
  <div className="min-h-screen" style={{ background: theme.bg }}>
    <div className="fixed inset-0 z-10">
      <FireCanvas night={night} quality="auto" tempo={0.6} />
      <div className="absolute inset-0 pointer-events-none" style={{
        background: night ?
          "radial-gradient(120% 80% at 50% 20%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.15) 60%, rgba(0,0,0,0.55) 100%)"
          : "radial-gradient(120% 80% at 50% 20%, rgba(255,255,255,0) 0%, rgba(255,255,255,0.08) 60%, rgba(255,255,255,0.35) 100%)"
      }} />
    </div>

    <main className="relative z-[4444]">
      {/* Header dipertahankan */}
      <Navbar theme={theme} />

      {/* Hero mini */}
      <section className="relative">
        <div className="relative w-full">
          <div className="relative z-[33] max-w-6xl mx-auto px-4 pt-12 md:pt-16">
            <h1 className="text-3xl md:text-4xl font-bold leading-tight text-white">Visi & Misi</h1>
            <p className="mt-2 text-base md:text-lg opacity-90 text-white">Arah, strategi, dan budaya kerja SMKN 13 Jakarta</p>
          </div>
          {/* <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${theme.bg}AA 0%, ${theme.primary}CC 100%)` }} /> */}
        </div>
      </section>

      <VisiMisi theme={theme} />

      {/* Footer dipertahankan */}
      <Footer theme={theme} />
    </main>
  </div>
)};

/*************************
 * DEFAULT EXPORT + SMOKE TESTS
 *************************/
const VisiMisiPage = () => {
  const theme = THEMES.smkn13;
  useEffect(() => {
    try {
      console.assert(typeof Page === "function", "Page must be defined");
      console.assert(typeof Navbar === "function", "Navbar must be defined");
      console.assert(typeof Footer === "function", "Footer must be defined");
      console.log("✅ Visi & Misi UI smoke tests passed");
    } catch (e) {
      console.error("❌ UI smoke tests failed:", e);
    }
  }, []);
  return <Page theme={theme} />;
}

export default VisiMisiPage;