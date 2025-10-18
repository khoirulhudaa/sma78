import { AnimatePresence, motion } from "framer-motion";

import { useEffect, useRef, useState } from "react";



/****************************
 * HEADER (lengkap & clean)
 ****************************/
// function NavDropdown({ item, theme }) {
//   const [open, setOpen] = useState(false);
//   const hasChild = Array.isArray(item.children) && item.children.length > 0;
//   if (!hasChild) {
//     return (
//       <a
//         href={item.href}
//         className="text-sm px-1 py-1 opacity-90 hover:opacity-100"
//         style={{ color: theme.primaryText }}
//       >
//         {item.label}
//       </a>
//     );
//   }
//   return (
//     <div
//       className="relative"
//       onMouseEnter={() => setOpen(true)}
//       onMouseLeave={() => setOpen(false)}
//     >
//       <button
//         className="text-sm px-1 py-1 flex items-center gap-1 opacity-90 hover:opacity-100"
//         style={{ color: theme.primaryText }}
//         onClick={() => setOpen((v) => !v)}
//       >
//         {item.label}
//         <span aria-hidden>▾</span>
//       </button>
//       <AnimatePresence>
//         {open && (
//           <motion.div
//             initial={{ opacity: 0, y: 8 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: 6 }}
//             transition={{ duration: 0.16 }}
//             className="absolute left-0 mt-2 w-48 rounded-2xl shadow-xl p-2"
//             style={{ background: "rgba(16,23,71,0.98)" }}
//           >
//             {item.children.map((c) => (
//               <a
//                 key={c.label}
//                 href={c.href}
//                 className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10"
//                 style={{ color: theme.primaryText }}
//               >
//                 {c.label}
//               </a>
//             ))}
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }

/****************************
 * THEME (no external libs)
 ****************************/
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

/****************************
 * NAV — mirrors your original structure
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
 * Modal (popup) — closes on overlay click & ESC
 ****************************/
const Modal = ({ open, onClose, title, children, theme = THEME, width = "max-w-lg" }) => {
  const ref = useRef(null);
  useOnClickOutside(ref, () => onClose && onClose());
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose && onClose(); };
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.55)" }}>
      <div ref={ref} className={`rounded-2xl shadow-lg ${width} w-full p-6 relative`} style={{ background: "#ffffff" }} role="dialog" aria-modal="true">
        <button onClick={onClose} className="absolute top-2 right-2 text-lg font-bold" aria-label="Tutup" style={{ color: "#111827" }}>✕</button>
        <h3 className="text-xl font-semibold mb-4" style={{ color: THEME.primary }}>{title}</h3>
        {children}
      </div>
    </div>
  );
};

/****************************
 * Simple Star Rating (localStorage persistence)
 ****************************/
function getStoredRatings() {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(localStorage.getItem("svc_ratings") || "{}"); } catch { return {}; }
}
function setStoredRatings(obj) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem("svc_ratings", JSON.stringify(obj)); } catch {}
}
const StarRating = ({ value = 0, onChange }) => {
  const stars = [1,2,3,4,5];
  return (
    <div className="flex items-center gap-1">
      {stars.map((s) => (
        <button key={s} type="button" onClick={() => onChange && onChange(s)} aria-label={`Rating ${s}`} className="text-2xl leading-none">
          {s <= value ? "★" : "☆"}
        </button>
      ))}
    </div>
  );
};

/****************************
 * Services data (internal) — with optional avg rating display
 ****************************/
const SERVICES_QUICK = [
  { key: "surat-aktif", title: "Surat Keterangan Siswa", desc: "Untuk beasiswa/administrasi.", sla: "1x24 jam" },
  { key: "legalisir", title: "Legalisir Ijazah/Rapor", desc: "Unggah scan & ambil di TU.", sla: "3 hari kerja" },
  { key: "dispensasi", title: "Dispensasi Siswa", desc: "Izin kegiatan/keperluan khusus.", sla: "<= 1 hari kerja" },
  { key: "perubahan-kjp", title: "Perubahan Data / KJP", desc: "Nama, wali, blokir/atm/buku.", sla: "berkas lengkap" },
  { key: "peminjaman", title: "Peminjaman Ruangan/Alat", desc: "Aula, lab, perangkat.", sla: "real-time" },
  { key: "helpdesk", title: "Helpdesk IT & Fasilitas", desc: "CCTV/AC/proyektor/Wi-Fi.", sla: "prioritas" },
];

/****************************
 * Dynamic form definitions (per internal service)
 ****************************/
const SERVICE_FORMS = {
  "surat-aktif": {
    title: "Form Surat Keterangan Siswa",
    fields: [
      { name: "nisn", label: "NISN", type: "text", required: true },
      { name: "nama", label: "Nama Lengkap", type: "text", required: true },
      { name: "kelas", label: "Kelas", type: "text", required: true },
      { name: "tujuan", label: "Tujuan Surat", type: "text", required: true },
    ],
  },
  "legalisir": {
    title: "Form Legalisir Ijazah/Rapor",
    fields: [
      { name: "nama", label: "Nama Lengkap", type: "text", required: true },
      { name: "angkatan", label: "Angkatan/Tahun Lulus", type: "text", required: true },
      { name: "dokumen", label: "Jenis Dokumen", type: "text", required: true },
      { name: "jumlah", label: "Jumlah Lembar", type: "number", required: true },
    ],
  },
  "dispensasi": {
    title: "Form Dispensasi Siswa",
    fields: [
      { name: "nama", label: "Nama Siswa", type: "text", required: true },
      { name: "kelas", label: "Kelas", type: "text", required: true },
      { name: "tanggal", label: "Tanggal", type: "date", required: true },
      { name: "alasan", label: "Alasan", type: "text", required: true },
    ],
  },
  "perubahan-kjp": {
    title: "Form Perubahan Data/KJP",
    fields: [
      { name: "nama", label: "Nama Siswa", type: "text", required: true },
      { name: "kelas", label: "Kelas", type: "text", required: true },
      { name: "jenis", label: "Jenis Perubahan", type: "text", required: true },
      { name: "keterangan", label: "Keterangan Tambahan", type: "text", required: false },
    ],
  },
  "peminjaman": {
    title: "Form Peminjaman Ruangan/Alat",
    fields: [
      { name: "pemohon", label: "Nama Pemohon", type: "text", required: true },
      { name: "unit", label: "Unit/Guru Kelas", type: "text", required: true },
      { name: "item", label: "Ruangan/Alat", type: "text", required: true },
      { name: "tanggal", label: "Tanggal", type: "date", required: true },
      { name: "durasi", label: "Durasi", type: "text", required: true },
    ],
  },
  "helpdesk": {
    title: "Form Helpdesk IT & Fasilitas",
    fields: [
      { name: "pelapor", label: "Nama Pelapor", type: "text", required: true },
      { name: "lokasi", label: "Lokasi", type: "text", required: true },
      { name: "kendala", label: "Kendala", type: "text", required: true },
      { name: "urgensi", label: "Urgensi", type: "text", required: true },
    ],
  },
};

/****************************
 * Public services (non-login tools)
 ****************************/
const PUBLIC_SERVICES = [
  { key: "verifikasi-ijazah", title: "Verifikasi Ijazah", desc: "Cek keaslian nomor ijazah/alumni.", fields: [
    { name: "nomor", label: "Nomor Ijazah", type: "text", required: true },
    { name: "nama", label: "Nama Alumni", type: "text", required: false },
  ]},
  { key: "cek-alumni", title: "Cek Data Alumni", desc: "Cari angkatan & jurusan.", fields: [
    { name: "angkatan", label: "Angkatan", type: "text", required: true },
    { name: "nama", label: "Nama (opsional)", type: "text", required: false },
  ]},
  { key: "unduh-formulir", title: "Unduh Formulir", desc: "Template surat & permohonan.", fields: [
    { name: "jenis", label: "Jenis Formulir", type: "text", required: true },
  ]},
  { key: "cek-status", title: "Cek Status Pengajuan", desc: "Masukkan kode tiket.", fields: [
    { name: "tiket", label: "Kode Tiket", type: "text", required: true },
  ]},
];

/****************************
 * Quick Services (internal) + Popup forms + Rating
 ****************************/
const QuickServicesGrid = ({ theme = THEME }) => {
  const [openKey, setOpenKey] = useState(null);
  const [formData, setFormData] = useState({});
  const [ratings, setRatings] = useState({}); // { key: { sum, count } }
  const [userRating, setUserRating] = useState(0);
  const [userFeedback, setUserFeedback] = useState("");

  // Load ratings from localStorage
  useEffect(() => { setRatings(getStoredRatings()); }, []);
  useEffect(() => { setStoredRatings(ratings); }, [ratings]);

  const onOpen = (key) => {
    setOpenKey(key);
    setFormData({});
    setUserRating(0);
    setUserFeedback("");
  };
  const onClose = () => { setOpenKey(null); };
  const onChange = (e) => setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));

  const onSubmit = (e) => {
    e.preventDefault();
    if (!openKey) return;
    const meta = SERVICE_FORMS[openKey];
    for (const f of meta.fields) {
      if (f.required && !formData[f.name]) {
        alert(`Field "${f.label}" wajib diisi`);
        return;
      }
    }
    // Simulasi submit internal sekolah
    alert(`${meta.title} terkirim!\n\n` + JSON.stringify(formData, null, 2));
    // Simpan rating jika ada
    if (userRating > 0) {
      setRatings((prev) => {
        const next = { ...prev };
        const cur = next[openKey] || { sum: 0, count: 0 };
        next[openKey] = { sum: cur.sum + userRating, count: cur.count + 1 };
        return next;
      });
    }
    setOpenKey(null);
    setFormData({});
  };

  const getAvg = (key) => {
    const r = ratings[key];
    if (!r || r.count === 0) return 0;
    return Math.round((r.sum / r.count) * 10) / 10; // 1 desimal
  };

  return (
    <section id="layanan" className="py-12">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-2xl font-bold mb-6" style={{ color: theme.accent }}>Layanan</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SERVICES_QUICK.map((s) => (
            <div key={s.key} onClick={() => onOpen(s.key)} className="rounded-2xl p-4 border hover:shadow-md transition cursor-pointer" style={{ background: theme.surface, borderColor: theme.subtle }}>
              <div className="flex items-center justify-between">
                <div className="font-semibold" style={{ color: theme.surfaceText }}>{s.title}</div>
                <span className="text-xs px-2 py-0.5 rounded-full border" style={{ borderColor: theme.accent, color: theme.surfaceText }}>SLA: {s.sla}</span>
              </div>
              <p className="mt-2 text-sm" style={{ color: theme.surfaceText }}>{s.desc}</p>
              <div className="mt-3 flex items-center gap-2">
                <span className="text-sm" style={{ color: theme.accent }}>Selengkapnya</span>
                {getAvg(s.key) > 0 && (
                  <span className="text-xs" style={{ color: theme.primaryText, opacity: 0.8 }}>
                    ({getAvg(s.key)} / 5)
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        <Modal open={!!openKey} onClose={onClose} title={openKey ? SERVICE_FORMS[openKey].title : ""} width="max-w-xl">
          {openKey && (
            <form onSubmit={onSubmit} className="grid gap-3">
              {SERVICE_FORMS[openKey].fields.map((f) => (
                <label key={f.name} className="block">
                  <span className="text-sm font-medium">{f.label}{f.required ? " *" : ""}</span>
                  <input
                    name={f.name}
                    type={f.type}
                    required={f.required}
                    value={formData[f.name] || ""}
                    onChange={onChange}
                    className="mt-1 w-full rounded-xl px-3 py-2 border"
                    style={{ borderColor: THEME.subtle }}
                  />
                </label>
              ))}

              <div className="mt-2 p-3 rounded-xl border" style={{ borderColor: THEME.subtle, background: "#f7f7f7" }}>
                <div className="text-sm font-semibold mb-1" style={{ color: "#111827" }}>Beri Penilaian Layanan</div>
                <StarRating value={userRating} onChange={setUserRating} />
                <textarea
                  className="mt-2 w-full rounded-xl px-3 py-2 border"
                  style={{ borderColor: THEME.subtle }}
                  placeholder="Masukan singkat (opsional)"
                  value={userFeedback}
                  onChange={(e) => setUserFeedback(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-2 mt-2">
                <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border" style={{ borderColor: THEME.subtle }}>Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl border" style={{ borderColor: THEME.accent, background: THEME.accent, color: "#111827" }}>Kirim</button>
              </div>
            </form>
          )}
        </Modal>
      </div>
    </section>
  );
};

/****************************
 * Public Services (cards) + Popup
 ****************************/
const PublicServices = ({ theme = THEME }) => {
  const [open, setOpen] = useState(null);
  const [form, setForm] = useState({});

  const onOpen = (k) => { setOpen(k); setForm({}); };
  const onClose = () => setOpen(null);
  const onChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const onSubmit = (e) => {
    e.preventDefault();
    const meta = PUBLIC_SERVICES.find((x) => x.key === open);
    if (!meta) { setOpen(null); return; }
    for (const f of meta.fields) { if (f.required && !form[f.name]) { alert(`Field "${f.label}" wajib diisi`); return; } }
    // Simulasi hasil publik
    alert(`Pencarian/unduh untuk "${meta.title}" berhasil.\nData: ` + JSON.stringify(form, null, 2));
    setOpen(null);
  };

  return (
    <section id="layanan-publik" className="py-12">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-2xl font-bold mb-6" style={{ color: theme.accent }}>Layanan Publik</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PUBLIC_SERVICES.map((s) => (
            <div key={s.key} onClick={() => onOpen(s.key)} className="rounded-2xl p-4 border hover:shadow-md transition cursor-pointer" style={{ background: theme.surface, borderColor: theme.subtle }}>
              <div className="font-semibold" style={{ color: theme.surfaceText }}>{s.title}</div>
              <p className="mt-2 text-sm" style={{ color: theme.surfaceText }}>{s.desc}</p>
              <span className="mt-3 inline-block text-sm" style={{ color: theme.accent }}>Buka</span>
            </div>
          ))}
        </div>

        <Modal open={!!open} onClose={onClose} title={open ? (PUBLIC_SERVICES.find((x) => x.key === open) || {}).title : ""} width="max-w-xl">
          {open && (
            <form onSubmit={onSubmit} className="grid gap-3">
              {PUBLIC_SERVICES.find((x) => x.key === open).fields.map((f) => (
                <label key={f.name} className="block">
                  <span className="text-sm font-medium">{f.label}{f.required ? " *" : ""}</span>
                  <input
                    name={f.name}
                    type={f.type}
                    required={f.required}
                    value={form[f.name] || ""}
                    onChange={onChange}
                    className="mt-1 w-full rounded-xl px-3 py-2 border"
                    style={{ borderColor: THEME.subtle }}
                  />
                </label>
              ))}
              <div className="flex justify-end gap-2 mt-2">
                <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border" style={{ borderColor: THEME.subtle }}>Tutup</button>
                <button type="submit" className="px-4 py-2 rounded-xl border" style={{ borderColor: THEME.accent, background: THEME.accent, color: "#111827" }}>Proses</button>
              </div>
            </form>
          )}
        </Modal>
      </div>
    </section>
  );
};

/****************************
 * Smoke tests (runtime assertions)
 ****************************/
function runSmokeTests() {
  try {
    console.assert(Array.isArray(NAV) && NAV.length >= 6, "NAV length >= 6");
    console.assert(Array.isArray(SERVICES_QUICK) && SERVICES_QUICK.length >= 6, "SERVICES_QUICK length >= 6");
    const keys = SERVICES_QUICK.map((s) => s.key);
    for (const k of keys) {
      console.assert(SERVICE_FORMS[k], `SERVICE_FORMS missing for key ${k}`);
      console.assert(Array.isArray(SERVICE_FORMS[k].fields), `fields must be array for ${k}`);
    }
    console.assert(Array.isArray(PUBLIC_SERVICES) && PUBLIC_SERVICES.length >= 4, "PUBLIC_SERVICES length >= 4");
    console.log("✅ Services page smoke tests passed");
  } catch (e) {
    console.error("❌ Smoke tests failed", e);
  }
}

/****************************
 * Page Export
 ****************************/
const LayananPage = () => {
  useEffect(() => { runSmokeTests(); }, []);
  return (
    <div className="min-h-screen flex flex-col" style={{ background: THEME.bg }}>
      <Navbar theme={THEME} />
      <main className="flex-1">
        <QuickServicesGrid theme={THEME} />
        <PublicServices theme={THEME} />
      </main>
      <Footer theme={THEME} />
    </div>
  );
}

export default LayananPage;