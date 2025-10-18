import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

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
const getSafeTheme = (t?: Partial<typeof THEMES.smkn13>) => ({ ...THEMES.smkn13, ...(t || {}) });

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

/****************************
 * HELPERS (validation so we can test)
 ****************************/
function validateForm(f: { nama: string; kelas: string; kontak: string; alasan: string }) {
  if (!f.nama.trim()) return "Nama wajib diisi";
  if (!f.kelas.trim()) return "Kelas wajib diisi";
  if (!f.kontak.trim()) return "Kontak wajib diisi";
  return null;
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
              style={{ background: theme.smkn13.accent, color: "#1b1b1b" }}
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
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold" style={{ background: '#F2C94C', color: "#111827" }}>13</div>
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
 * OSIS SECTION (+ A11Y & Typography polish + Popup Form Demo)
 ****************************/
export default function OsisPage() {
  const safeTheme = getSafeTheme();

  // Focus refs for accessibility
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  // === FORM MINAT (state & handlers) ===
  const [formOpen, setFormOpen] = useState(false);
  const [night, setNight] = useState(true);
  const [form, setForm] = useState({ nama: "", kelas: "", kontak: "", alasan: "" });
  const [formMsg, setFormMsg] = useState("");
  const formCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const openForm = () => {
    setFormOpen(true);
    setTimeout(() => formCloseBtnRef.current && formCloseBtnRef.current.focus(), 0);
  };
  const closeForm = () => {
    setFormOpen(false);
    setFormMsg("");
  };
  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateForm(form);
    if (err) {
      setFormMsg(err);
      return;
    }
    try {
      const existing = JSON.parse(localStorage.getItem("osis_minat") || "[]");
      existing.push({ ...form, ts: new Date().toISOString() });
      localStorage.setItem("osis_minat", JSON.stringify(existing));
      setFormMsg("Terima kasih! Form terkirim. Kami akan menghubungi kamu.");
      setForm({ nama: "", kelas: "", kontak: "", alasan: "" });
    } catch (_err) {
      setFormMsg("Maaf, terjadi masalah saat menyimpan. Coba lagi.");
    }
  };

  const struktur = [
    { jabatan: "Ketua OSIS", nama: "Ahmad Rizky", kelas: "XII RPL", motto: "Bersatu untuk maju", foto: "https://randomuser.me/api/portraits/men/32.jpg" },
    { jabatan: "Wakil Ketua", nama: "Siti Lestari", kelas: "XI MM", motto: "Disiplin dan tanggung jawab", foto: "https://randomuser.me/api/portraits/women/44.jpg" },
    { jabatan: "Sekretaris", nama: "Bima Saputra", kelas: "XI TKJ", motto: "Tertib administrasi untuk OSIS", foto: "https://randomuser.me/api/portraits/men/52.jpg" },
    { jabatan: "Bendahara", nama: "Nadia Putri", kelas: "X AKL", motto: "Transparansi keuangan", foto: "https://randomuser.me/api/portraits/women/68.jpg" },
    { jabatan: "Humas", nama: "Rangga Firmansyah", kelas: "XII OTKP", motto: "Komunikasi yang baik adalah kunci", foto: "https://randomuser.me/api/portraits/men/75.jpg" },
    { jabatan: "Olahraga", nama: "Doni Pratama", kelas: "XI BDP", motto: "Sportif dalam setiap langkah", foto: "https://randomuser.me/api/portraits/men/85.jpg" },
    { jabatan: "Seni & Budaya", nama: "Ayu Kartika", kelas: "XII MM", motto: "Kreativitas tanpa batas", foto: "https://randomuser.me/api/portraits/women/90.jpg" },
  ];

  const HISTORY = [
    { tahun: 2026, status: "Rencana", periode: "2026/2027", pengurus: struktur.map((p) => ({ ...p, nama: "(TBD)" })) },
    { tahun: 2025, status: "Berjalan", periode: "2025/2026", pengurus: struktur },
    { tahun: 2024, status: "Selesai", periode: "2024/2025", pengurus: struktur.map((p, i) => ({ ...p, nama: `Pengurus ${i + 1} 2024` })) },
    { tahun: 2023, status: "Selesai", periode: "2023/2024", pengurus: struktur.map((p, i) => ({ ...p, nama: `Pengurus ${i + 1} 2023` })) },
  ];

  const galeri = [
    { src: "https://source.unsplash.com/random/1200x800?student,1", thumb: "/example.jpg", alt: "Kegiatan LDKS" },
    { src: "https://source.unsplash.com/random/1200x800?school,2", thumb: "/example.jpg", alt: "Pentas Seni" },
    { src: "https://source.unsplash.com/random/1200x800?event,3", thumb: "/example.jpg", alt: "Lomba Olahraga" },
  ];

  // Lightbox state
  const [lbOpen, setLbOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const startX = useRef(0);
  const onOpen = (i: number) => {
    setIdx(i);
    setLbOpen(true);
  };
  const onClose = () => setLbOpen(false);
  const prev = () => setIdx((i) => (i - 1 + galeri.length) % galeri.length);
  const next = () => setIdx((i) => (i + 1) % galeri.length);

  // Riwayat state
  const [selectedYear, setSelectedYear] = useState(HISTORY[0].tahun);
  const years = HISTORY.map((h) => h.tahun);
  const current = HISTORY.find((h) => h.tahun === selectedYear) || HISTORY[0];

  // Global key handlers + move focus to close button when lightbox opens
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lbOpen) {
        if (e.key === "Escape") onClose();
        if (e.key === "ArrowLeft") prev();
        if (e.key === "ArrowRight") next();
      }
    };
    window.addEventListener("keydown", onKey);
    if (lbOpen && closeBtnRef.current) {
      closeBtnRef.current.focus();
    }
    return () => window.removeEventListener("keydown", onKey);
  }, [lbOpen]);

  /****************************
   * SMOKE TESTS (non-blocking)
   ****************************/
  useEffect(() => {
    try {
      const keys = ["bg", "primary", "primaryText", "surface", "surfaceText", "subtle", "accent"];
      keys.forEach((k) => console.assert((THEMES.smkn13 as any)[k], `Theme key '${k}' missing`));
      console.assert(Array.isArray(NAV) && NAV.length >= 3, "NAV minimal 3 item");
      console.assert(Array.isArray(struktur) && struktur.length >= 5, "Struktur minimal 5");
      console.assert(HISTORY.some((h) => h.status === "Berjalan"), "Harus ada periode 'Berjalan'");
      console.assert(galeri.length >= 1, "Galeri minimal 1 foto");
      // form validator tests
      console.assert(validateForm({ nama: "A", kelas: "XI RPL", kontak: "0812", alasan: "" }) === null, "Form valid seharusnya lolos");
      console.assert(validateForm({ nama: "", kelas: "XI", kontak: "0812", alasan: "" }) !== null, "Form tanpa nama harus gagal");
      console.info("✅ UI smoke tests passed");
    } catch (e) {
      console.error("❌ UI smoke tests failed:", e);
    }
  }, []);

  return (
    <div className="min-h-screen" style={{ background: safeTheme.bg }}>
    <div className="fixed inset-0 z-10">
      <FireCanvas night={night} quality="auto" tempo={0.6} />
      <div className="absolute inset-0 pointer-events-none" style={{
        background: night ?
          "radial-gradient(120% 80% at 50% 20%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.15) 60%, rgba(0,0,0,0.55) 100%)"
          : "radial-gradient(120% 80% at 50% 20%, rgba(255,255,255,0) 0%, rgba(255,255,255,0.08) 60%, rgba(255,255,255,0.35) 100%)"
      }} />
    </div>

    <main className="relative z-[2389283]">

        <Navbar theme={THEMES} />

        {/* Skip link for keyboard users */}
        <a
          href="#osis"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:bg-white focus:text-black focus:px-3 focus:py-1 focus:rounded"
        >
          Lompat ke konten OSIS
        </a>

        <section id="osis" className="py-16 text-[15px] md:text-[17px] leading-relaxed">
          <div className="max-w-5xl mx-auto px-4 text-center">
            <h2
              className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4"
              style={{ color: safeTheme.accent }}
            >
              OSIS SMKN 13 Jakarta
            </h2>
            <p className="text-sm md:text-base mb-10 opacity-90" style={{ color: safeTheme.surfaceText }}>
              Organisasi Siswa Intra Sekolah (OSIS) sebagai wadah pengembangan diri, kepemimpinan, dan kreativitas siswa SMKN 13 Jakarta.
            </p>

            {/* Struktur Organisasi (Tahun berjalan) */}
            <h3 className="text-2xl md:text-[26px] font-bold mb-2" style={{ color: safeTheme.primaryText }}>
              Struktur Organisasi — {HISTORY.find((h) => h.status === "Berjalan")?.periode || "Tahun Berjalan"}
            </h3>
            <p className="text-xs md:text-[13px] mb-6 opacity-85" style={{ color: safeTheme.surfaceText }}>
              Periode aktif saat ini.
            </p>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 mb-12">
              {struktur.map((s) => (
                <motion.div
                  key={s.jabatan}
                  whileHover={{ scale: 1.03 }}
                  className="relative rounded-2xl border p-5 shadow-md flex flex-col items-center group focus-within:ring-2 focus-within:ring-yellow-300"
                  style={{ background: safeTheme.surface, borderColor: safeTheme.subtle }}
                  tabIndex={0}
                  aria-label={`${s.jabatan} ${s.nama}`}
                >
                  <img
                    src={s.foto}
                    alt={`Foto ${s.nama}`}
                    className="w-20 h-20 rounded-full object-cover border mb-3"
                    style={{ borderColor: safeTheme.subtle }}
                  />
                  <h4 className="text-sm font-semibold" style={{ color: safeTheme.accent }}>
                    {s.jabatan}
                  </h4>
                  <p className="text-base" style={{ color: safeTheme.primaryText }}>
                    {s.nama}
                  </p>
                  <div className="text-xs opacity-85 mt-1" style={{ color: safeTheme.surfaceText }}>
                    Kelas: {s.kelas}
                  </div>
                  <div className="text-xs italic opacity-75" style={{ color: safeTheme.surfaceText }}>
                    "{s.motto}"
                  </div>
                  {/* Tooltip biodata (shows on hover/focus) */}
                  <div className="absolute bottom-full mb-2 hidden group-hover:block group-focus:block bg-black/90 text-white text-xs rounded-lg px-2 py-1 whitespace-nowrap">
                    {s.kelas} · "{s.motto}"
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Riwayat Kepengurusan */}
            <h3 className="text-2xl md:text-[26px] font-bold mb-3" style={{ color: safeTheme.primaryText }}>
              Riwayat Kepengurusan OSIS
            </h3>
            <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
              {years.map((y) => (
                <button
                  key={y}
                  onClick={() => setSelectedYear(y)}
                  className="px-3 py-1.5 rounded-full border text-sm focus:ring-2 focus:ring-yellow-300"
                  aria-pressed={selectedYear === y}
                  aria-label={`Tampilkan kepengurusan tahun ${y}`}
                  style={{
                    borderColor: safeTheme.subtle,
                    background: selectedYear === y ? safeTheme.accent : "transparent",
                    color: selectedYear === y ? "#111827" : safeTheme.primaryText,
                  }}
                >
                  {y}
                </button>
              ))}
            </div>
            <div className="mb-10">
              <div className="text-sm mb-4 opacity-85" style={{ color: safeTheme.surfaceText }}>
                Periode {current.periode} — <span className="italic">{current.status}</span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                {current.pengurus.map((p) => (
                  <div
                    key={`${current.tahun}-${p.jabatan}`}
                    className="relative rounded-2xl border p-5 flex flex-col items-center group focus-within:ring-2 focus-within:ring-yellow-300"
                    role="group"
                    aria-label={`${p.jabatan} ${p.nama}`}
                    style={{ background: safeTheme.surface, borderColor: safeTheme.subtle }}
                    tabIndex={0}
                  >
                    {p.foto && (
                      <img
                        src={p.foto}
                        alt={`Foto ${p.nama}`}
                        className="w-16 h-16 rounded-full object-cover border mb-2"
                        style={{ borderColor: safeTheme.subtle }}
                      />
                    )}
                    <div className="text-xs font-semibold" style={{ color: safeTheme.accent }}>
                      {p.jabatan}
                    </div>
                    <div className="text-sm" style={{ color: safeTheme.primaryText }}>
                      {p.nama}
                    </div>
                    {p.kelas && (
                      <div className="text-[11px] opacity-85" style={{ color: safeTheme.surfaceText }}>
                        Kelas: {p.kelas}
                      </div>
                    )}
                    {p.motto && (
                      <div className="text-[11px] italic opacity-75" style={{ color: safeTheme.surfaceText }}>
                        "{p.motto}"
                      </div>
                    )}
                    {p.kelas && (
                      <div className="absolute bottom-full mb-2 hidden group-hover:block group-focus:block bg-black/90 text-white text-xs rounded-lg px-2 py-1 whitespace-nowrap">
                        {p.kelas} · "{p.motto}"
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Visi & Misi OSIS (konten tambahan) */}
            <h3 className="text-2xl md:text-[26px] font-bold mb-3" style={{ color: safeTheme.primaryText }}>
              Visi & Misi OSIS
            </h3>
            <div className="grid gap-4 md:grid-cols-2 text-left mb-12">
              <div className="rounded-2xl border p-5" style={{ background: safeTheme.surface, borderColor: safeTheme.subtle }}>
                <h4 className="font-semibold mb-2" style={{ color: safeTheme.accent }}>
                  Visi
                </h4>
                <p className="opacity-90" style={{ color: safeTheme.primaryText }}>
                  Menjadi organisasi siswa yang berintegritas, kreatif, dan inklusif untuk mendukung budaya sekolah yang unggul.
                </p>
              </div>
              <div className="rounded-2xl border p-5" style={{ background: safeTheme.surface, borderColor: safeTheme.subtle }}>
                <h4 className="font-semibold mb-2" style={{ color: safeTheme.accent }}>
                  Misi
                </h4>
                <ul className="list-disc list-inside space-y-1" style={{ color: safeTheme.primaryText }}>
                  <li>Mengembangkan kepemimpinan dan karakter siswa.</li>
                  <li>Mendorong kegiatan akademik, seni, olahraga, dan sosial.</li>
                  <li>Mewadahi aspirasi dan partisipasi aktif seluruh siswa.</li>
                </ul>
              </div>
            </div>

            {/* Prestasi OSIS */}
            <h3 className="text-2xl md:text-[26px] font-bold mb-4" style={{ color: safeTheme.primaryText }}>
              Prestasi
            </h3>
            <div className="grid md:grid-cols-2 gap-4 mb-12 text-left">
              {[
                { title: "Juara 1 Lomba Debat Bahasa Inggris Tingkat Kota" },
                { title: "Juara Umum Porseni SMK se-Jakarta" },
              ].map((p) => (
                <motion.div
                  key={p.title}
                  whileHover={{ scale: 1.02 }}
                  className="rounded-2xl border p-5"
                  style={{ background: safeTheme.surface, borderColor: safeTheme.subtle }}
                >
                  <p className="text-sm md:text-[15px]" style={{ color: safeTheme.primaryText }}>
                    {p.title}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Galeri OSIS */}
            <h3 className="text-2xl md:text-[26px] font-bold mb-4" style={{ color: safeTheme.primaryText }}>
              Galeri Kegiatan
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 mb-12">
              {galeri.map((g, i) => (
                <motion.button
                  key={g.alt}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => onOpen(i)}
                  className="rounded-2xl overflow-hidden border shadow-md text-left focus:ring-2 focus:ring-yellow-300"
                  aria-label={`Buka foto: ${g.alt}`}
                  style={{ borderColor: safeTheme.subtle }}
                >
                  <img src={g.thumb} alt={g.alt} className="w-full h-48 object-cover" />
                  <p className="text-xs p-2" style={{ color: safeTheme.primaryText }}>
                    {g.alt}
                  </p>
                </motion.button>
              ))}
            </div>

            {/* CTA Partisipasi */}
            <div
              className="rounded-2xl border p-6 text-left flex flex-col md:flex-row md:items-center md:justify-between gap-3"
              style={{ background: safeTheme.surface, borderColor: safeTheme.subtle }}
            >
              <div>
                <h3 className="text-lg font-semibold" style={{ color: safeTheme.primaryText }}>
                  Ingin berkontribusi di OSIS?
                </h3>
                <p className="text-sm opacity-85" style={{ color: safeTheme.primaryText }}>
                  Isi formulir minat bergabung. Kami akan menghubungi kamu saat rekrutmen dibuka.
                </p>
              </div>
              <button
                onClick={openForm}
                className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium focus:ring-2 focus:ring-yellow-300"
                aria-haspopup="dialog"
                aria-controls="form-minat"
                aria-label="Buka popup formulir minat bergabung OSIS"
                style={{ background: safeTheme.accent, color: "#111827" }}
              >
                Form Minat Bergabung
              </button>
            </div>

            {/* Kontak */}
            <h3 className="text-2xl md:text-[26px] font-bold mt-12 mb-4" style={{ color: safeTheme.primaryText }}>
              Kontak OSIS
            </h3>
            <p className="text-sm opacity-90" style={{ color: safeTheme.surfaceText }}>
              IG: <a href="https://instagram.com/osis.smkn13" className="underline">@osis.smkn13</a> · Email: osis@smkn13.sch.id
            </p>
          </div>
        </section>

        {/* POPUP FORM MINAT */}
        {formOpen && (
          <div
            id="form-minat"
            className="fixed inset-0 z-[70]"
            role="dialog"
            aria-modal="true"
            aria-label="Form Minat Bergabung OSIS"
            style={{ background: "rgba(0,0,0,0.65)" }}
          >
            <div className="absolute inset-0" onClick={closeForm} aria-hidden="true" />
            <div className="relative max-w-lg mx-auto mt-20 bg-white text-black rounded-2xl shadow-2xl border p-5">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-lg font-semibold">Form Minat Bergabung OSIS</h4>
                <button
                  ref={formCloseBtnRef}
                  onClick={closeForm}
                  aria-label="Tutup formulir"
                  className="px-2 py-1 rounded-lg border text-xs"
                >
                  Tutup ✕
                </button>
              </div>
              <p className="text-xs text-gray-600 mb-3">
                Data ini hanya untuk keperluan rekrutmen OSIS. Wajib isi kolom bertanda *.
              </p>
              <form onSubmit={onSubmit} className="space-y-3">
                <label className="block">
                  <span className="text-sm font-medium">Nama Lengkap *</span>
                  <input
                    name="nama"
                    value={form.nama}
                    onChange={onChange}
                    required
                    className="mt-1 w-full border rounded-lg px-3 py-2"
                    placeholder="Nama kamu"
                  />
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-sm font-medium">Kelas *</span>
                    <input
                      name="kelas"
                      value={form.kelas}
                      onChange={onChange}
                      required
                      className="mt-1 w-full border rounded-lg px-3 py-2"
                      placeholder="Contoh: XI RPL"
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium">Kontak (WA/Email) *</span>
                    <input
                      name="kontak"
                      value={form.kontak}
                      onChange={onChange}
                      required
                      className="mt-1 w-full border rounded-lg px-3 py-2"
                      placeholder="08xxx atau email"
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="text-sm font-medium">Alasan Bergabung</span>
                  <textarea
                    name="alasan"
                    value={form.alasan}
                    onChange={onChange}
                    rows={3}
                    className="mt-1 w-full border rounded-lg px-3 py-2"
                    placeholder="Ceritakan singkat motivasimu"
                  />
                </label>
                {formMsg && (
                  <div className="text-sm p-2 rounded bg-green-50 border border-green-200 text-green-700">{formMsg}</div>
                )}
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button type="button" onClick={closeForm} className="px-4 py-2 rounded-xl border text-sm">
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-sm font-medium"
                    style={{ background: THEMES.smkn13.accent, color: "#111827" }}
                  >
                    Kirim
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* LIGHTBOX */}
        {lbOpen && (
          <div
            className="fixed inset-0 z-[60]"
            role="dialog"
            aria-modal="true"
            aria-label="Galeri OSIS"
            style={{ background: "rgba(0,0,0,0.85)" }}
          >
            <button
              ref={closeBtnRef}
              aria-label="Tutup galeri"
              onClick={onClose}
              className="absolute top-4 right-4 px-3 py-2 rounded-lg border text-sm focus:ring-2 focus:ring-yellow-300"
              style={{ borderColor: safeTheme.subtle, color: "#fff", background: "rgba(0,0,0,0.2)" }}
            >
              Tutup ✕
            </button>

            <div
              className="h-full flex items-center justify-center select-none"
              onTouchStart={(e) => {
                startX.current = e.touches[0].clientX;
              }}
              onTouchEnd={(e) => {
                const dx = e.changedTouches[0].clientX - startX.current;
                if (dx > 40) prev();
                if (dx < -40) next();
              }}
            >
              <button
                onClick={prev}
                aria-label="Foto sebelumnya"
                className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 px-3 py-2 rounded-lg border text-sm focus:ring-2 focus:ring-yellow-300"
                style={{ borderColor: safeTheme.subtle, color: "#fff" }}
              >
                ‹
              </button>
              <img
                src={galeri[idx].src}
                alt={galeri[idx].alt}
                className="max-h-[80vh] max-w-[92vw] object-contain rounded-xl border"
                style={{ borderColor: safeTheme.subtle }}
              />
              <button
                onClick={next}
                aria-label="Foto berikutnya"
                className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 px-3 py-2 rounded-lg border text-sm focus:ring-2 focus:ring-yellow-300"
                style={{ borderColor: safeTheme.subtle, color: "#fff" }}
              >
                ›
              </button>
              <div className="absolute bottom-6 left-0 right-0 text-center text-xs" aria-live="polite">
                <span style={{ color: "#fff" }}>
                  {idx + 1} / {galeri.length} — {galeri[idx].alt}
                </span>
              </div>
            </div>
          </div>
        )}

        <Footer theme={THEMES} />
    </main>
    </div>
  );
}
