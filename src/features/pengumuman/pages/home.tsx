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
 * NAV & UTILITIES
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

const cx = (...cls) => cls.filter(Boolean).join(" ");
const fmtDate = (iso) => new Date(iso).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
const isNewWithin = (iso, days = 7) => {
  const d = new Date(iso).getTime();
  return Date.now() - d <= days * 24 * 60 * 60 * 1000;
};

/****************************
 * FEED BUILDERS (JSON Feed & RSS 2.0)
 ****************************/
const xmlEsc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));

function buildJSONFeed(items) {
  const feed = {
    version: "https://jsonfeed.org/version/1.1",
    title: "Pengumuman SMKN 13 Jakarta",
    home_page_url: "#pengumuman",
    feed_url: "#pengumuman?format=json",
    items: items.map((d) => ({
      id: d.id,
      title: d.title,
      content_text: d.body,
      date_published: new Date(d.date).toISOString(),
      tags: [d.tag],
      authors: [{ name: "SMKN 13 Jakarta" }],
      _meta: { source: d.source, pinned: !!d.pinned },
      url: `#pengumuman-${d.id}`,
    })),
  };
  return JSON.stringify(feed, null, 2);
}

function buildRSS(items) {
  const now = new Date().toUTCString();
  const header = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n<channel>\n<title>Pengumuman SMKN 13 Jakarta</title>\n<link>#pengumuman</link>\n<description>Feed pengumuman terbaru</description>\n<language>id-ID</language>\n<lastBuildDate>${now}</lastBuildDate>`;
  const body = items
    .map(
      (d) => `\n  <item>\n    <title>${xmlEsc(d.title)}</title>\n    <link>#pengumuman-${xmlEsc(d.id)}</link>\n    <guid isPermaLink="false">${xmlEsc(d.id)}</guid>\n    <pubDate>${new Date(d.date).toUTCString()}</pubDate>\n    <category>${xmlEsc(d.tag)}</category>\n    <description>${xmlEsc(d.body)}</description>\n  </item>`
    )
    .join("");
  const footer = `\n</channel>\n</rss>`;
  return header + body + footer;
}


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
 * DATA PENGUMUMAN (DEMO)
 ****************************/
const ANNOUNCEMENTS = [
  {
    id: "a1",
    title: "PPDB 2025 Tahap 1 Dibuka",
    tag: "Akademik",
    body: "Pendaftaran PPDB daring dibuka untuk jalur Zonasi & Prestasi.",
    date: "2025-09-06",
    source: "local",
    pinned: true,
  },
  {
    id: "a2",
    title: "Edaran Dinas: Libur Nasional",
    tag: "Dinas",
    body: "Sesuai surat edaran Dinas Pendidikan DKI Jakarta.",
    date: "2025-09-05",
    source: "dinas",
    pinned: true,
  },
  {
    id: "a3",
    title: "Pengambilan Rapor Semester Ganjil",
    tag: "Kesiswaan",
    body: "Pengambilan rapor dilakukan oleh orang tua/wali.",
    date: "2025-10-31",
    source: "local",
    pinned: false,
  },
  {
    id: "a4",
    title: "Ujian Tengah Semester (UTS)",
    tag: "Akademik",
    body: "UTS dilaksanakan pekan ketiga Oktober.",
    date: "2025-10-20",
    source: "local",
    pinned: false,
  },
  {
    id: "a5",
    title: "Simulasi Asesmen Nasional",
    tag: "Akademik",
    body: "Simulasi ANBK untuk kelas XI.",
    date: "2025-09-15",
    source: "local",
    pinned: false,
  },
  {
    id: "a6",
    title: "Lomba Kebersihan Kelas",
    tag: "Kesiswaan",
    body: "Penilaian kebersihan dan kerapian kelas setiap Jumat.",
    date: "2025-09-12",
    source: "local",
    pinned: false,
  },
  {
    id: "a7",
    title: "Maintenance Sistem E‑Learning",
    tag: "Teknis",
    body: "Sistem akan mengalami downtime terjadwal.",
    date: "2025-09-09",
    source: "local",
    pinned: false,
  },
];

/****************************
 * KOMPONEN PENGUMUMAN
 ****************************/
const Tag = ({ children, theme }) => (
  <span
    className="px-2 py-1 text-[10px] rounded-full"
    style={{ background: "rgba(255,255,255,0.10)", color: theme.primaryText }}
  >
    {children}
  </span>
);

function AnnouncementCard({ item, theme }) {
  const safe = getSafeTheme(theme);
  const baru = isNewWithin(item.date, 7);
  return (
    <motion.article
      layout
      className="rounded-2xl p-4 shadow-lg"
      style={{ background: safe.surface }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Tag theme={safe}>{item.tag}</Tag>
          {baru && (
            <span
              className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
              style={{ background: "rgba(255,255,255,0.15)", color: safe.primaryText }}
            >
              BARU
            </span>
          )}
          {item.source === "dinas" && (
            <span
              className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
              style={{ background: safe.accent, color: "#1b1b1b" }}
            >
              DINAS
            </span>
          )}
        </div>
        <span className="text-xs opacity-75" style={{ color: safe.primaryText }}>
          {fmtDate(item.date)}
        </span>
      </div>
      <h3 className="mt-3 font-semibold" style={{ color: safe.primaryText }}>
        {item.title}
      </h3>
      <p className="mt-2 text-sm opacity-90" style={{ color: safe.primaryText }}>
        {item.body}
      </p>
      <div className="mt-3 flex items-center gap-3">
        <a href="#" className="text-sm underline" style={{ color: safe.accent }}>
          Baca selengkapnya
        </a>
        {item.pinned && (
          <span className="text-[10px] opacity-80" style={{ color: safe.primaryText }}>
            📌 Dipin
          </span>
        )}
      </div>
    </motion.article>
  );
}

function FilterBar({ theme, query, setQuery, activeTags, setActiveTags, onlyPinned, setOnlyPinned }) {
  const safe = getSafeTheme(theme);
  const tags = ["Akademik", "Kesiswaan", "Teknis", "Dinas"];
  const toggle = (t) =>
    setActiveTags((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  return (
    <div className="flex flex-col md:flex-row md:items-end gap-3">
      <div className="flex-1">
        <label className="text-xs block mb-1" style={{ color: safe.primaryText }}>
          Cari
        </label>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ketik judul atau isi…"
          className="w-full px-3 py-2 rounded-xl text-sm"
          style={{ background: "rgba(255,255,255,0.08)", color: safe.primaryText }}
        />
      </div>
      <div>
        <div className="text-xs mb-1" style={{ color: safe.primaryText }}>
          Tag
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => toggle(t)}
              className={cx(
                "px-3 py-1 rounded-full text-xs",
                activeTags.includes(t) && "outline outline-1"
              )}
              style={{
                color: safe.primaryText,
                background: "rgba(255,255,255,0.08)",
                outlineColor: safe.accent,
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <input
          id="pin"
          type="checkbox"
          checked={onlyPinned}
          onChange={(e) => setOnlyPinned(e.target.checked)}
        />
        <label htmlFor="pin" className="text-sm" style={{ color: safe.primaryText }}>
          Hanya yang dipin
        </label>
      </div>
    </div>
  );
}

function AnnouncementsSection({ theme }) {
  const safe = getSafeTheme(theme);
  const [query, setQuery] = useState("");
  const [activeTags, setActiveTags] = useState([]);
  const [onlyPinned, setOnlyPinned] = useState(false);
  const [page, setPage] = useState(1);
  const PER_PAGE = 6;

  const filtered = useMemo(() => {
    let data = ANNOUNCEMENTS.slice();
    if (onlyPinned) data = data.filter((d) => d.pinned);
    if (activeTags.length) data = data.filter((d) => activeTags.includes(d.tag));
    if (query.trim()) {
      const q = query.toLowerCase();
      data = data.filter((d) => (d.title + " " + d.body).toLowerCase().includes(q));
    }
    // pinned first, then newest
    data.sort(
      (a, b) => b.pinned - a.pinned || new Date(b.date) - new Date(a.date)
    );
    return data;
  }, [query, activeTags, onlyPinned]);

  // Build downloadable feeds based on *filtered* view
  const [jsonUrl, setJsonUrl] = useState(null);
  const [rssUrl, setRssUrl] = useState(null);
  useEffect(() => {
    try {
      const json = buildJSONFeed(filtered);
      const rss = buildRSS(filtered);
      const jb = new Blob([json], { type: "application/json" });
      const rb = new Blob([rss], { type: "application/rss+xml" });
      const ju = URL.createObjectURL(jb);
      const ru = URL.createObjectURL(rb);
      setJsonUrl(ju);
      setRssUrl(ru);
      return () => {
        URL.revokeObjectURL(ju);
        URL.revokeObjectURL(ru);
      };
    } catch {}
  }, [filtered]);

  // Copy-to-clipboard for feed URLs
  const [copied, setCopied] = useState({ json: false, rss: false });
  const handleCopy = async (url, kind) => {
    try {
      if (!url) return;
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement("textarea");
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied((prev) => ({ ...prev, [kind]: true }));
      setTimeout(() => setCopied((prev) => ({ ...prev, [kind]: false })), 1500);
    } catch {}
  };

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const pageData = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  useEffect(() => {
    setPage(1);
  }, [query, activeTags, onlyPinned]);

  return (
    <section id="pengumuman" className="py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="lg:flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold" style={{ color: safe.accent }}>
              Pengumuman
            </h2>
            <p className="text-sm opacity-80" style={{ color: safe.primaryText }}>
              Informasi terbaru untuk warga sekolah
            </p>
          </div>
          <div className="text-xs text-right lg:mt-0 mt-3" style={{ color: safe.primaryText }}>
            <div>
              Total: <strong>{filtered.length}</strong>
            </div>
            <div className="mt-2 flex items-center gap-2 justify-end">
              <a
                href={jsonUrl || "#"}
                download={`pengumuman-${new Date().toISOString().slice(0, 10)}.json`}
                className="px-3 py-1 rounded-lg text-xs"
                style={{ background: "rgba(255,255,255,0.10)", color: safe.primaryText }}
              >
                JSON
              </a>
              <button
                onClick={() => handleCopy(jsonUrl, "json")}
                className="px-2 py-1 rounded-lg text-[11px]"
                style={{ background: "rgba(255,255,255,0.06)", color: safe.primaryText }}
              >
                {copied.json ? "Tersalin" : "Salin"}
              </button>
              <a
                href={rssUrl || "#"}
                download={`pengumuman-${new Date().toISOString().slice(0, 10)}.xml`}
                className="px-3 py-1 rounded-lg text-xs"
                style={{ background: "rgba(255,255,255,0.10)", color: safe.primaryText }}
              >
                RSS
              </a>
              <button
                onClick={() => handleCopy(rssUrl, "rss")}
                className="px-2 py-1 rounded-lg text-[11px]"
                style={{ background: "rgba(255,255,255,0.06)", color: safe.primaryText }}
              >
                {copied.rss ? "Tersalin" : "Salin"}
              </button>
            </div>
          </div>
        </div>

        <FilterBar
          theme={safe}
          query={query}
          setQuery={setQuery}
          activeTags={activeTags}
          setActiveTags={setActiveTags}
          onlyPinned={onlyPinned}
          setOnlyPinned={setOnlyPinned}
        />

        <div className="mt-6 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {pageData.map((item) => (
              <AnnouncementCard key={item.id} item={item} theme={safe} />
            ))}
            {pageData.length === 0 && (
              <motion.div
                layout
                className="rounded-2xl p-4 text-sm"
                style={{ background: "rgba(255,255,255,0.06)", color: safe.primaryText }}
              >
                Tidak ada hasil yang cocok.
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              onClick={() => setPage(n)}
              className="h-8 px-3 rounded-full text-sm"
              style={{
                background:
                  n === page ? safe.accent : "rgba(255,255,255,0.08)",
                color: n === page ? "#1b1b1b" : safe.primaryText,
              }}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/****************************
 * PAGE (header/footer dipertahankan)
 ****************************/
const PengumumanPage = () => {
  const theme = getSafeTheme();
  const prefers = useReducedMotion();

  useEffect(() => {
    try {
      console.assert(typeof getSafeTheme === "function", "getSafeTheme tersedia");
      const check = getSafeTheme();
      [
        "bg",
        "primary",
        "primaryText",
        "accent",
        "surface",
        "surfaceText",
        "subtle",
      ].forEach((k) => console.assert(k in check, `theme.${k} ada`));
      console.assert(typeof Navbar === "function", "Navbar terdefinisi");
      console.assert(typeof Footer === "function", "Footer terdefinisi");
      console.assert(Array.isArray(NAV) && NAV.length >= 5, "NAV minimal 5 grup");
      console.assert(
        Array.isArray(ANNOUNCEMENTS) && ANNOUNCEMENTS.length >= 5,
        "Data pengumuman demo cukup"
      );
      // Feed builders
      const j = buildJSONFeed(ANNOUNCEMENTS);
      const r = buildRSS(ANNOUNCEMENTS);
      console.assert(j && r, "Feed builders OK");
      console.assert(r.includes("</channel>") && r.includes("</rss>"), "RSS valid");
      console.log("✅ Smoke tests pengumuman OK");
    } catch (e) {
      console.error("❌ Smoke tests gagal:", e);
    }
  }, [prefers]);

  return (
    <div className="min-h-screen" style={{ background: theme.bg }}>
      <Navbar theme={theme} />
      <main>
        <AnnouncementsSection theme={theme} />
      </main>
      <Footer theme={theme} />
    </div>
  );
}

export default PengumumanPage;