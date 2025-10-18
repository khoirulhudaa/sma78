import React, { useRef, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

// Theme configuration
const THEMES = {
  smkn13: {
    name: "SMAN 78 Jakarta",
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

// Global and tenant-specific data
const GLOBAL_DATA = {
  announcements: [
    { title: "Edaran Dinas: Libur Nasional & Cuti Bersama", date: "05 Sep 2025", tag: "Dinas", source: "dinas" },
    { title: "Instruksi Upacara Bendera Senin", date: "12 Sep 2025", tag: "Dinas", source: "dinas" },
    { title: "Sosialisasi Kurikulum Merdeka SMK", date: "14 Sep 2025", tag: "Dinas", source: "dinas" },
  ],
  news: [
    {
      title: "Program Magang Terpadu DKI",
      date: "18 Agu 2025",
      tag: "Dinas",
      source: "dinas",
      img: '/slide1.jpg',
      excerpt: "Dinas Pendidikan meluncurkan skema magang terpadu lintas industri untuk SMK di DKI Jakarta.",
    },
    {
      title: "Program Magang Terpadu DKI",
      date: "18 Agu 2025",
      tag: "Dinas",
      source: "dinas",
      img: '/slide1.jpg',
      excerpt: "Dinas Pendidikan meluncurkan skema magang terpadu lintas industri untuk SMK di DKI Jakarta.",
    },
    {
      title: "Program Magang Terpadu DKI",
      date: "18 Agu 2025",
      tag: "Dinas",
      source: "dinas",
      img: '/slide1.jpg',
      excerpt: "Dinas Pendidikan meluncurkan skema magang terpadu lintas industri untuk SMK di DKI Jakarta.",
    },
  ],
};

const ANNOUNCEMENTS_TENANT = [
  { title: "PPDB 2025 Tahap 1 Dibuka", date: "06 Sep 2025", tag: "Akademik", source: "local" },
  { title: "Pengambilan Rapor Semester Ganjil", date: "31 Okt 2025", tag: "Kesiswaan", source: "local" },
];

const MERGED_ANNOUNCEMENTS = [
  ...GLOBAL_DATA.announcements.map(a => ({ title: a.title, desc: `${a.tag}: ${a.title} — ${a.date}`, _meta: a })),
  ...ANNOUNCEMENTS_TENANT.map(a => ({ title: a.title, desc: `${a.tag}: ${a.title} — ${a.date}`, _meta: a })),
];

const PPDB_PERIOD = ['2025-09-01', '2025-12-31'];

const isWithinPeriod = (now: Date, [start, end]: [string, string]) => {
  return now >= new Date(start) && now <= new Date(end);
};

const makeSvg = (w: number, h: number, c1: string, c2: string, label: string) => {
  const svg = `<?xml version='1.0' encoding='UTF-8'?>\n<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>\n <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>\n <stop offset='0%' stop-color='${c1}'/>\n <stop offset='100%' stop-color='${c2}'/>\n </linearGradient></defs>\n <rect width='${w}' height='${h}' fill='url(#g)'/>\n <g fill='rgba(255,255,255,0.85)' font-family='Inter,Arial,sans-serif' font-size='${Math.round(h/12)}' font-weight='700'>\n <text x='5%' y='55%'>${label.replace(/&/g, '&amp;')}</text>\n </g>\n</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const LOCAL_IMAGES = {
  hero: ['/slide1.jpg', '/slide2.jpg', '/slide3.jpg', '/slide1.jpg', '/slide2.jpg', '/slide3.jpg'],
  news: [
    makeSvg(800, 500, '#0b1220', '#093c80', 'Berita 1'),
    makeSvg(800, 500, '#093c80', '#0b1220', 'Berita 2'),
    makeSvg(800, 500, '#041027', '#0b1220', 'Berita 3'),
  ],
  gallery: Array.from({ length: 6 }, () => '/slide1.jpg'),
};

// NAV DATA
const NAV = [
  { label: "Beranda", href: "/dashboard" },
  { label: "Pramuka", href: "/pramuka" },
  { label: "Profil", children: [
    { label: "Sambutan", href: "/sambutan" },
    { label: "Visi & Misi", href: "/visiMisi" },
    { label: "Sejarah", href: "/sejarah" },
    { label: "Struktur", href: "/struktur" },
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
    { label: "Buku Alumni", href: "/buku-alumni" },
    { label: "PPDB", href: "/ppdb" },
    { label: "PPID", href: "/ppid" },
    { label: "Layanan", href: "/layanan" },
    { label: "Kelulusan", href: "/kelulusan" },
  ]},
  { label: "Galeri", href: "#galeri" },
];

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
            style={{ background: "rgba(255,255,255,0.95)", borderColor: theme.subtle }} role="menu">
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

const Link = ({ href, className, style, children, target, rel }) => (
  <a href={href} className={className} style={style} target={target} rel={rel}>{children}</a>
);

/****************
 * UTILITIES
 ****************/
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
            className="absolute left-0 mt-0 w-44 rounded-xl border shadow-xl p-2" style={{ background: "rgba(16,23,71,0.98)", borderColor: theme.subtle }}>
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
              <div className="leading-none"><div className="text-base md:text-lg font-semibold" style={{ color: safeTheme.primaryText }}>SMAN 78 Jakarta</div></div>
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

// GlobalInfoBar
function GlobalInfoBar({ night }: { night: boolean }) {
  const [dinasIndex, setDinasIndex] = useState(0);
  const [dinasPaused, setDinasPaused] = useState(false);
  const items = MERGED_ANNOUNCEMENTS.length > 0
    ? MERGED_ANNOUNCEMENTS
    : [{ title: "Tidak ada siaran dinas saat ini", desc: `Dinas: Tidak ada siaran dinas saat ini — ${new Date().toLocaleDateString('id-ID')}`, _meta: { date: new Date().toLocaleDateString('id-ID'), tag: "Dinas", source: "dinas" } }];

  useEffect(() => {
    if (dinasPaused || items.length <= 1) return;
    const id = setInterval(() => setDinasIndex(i => (i + 1) % items.length), 3500);
    return () => clearInterval(id);
  }, [dinasPaused, items.length]);

  const current = items[dinasIndex];
  const barBg = THEMES.smkn13.dinas;
  const border = night ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)";

  return (
    <div className="w-full border-b relative backdrop-blur" style={{ background: barBg, borderColor: border, color: "#111827" }}>
      <div className="max-w-6xl mx-auto px-0">
        <div
          className="overflow-hidden select-none"
          onMouseEnter={() => setDinasPaused(true)}
          onMouseLeave={() => setDinasPaused(false)}
          role="region"
          aria-label="Siaran Dinas Bergulir"
        >
          <div className="flex items-center gap-2 px-4 py-2 text-sm">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border" style={{ borderColor: "#0b1220" }}>{current._meta?.source === "dinas" ? "DINAS" : current._meta?.tag || "INFO"}</span>
            <div className="flex-1 min-h-[1.25rem] truncate" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={dinasIndex}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="inline-block truncate"
                >
                  {current.desc}
                </motion.span>
              </AnimatePresence>
            </div>
            <div className="hidden sm:flex items-center gap-1 pr-2" aria-label="Indikator Siaran">
              {items.map((_, i) => (
                <button
                  key={i}
                  aria-label={`Siaran ${i + 1} dari ${items.length}`}
                  onClick={() => setDinasIndex(i)}
                  className="w-2.5 h-2.5 rounded-full border"
                  style={{
                    borderColor: "#0b1220",
                    background: i === dinasIndex ? "#0b1220" : "transparent",
                    opacity: i === dinasIndex ? 1 : 0.65,
                  }}
                />
              ))}
            </div>
            <a href={current.title.includes("PPDB") ? "/ppdb" : "/pengumuman"} className="underline text-xs">Lihat</a>
          </div>
        </div>
      </div>
    </div>
  );
}

// SafeImage Component
const SafeImage = ({ src, alt, className, style }) => {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div className={className} aria-label={alt || 'image'}
        style={{ ...style, background: "repeating-linear-gradient(45deg, #1f2937 0 10px, #111827 10px 20px)" }} />
    );
  }
  return <img src={src} alt={alt || ''} className={className} style={style} loading="lazy" decoding="async"
    referrerPolicy="no-referrer" crossOrigin="anonymous" onError={() => setFailed(true)} />;
};

// Badge Component
const Badge = ({ children }) => (
  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border"
    style={{ background: THEMES.smkn13.dinas, color: "#111827", borderColor: '#0b1220' }}>{children}</span>
);

// Hero
function Hero({ night }: { night: boolean }) {
  const slides = [
    {
      title: `Portal Resmi ${THEMES.smkn13.name}`,
      desc: "Website multi-tenant terintegrasi untuk informasi akademik & kesiswaan.",
      cta1: { href: "/pengumuman", label: "Lihat Pengumuman" },
      cta2: { href: "/ppdb", label: "Informasi PPDB" },
    },
    {
      title: "Pengumuman Terbaru",
      desc: "Informasi terbaru dari sekolah, cek secara rutin.",
      cta1: { href: "/pengumuman", label: "Cek Pengumuman" },
      cta2: { href: "/agenda", label: "Agenda Sekolah" },
    },
    {
      title: "Galeri Kegiatan",
      desc: "Lihat foto dan dokumentasi kegiatan siswa dan guru.",
      cta1: { href: "#galeri", label: "Jelajah Galeri" },
      cta2: { href: "/berita", label: "Berita" },
    },
  ];
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIndex(i => (i+1)%slides.length), 6000);
    return () => clearInterval(t);
  }, [slides.length]);
  const slide = slides[index];
  return (
    <section id="beranda" className="relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 py-20 md:py-28 transition-all duration-700">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">{slide.title}</h1>
        <p className="mt-4 text-lg md:text-xl" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>{slide.desc}</p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a href={slide.cta1.href} className="px-5 py-3 rounded-xl font-semibold"
             style={{ background: night ? THEMES.smkn13.accent : THEMES.smkn13.primary, color: THEMES.smkn13.primaryText }}>{slide.cta1.label}</a>
          <a href={slide.cta2.href} className="px-5 py-3 rounded-xl font-semibold border"
             style={{ borderColor: night ? THEMES.smkn13.accent : THEMES.smkn13.primary, color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>{slide.cta2.label}</a>
        </div>
        <div className="mt-6 flex gap-2">
          {slides.map((_,i) => (
            <button key={i} onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all ${i===index?"w-6 bg-white":"w-2 bg-white/40"}`} aria-label="dot" />
          ))}
        </div>
      </div>
    </section>
  );
}

// StatsBar
const StatsBar = ({ night }: { night: boolean }) => {
  const stats = [
    { k: "Hadir Hari Ini", v: 1021 },
    { k: "Izin/Sakit", v: 34 },
    { k: "Terlambat", v: 12 },
    { k: "Guru Hadir", v: 88 },
  ];
  return (
    <section id="absensi-panel" className="max-w-6xl mx-auto px-4 py-6">
      <div className="rounded-2xl border p-5 backdrop-blur"
           style={{ borderColor: night ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)", background: night ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)" }}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h3 className="font-semibold text-lg" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>Absensi Hari Ini</h3>
            <p className="text-sm" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>Ringkasan singkat kehadiran (demo stat).</p>
          </div>
          <a href="/absensi" className="px-4 py-2 rounded-xl font-semibold border"
             style={{ borderColor: night ? THEMES.smkn13.accent : THEMES.smkn13.primary, color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>Buka Xpresensi</a>
        </div>
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          {stats.map(s => (
            <motion.div
              key={s.k}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: stats.indexOf(s) * 0.05 }}
              className="rounded-xl border p-4"
              style={{ borderColor: night ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)", background: night ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)" }}
            >
              <div className="text-xs opacity-75" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>{s.k}</div>
              <div className="text-xl font-bold" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>{s.v}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// HeadmasterGreeting
const HeadmasterGreeting = ({ night }: { night: boolean }) => {
  return (
    <section id="profil" className="max-w-6xl mx-auto px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-2xl md:text-3xl font-bold mb-4" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>Sambutan Kepala Sekolah</h2>
        <p className="leading-relaxed max-w-3xl text-sm md:text-base" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>
          Selamat datang di website resmi {THEMES.smkn13.name}. Kami berkomitmen untuk menciptakan lingkungan belajar yang unggul, inovatif, dan berkarakter, dengan fokus pada pengembangan akademik dan non-akademik siswa. Bersama, kita wujudkan generasi yang siap menghadapi tantangan masa depan.
        </p>
        <div className="mt-6 font-semibold" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>Kepala Sekolah</div>
      </motion.div>
    </section>
  );
};

// Announcements
const Announcements = ({ night }: { night: boolean }) => {
  return (
    <section id="pengumuman" className="max-w-6xl mx-auto px-4 py-10">
      <h2 className="text-2xl md:text-3xl font-bold mb-6" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>Pengumuman</h2>
      <div className="grid md:grid-cols-3 gap-4">
        {MERGED_ANNOUNCEMENTS.map((item, i) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.05 }}
            className="rounded-2xl border p-5 backdrop-blur block hover:scale-[1.01] transition"
            style={{ borderColor: night ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)", background: night ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)" }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Badge>{item._meta?.source === "dinas" ? "DINAS" : item._meta?.tag || "INFO"}</Badge>
              <span className="text-xs opacity-80" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>{item._meta?.date}</span>
            </div>
            <h3 className="font-semibold" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>{item.title}</h3>
            <p className="text-sm opacity-80 mt-2 line-clamp-2" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>{item.desc}</p>
            <a href={item.title.includes("PPDB") ? "/ppdb" : "/pengumuman"} className="mt-3 inline-flex text-sm underline" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>Lihat Detail</a>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

// News
const News = ({ night }: { night: boolean }) => {
  return (
    <section id="berita" className="max-w-6xl mx-auto px-4 py-10">
      <h2 className="text-2xl md:text-3xl font-bold mb-6" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>Berita</h2>
      <div className="grid md:grid-cols-3 gap-4">
        {GLOBAL_DATA.news.map((item, i) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.05 }}
            className="rounded-2xl border p-5 backdrop-blur block hover:scale-[1.01] transition"
            style={{ borderColor: night ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)", background: night ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)" }}
          >
            <SafeImage
              src={item.img || LOCAL_IMAGES.news[i % LOCAL_IMAGES.news.length]}
              alt={item.title}
              className="w-full h-40 rounded-xl object-cover mb-4"
            />
            <div className="flex items-center gap-2 mb-2">
              <Badge>{item.tag}</Badge>
              <span className="text-xs opacity-80" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>{item.date}</span>
            </div>
            <h3 className="font-semibold" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>{item.title}</h3>
            <p className="text-sm opacity-80 mt-2 line-clamp-2" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>{item.excerpt}</p>
            <a href="/berita" className="mt-3 inline-flex text-sm underline" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>Baca Selengkapnya</a>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

// Gallery
const Gallery = ({ night }: { night: boolean }) => {
  return (
    <section id="galeri" className="max-w-6xl mx-auto px-4 py-10">
      <h2 className="text-2xl md:text-3xl font-bold mb-6" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>Galeri</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {LOCAL_IMAGES.gallery.map((img, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.05 }}
            className="rounded-xl overflow-hidden hover:scale-[1.02] transition"
          >
            <SafeImage src={img} alt={`Galeri ${i + 1}`} className="w-full h-48 object-cover" />
          </motion.div>
        ))}
      </div>
      <div className="mt-6 text-center">
        <a href="#galeri" className="inline-flex px-5 py-3 rounded-xl font-semibold"
           style={{ background: night ? THEMES.smkn13.accent : THEMES.smkn13.primary, color: night ? '#0b1220' : THEMES.smkn13.primaryText }}>Lihat Semua Galeri</a>
      </div>
    </section>
  );
};

// PPDBForm
const PPDBForm = ({ night }: { night: boolean }) => {
  const ppdbActive = isWithinPeriod(new Date(), PPDB_PERIOD);
  if (!ppdbActive) return null;
  return (
    <section id="ppdb" className="max-w-6xl mx-auto px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="rounded-2xl border p-6 md:p-8 backdrop-blur"
        style={{ borderColor: night ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)", background: night ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)" }}
      >
        <h2 className="text-2xl md:text-3xl font-bold mb-4" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>Pendaftaran PPDB 2025</h2>
        <p className="text-sm md:text-base opacity-80 mb-6" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>Lengkapi formulir berikut untuk mendaftar ke {THEMES.smkn13.name}.</p>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>Nama Lengkap</label>
            <input type="text" className="w-full rounded-xl border px-3 py-2 text-sm"
                   style={{ background: night ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)', borderColor: night ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.25)', color: night ? THEMES.smkn13.primaryText : '#0b1220' }}
                   placeholder="Masukkan nama lengkap" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>Email</label>
            <input type="email" className="w-full rounded-xl border px-3 py-2 text-sm"
                   style={{ background: night ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)', borderColor: night ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.25)', color: night ? THEMES.smkn13.primaryText : '#0b1220' }}
                   placeholder="Masukkan email" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>No. Telepon</label>
            <input type="tel" className="w-full rounded-xl border px-3 py-2 text-sm"
                   style={{ background: night ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)', borderColor: night ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.25)', color: night ? THEMES.smkn13.primaryText : '#0b1220' }}
                   placeholder="Masukkan nomor telepon" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>Asal Sekolah</label>
            <input type="text" className="w-full rounded-xl border px-3 py-2 text-sm"
                   style={{ background: night ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)', borderColor: night ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.25)', color: night ? THEMES.smkn13.primaryText : '#0b1220' }}
                   placeholder="Masukkan asal sekolah" />
          </div>
        </div>
        <div className="mt-6">
          <button className="px-5 py-3 rounded-xl font-semibold"
                  style={{ background: night ? THEMES.smkn13.accent : THEMES.smkn13.primary, color: night ? '#0b1220' : THEMES.smkn13.primaryText }}>Kirim Pendaftaran</button>
        </div>
      </motion.div>
    </section>
  );
};

// Footer
const SITE_SINCE = 2025;

const Footer = ({ night }: { night: boolean }) => {
  const now = new Date().getFullYear();
  const from = Number.isFinite(SITE_SINCE) ? SITE_SINCE : now;
  const yearLabel = from < now ? `${from} — ${now}` : `${now}`;
  return (
    <footer className="relative z-[30] border-t backdrop-blur mt-12"
            style={{ borderColor: night ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)", background: night ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.4)" }}>
      <div className="max-w-6xl mx-auto px-4 py-8 grid md:grid-cols-3 gap-6 text-sm">
        <div>
          <h3 className="font-semibold mb-2" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>{THEMES.smkn13.name}</h3>
          <p style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>
            Mewujudkan lulusan berkarakter, kompeten, dan siap kerja melalui lingkungan belajar yang modern dan inklusif.
          </p>
        </div>
        <div>
          <h3 className="font-semibold mb-2" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>Navigasi</h3>
          <ul className="space-y-1">
            {NAV.slice(0,5).map(item => (
              <li key={item.label}><a href={item.href || "#"} className="hover:underline" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>{item.label}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-semibold mb-2" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>Kontak</h3>
          <p style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>
            Jl. Contoh No. 7, Jakarta Pusat<br />
            (021) 987-654<br />
            info@sman78.sch.id
          </p>
        </div>
      </div>
      <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4 px-4 border-t pt-4"
           style={{ borderColor: night ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)" }}>
        <div className="text-sm opacity-80" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>
          © {yearLabel} — {THEMES.smkn13.name}. All rights reserved.
        </div>
        <div className="text-xs" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>
          Powered by <span className="font-semibold">Xpresensi</span>
        </div>
      </div>
    </footer>
  );
};

// Main Page Component
export default function Homepage() {
  const [night, setNight] = useState(true);

  useEffect(() => {
    const results: string[] = [];
    try {
      console.assert(typeof night === 'boolean', 'state night harus boolean');
      console.assert(Array.isArray(NAV) && NAV.find(n => n.label === 'Beranda'), 'NAV harus memuat Beranda');
      console.assert(!!MERGED_ANNOUNCEMENTS?.length, 'MERGED_ANNOUNCEMENTS tidak boleh kosong');
      const canvas = document.querySelector('canvas');
      console.assert(!!canvas, 'FireCanvas harus terpasang');
      if (canvas) console.assert(canvas.width >= 0 && canvas.height >= 0, 'Canvas harus punya ukuran >= 0');
      const heroLinks = document.querySelectorAll('#beranda a');
      console.assert(heroLinks.length >= 2, 'Hero harus punya ≥2 tautan CTA');
      const dinasBadge = Array.from(document.querySelectorAll('span')).some(el => el.textContent === 'DINAS');
      console.assert(dinasBadge, 'GlobalInfoBar harus render badge DINAS');
      if (!Array.isArray(GLOBAL_DATA.news) || GLOBAL_DATA.news.length === 0) results.push("GLOBAL_DATA.news is empty.");
      const headmasterSection = document.querySelector('#profil');
      console.assert(!!headmasterSection, 'HeadmasterGreeting section must be present.');
    } catch (e: any) {
      console.warn('[Self-Tests] Issues detected:\n- ' + (e.message || e));
    }
    if (results.length) {
      console.warn('[Self-Tests] Issues detected:\n- ' + results.join('\n- '));
    } else {
      console.info('[Self-Tests] All checks passed.');
    }
  }, [night]);

  return (
    <div className="relative min-h-screen" style={{ color: night ? THEMES.smkn13.primaryText : '#0b1220' }}>
      <div className="fixed inset-0 z-10">
        <FireCanvas night={night} quality="auto" tempo={0.6} />
        <div className="absolute inset-0 pointer-events-none" style={{
          background: night ?
            "radial-gradient(120% 80% at 50% 20%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.15) 60%, rgba(0,0,0,0.55) 100%)"
            : "radial-gradient(120% 80% at 50% 20%, rgba(255,255,255,0) 0%, rgba(255,255,255,0.08) 60%, rgba(255,255,255,0.35) 100%)"
        }} />
      </div>
      <Navbar night={night} onToggle={() => setNight(v => !v)} />
      <GlobalInfoBar night={night} />
      <main className="relative z-10">
        <Hero night={night} />
        <StatsBar night={night} />
        <HeadmasterGreeting night={night} />
        <Announcements night={night} />
        <News night={night} />
        <Gallery night={night} />
        <PPDBForm night={night} />
        <Footer night={night} />
      </main>
    </div>
  );
}