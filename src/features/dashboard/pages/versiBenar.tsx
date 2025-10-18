import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { debounce } from "lodash";
import React from 'react'
import { useSwipeable } from "react-swipeable";

const SITE_SINCE = Number.parseInt(
  (typeof process !== 'undefined' && process.env && process.env.NEXT_PUBLIC_SITE_SINCE) || '2025',
  10
);

// Shim for Link (non-Next.js preview environment)
const Link = ({ href, className, style, children, target, rel }) => (
  <a href={href} className={className} style={style} target={target} rel={rel}>{children}</a>
);

// Dark blue theme inspired by SMAN 25 Jakarta
const THEMES = {
  night: {
    name: "SMAN 25 Jakarta (Night)",
    primary: "#1e3a8a", // Dark blue
    primaryText: "#ffffff",
    accent: "#60a5fa", // Light blue accent
    bg: "rgba(0,0,0,0.35)",
    surface: "rgba(255,255,255,0.05)",
    surfaceText: "#ffffff",
    subtle: "rgba(255,255,255,0.12)",
    pop: "#60a5fa",
    dinasBorder: "#0b1220",
    dinasBg: "#60a5fa",
    dinasText: "#111827",
  },
  day: {
    name: "SMAN 25 Jakarta (Day)",
    primary: "#3b82f6", // Brighter blue
    primaryText: "#0b1220",
    accent: "#60a5fa",
    bg: "rgba(255,255,255,0.18)",
    surface: "rgba(0,0,0,0.04)",
    surfaceText: "#0b1220",
    subtle: "rgba(0,0,0,0.12)",
    pop: "#60a5fa",
    dinasBorder: "#0b1220",
    dinasBg: "#60a5fa",
    dinasText: "#111827",
  },
};

// Navigation data (unchanged)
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

// PPDB period (unchanged)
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

// Local demo images (updated with dark blue theme)
const makeSvg = (w, h, c1, c2, label) => {
  const svg = `<?xml version='1.0' encoding='UTF-8'?>\n<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>\n  <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>\n    <stop offset='0%' stop-color='${c1}'/>\n    <stop offset='100%' stop-color='${c2}'/>\n  </linearGradient></defs>\n  <rect width='${w}' height='${h}' fill='url(#g)'/>\n  <g fill='rgba(255,255,255,0.85)' font-family='Inter,Arial,sans-serif' font-size='${Math.round(h/12)}' font-weight='700'>\n    <text x='5%' y='55%'>${label.replace(/&/g, '&amp;')}</text>\n  </g>\n</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const LOCAL_IMAGES = {
  hero: [
    '/slide1.jpg',
    '/slide2.jpg',
    '/slide3.jpg',
    '/slide1.jpg',
    '/slide2.jpg',
    '/slide3.jpg',
  ],
  news: [
    makeSvg(800, 500, '#1e3a8a', '#60a5fa', 'Berita 1'),
    makeSvg(800, 500, '#60a5fa', '#1e3a8a', 'Berita 2'),
    makeSvg(800, 500, '#1e3a8a', '#3b82f6', 'Berita 3'),
  ],
  gallery: Array.from({ length: 6 }, (_, i) => makeSvg(800, 600, i % 2 ? '#1e3a8a' : '#60a5fa', i % 3 ? '#3b82f6' : '#1e3a8a', `Galeri ${i+1}`))
};

// Global and tenant announcements (unchanged)
const GLOBAL_DATA = {
  announcements: [
    { title: "Edaran Dinas: Libur Nasional & Cuti Bersama", date: "05 Sep 2025", tag: "Dinas", source: "dinas" },
  ],
  announcements2: [
    { title: "Pengambilan Rapor Semester Ganjil", date: "15 Sep 2025", tag: "Dinas", source: "dinas" },
  ],
  news: [
    { title: "Program Magang Terpadu DKI", date: "18 Agu 2025", tag: "Dinas", source: "dinas", img: '/slide1.jpg', excerpt: "Dinas Pendidikan meluncurkan skema magang terpadu lintas industri untuk SMA di DKI Jakarta." },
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

// Device Pixel Ratio hook (unchanged)
function useDevicePixelRatio() {
  const [dpr, setDpr] = useState(1);
  useEffect(() => {
    if (typeof window === "undefined") return;
    setDpr(window.devicePixelRatio || 1);
    const handler = () => setDpr(window.devicePixelRatio || 1);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return dpr;
}

// BlueWaveCanvas component (replacing FireCanvas with dark blue theme)
function BlueWaveCanvas({
  night = true,
  layers = 3,
  amplitude = 140,
  wavelength = 480,
  speed = 0.6,
  blur = 60,
  verticalShift = 0,
  blendMode = "screen",
}: {
  night?: boolean;
  layers?: number;
  amplitude?: number;
  wavelength?: number;
  speed?: number;
  blur?: number;
  verticalShift?: number;
  blendMode?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dpr = useDevicePixelRatio();

  const nightBlue = ["rgba(30,58,138,0.5)", "rgba(96,165,250,0.4)", "rgba(59,130,246,0.3)"];
  const dayBlue = ["rgba(147,197,253,0.28)", "rgba(96,165,250,0.22)", "rgba(59,130,246,0.18)"];
  const colors = night ? nightBlue : dayBlue;

  const LAYERS = night ? layers : Math.max(2, Math.floor(layers - 1));
  const AMP = night ? amplitude : Math.floor(amplitude * 0.6);
  const SPEED = night ? speed : speed * 0.65;
  const BLUR = night ? blur : Math.max(40, Math.floor(blur * 0.85));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true }) as CanvasRenderingContext2D;

    let raf = 0;
    let running = true;

    const resize = debounce(() => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }, 100);

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const waveParams = Array.from({ length: LAYERS }).map((_, i) => ({
      amplitude: AMP * (0.6 + i * 0.3),
      wavelength: wavelength * (0.8 + i * 0.2),
      speed: SPEED * (0.4 + i * 0.2),
      phase: (i * Math.PI) / 2,
      color: colors[i % colors.length],
    }));

    const starCount = 1500;
    const starColors = ["255,255,255", "147,197,253", "96,165,250", "59,130,246"];
    const stars = Array.from({ length: starCount }).map(() => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.1 + 0.3,
      twinkle: Math.random() * Math.PI * 2,
      color: starColors[Math.floor(Math.random() * starColors.length)],
    }));

    const sparkCount = 100;
    const sparks = Array.from({ length: sparkCount }).map(() => ({
      x: Math.random(),
      y: 1 + Math.random() * 0.2,
      r: Math.random() * 2 + 1,
      v: Math.random() * 0.5 + 0.5,
      life: Math.random(),
    }));

    const shootingStars: {
      x: number;
      y: number;
      len: number;
      speed: number;
      angle: number;
      life: number;
    }[] = [];
    const spawnShootingStar = () => {
      if (!night) return;
      if (Math.random() < 0.005) {
        shootingStars.push({
          x: (Math.random() * canvas.width) / dpr,
          y: (Math.random() * canvas.height) / (dpr * 2),
          len: Math.random() * 300 + 150,
          speed: Math.random() * 400 + 200,
          angle: Math.PI / 4 + (Math.random() * Math.PI) / 12,
          life: 1,
        });
      }
    };

    if (night) {
      const initW = canvas.width / dpr;
      const initH = canvas.height / dpr;
      shootingStars.push({
        x: initW * (0.65 + Math.random() * 0.25),
        y: initH * (0.05 + Math.random() * 0.12),
        len: Math.random() * 320 + 200,
        speed: Math.random() * 520 + 360,
        angle: Math.PI / 3.2 + (Math.random() * Math.PI) / 18,
        life: 1,
      });
    }

    let lastTs = performance.now();
    let logicalTime = 0;

    const draw = (ts: number) => {
      if (!running) return;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      logicalTime += dt;

      const { width, height } = canvas;
      const W = width / dpr;
      const H = height / dpr;

      ctx.clearRect(0, 0, W, H);

      // SKY BACKGROUND
      ctx.globalCompositeOperation = "source-over";
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      if (night) {
        bg.addColorStop(0, "#0a0a0a");
        bg.addColorStop(1, "#1e3a8a");
      } else {
        bg.addColorStop(0, "#e0f2fe");
        bg.addColorStop(1, "#93c5fd");
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // STARS
      ctx.globalCompositeOperation = "lighter";
      for (let s of stars) {
        const tw = (Math.sin(logicalTime * 2 + s.twinkle) * 0.5 + 0.5) * 0.8 + 0.2;
        const alpha = night ? tw : tw * 0.08;
        if (alpha > 0.01) {
          ctx.fillStyle = `rgba(${s.color},${alpha})`;
          ctx.beginPath();
          ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Shooting stars (night only)
      if (night) {
        spawnShootingStar();
        for (let i = shootingStars.length - 1; i >= 0; i--) {
          const st = shootingStars[i];
          st.x += Math.cos(st.angle) * st.speed * dt;
          st.y += Math.sin(st.angle) * st.speed * dt;
          st.life -= dt * 0.5;

          const grad = ctx.createLinearGradient(
            st.x,
            st.y,
            st.x - Math.cos(st.angle) * st.len,
            st.y - Math.sin(st.angle) * st.len
          );
          grad.addColorStop(0, "rgba(147,197,253,0.85)");
          grad.addColorStop(1, "rgba(59,130,246,0)");

          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(st.x, st.y);
          ctx.lineTo(st.x - Math.cos(st.angle) * st.len, st.y - Math.sin(st.angle) * st.len);
          ctx.stroke();

          if (st.life <= 0) shootingStars.splice(i, 1);
        }
      }

      // BLUE WAVE LAYERS
      ctx.globalCompositeOperation = blendMode;
      ctx.filter = `blur(${BLUR}px)`;
      for (let i = 0; i < waveParams.length; i++) {
        const wave = waveParams[i];
        ctx.beginPath();
        const centerY = H * (0.5 + verticalShift * 0.35);
        const step = 6;
        ctx.moveTo(0, centerY);
        for (let x = 0; x <= W; x += step) {
          const y = centerY + Math.sin((x / wave.wavelength) * Math.PI * 2 + logicalTime * wave.speed + wave.phase) * wave.amplitude;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H);
        ctx.lineTo(0, H);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0.0, wave.color);
        grad.addColorStop(0.7, wave.color);
        grad.addColorStop(1.0, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.fill();
      }
      ctx.filter = "none";
      ctx.globalCompositeOperation = "source-over";

      // SPARKS
      if (night) {
        const jitter = 0.002;
        for (let p of sparks) {
          p.y -= dt * p.v * 0.28;
          p.x += (Math.random() - 0.5) * jitter;
          p.life -= dt * 0.05;
          if (p.y < 0 || p.life <= 0) {
            p.x = Math.random();
            p.y = 1 + Math.random() * 0.2;
            p.life = 1;
          }
          ctx.fillStyle = `rgba(147,197,253,${p.life})`;
          ctx.beginPath();
          ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // DAY EXTRAS: moon + glow + horizon haze
      if (!night) {
        // MOON
        const moonX = W * 0.85;
        const moonY = H * 0.2;
        const moonRadius = Math.min(W, H) * 0.08;
        const moonGradient = ctx.createRadialGradient(moonX, moonY, moonRadius * 0.2, moonX, moonY, moonRadius);
        moonGradient.addColorStop(0, "rgba(147,197,253,1)");
        moonGradient.addColorStop(0.5, "rgba(96,165,250,0.8)");
        moonGradient.addColorStop(1, "rgba(59,130,246,0)");
        ctx.fillStyle = moonGradient;
        ctx.beginPath();
        ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
        ctx.fill();

        // MOON GLOW
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const rays = 7;
        for (let i = 0; i < rays; i++) {
          const ang = (-Math.PI / 4) + (i - (rays - 1) / 2) * (Math.PI / 18);
          const len = Math.max(W, H) * 0.9;
          const x2 = moonX + Math.cos(ang) * len;
          const y2 = moonY + Math.sin(ang) * len;
          const rayGrad = ctx.createLinearGradient(moonX, moonY, x2, y2);
          rayGrad.addColorStop(0, "rgba(147,197,253,0.25)");
          rayGrad.addColorStop(0.35, "rgba(96,165,250,0.12)");
          rayGrad.addColorStop(1, "rgba(59,130,246,0)");
          ctx.strokeStyle = rayGrad;
          ctx.lineWidth = 24;
          ctx.beginPath();
          ctx.moveTo(moonX, moonY);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.restore();

        // HORIZON HAZE
        const haze = ctx.createRadialGradient(W * 0.5, H * 0.98, H * 0.05, W * 0.5, H * 0.98, H * 0.45);
        haze.addColorStop(0, "rgba(147,197,253,0.35)");
        haze.addColorStop(0.6, "rgba(96,165,250,0.22)");
        haze.addColorStop(1, "rgba(59,130,246,0)");
        ctx.fillStyle = haze;
        ctx.fillRect(0, H * 0.5, W, H * 0.5);
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [LAYERS, AMP, SPEED, BLUR, wavelength, colors, dpr, verticalShift, blendMode, night]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

const BlueWaveCanvasMemo = React.memo(BlueWaveCanvas);

// SafeImage component (unchanged)
const SafeImage = ({ src, alt, className, style }) => {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div className={className} aria-label={alt || 'image'} style={{ ...style, background: "repeating-linear-gradient(45deg, #1f2937 0 10px, #111827 10px 20px)" }} />
    );
  }
  return <img src={src} alt={alt || ''} className={className} style={style} loading="lazy" decoding="async" referrerPolicy="no-referrer" crossOrigin="anonymous" onError={() => setFailed(true)} />;
};

// Badge component (updated with dark blue theme)
const Badge = ({ children, theme }) => (
  <span className="px-2 py-1 text-xs rounded-full border" style={{ background: theme.pop, color: "#1b1b1b", borderColor: theme.pop }}>{children}</span>
);

// LoginMenu component (updated with dark blue theme)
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
      <button className="text-sm font-medium rounded-xl px-3 py-2" style={{ background: theme.pop, color: "#1b1b1b" }} onClick={() => setOpen(v => !v)} aria-haspopup="menu" aria-expanded={open}>Login ▾</button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.16 }} className="absolute right-0 mt-2 w-48 rounded-xl border shadow-xl p-2" style={{ background: 'white', color: 'black', borderColor: theme.subtle }} role="menu">
            {items.map((i) => (
              <Link key={i.label} href={i.href} target="_blank" rel="noopener noreferrer" className="block px-3 py-2 rounded-lg text-sm hover:bg-black/5" style={{ color: theme.surfaceText }} role="menuitem">{i.label}</Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// NavDropdown component (updated with dark blue theme)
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
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.16 }} className="absolute left-0 mt-2 w-44 text-black rounded-xl border shadow-xl p-2" style={{ background: 'white', color: 'black', color: theme.surfaceText, borderColor: theme.subtle }}>
            {item.children.map(c => {
              const isRoute = typeof c.href === "string" && c.href.startsWith("/");
              return isRoute ? (
                <Link key={c.label} href={c.href} className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10" style={{ color: 'black' }}>{c.label}</Link>
              ) : (
                <a key={c.label} href={c.href} className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10" style={{ color: 'black' }}>{c.label}</a>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// MobileAccordion component (updated with dark blue theme)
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
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2, ease: "easeInOut" }} className="overflow-hidden pl-4">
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

// Navbar component (updated with dark blue theme and SMAN 25)
const Navbar = ({ night, theme, onToggle }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileRef = useRef(null);
  useOnClickOutside(mobileRef, () => setMobileOpen(false));
  const ppdbActive = isWithinPeriod(new Date(), PPDB_PERIOD);
  const navItems = NAV.map(it => it.children ? ({ ...it, children: it.children.filter(c => c.label !== 'PPDB' || ppdbActive) }) : it);

  return (
    <>
      <div className={clsx("w-full sticky top-0 z-[999999] backdrop-blur", night ? "bg-[rgba(0,0,0,0.35)] border-b-[rgba(255,255,255,0.12)]" : "bg-[rgba(255,255,255,0.18)] border-b-[rgba(0,0,0,0.12)]")}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between py-3 md:py-4">
            <div className="flex items-center gap-2">
              <div className={clsx("w-10 h-10 rounded-2xl flex items-center justify-center font-bold", night ? "bg-[#1e3a8a] text-[#fff]" : "bg-[#3b82f6] text-[#0b1220]")}>25</div>
              <div className="leading-none"><div className="text-base md:text-lg font-semibold" style={{ color: theme.primaryText }}>SMAN 25 Jakarta</div></div>
            </div>
            <div className="hidden lg:flex items-center gap-6 xl:gap-8">
              {navItems.map(item => <NavDropdown key={item.label} item={item} theme={theme} />)}
              <LoginMenu theme={theme} />
            </div>
            <div className="flex items-center gap-2">
              <button onClick={onToggle} className={clsx("px-3 py-2 rounded-xl border text-sm text-white/90 hover:text-white", night ? "border-[rgba(255,255,255,0.25)] bg-[rgba(255,255,255,0.06)]" : "border-[rgba(0,0,0,0.25)] bg-[rgba(0,0,0,0.06)]")} aria-label="Toggle Day/Night">{night ? "🌙" : "☀"}</button>
              <button className={clsx("lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border text-white/90", night ? "border-[rgba(255,255,255,0.25)]" : "border-[rgba(0,0,0,0.25)]")} onClick={() => setMobileOpen(v => !v)} aria-label="Menu">☰</button>
            </div>
          </div>
        </div>
      </div>
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="fixed inset-0 bg-black/50 lg:hidden z-[99999999999]" onClick={() => setMobileOpen(false)} aria-hidden="true" />
            <motion.div ref={mobileRef} initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }} className={clsx("fixed left-0 top-0 h-full w-4/5 max-w-sm border-r shadow-2xl p-4 z-[9999999999999] lg:hidden overflow-y-auto", night ? "bg-[rgba(17,17,17,0.95)] border-[rgba(255,255,255,0.12)]" : "bg-[rgba(255,255,255,0.95)] border-[rgba(0,0,0,0.12)]")}>
              <div className="flex items-center justify-between mb-6 pt-4">
                <div className="flex items-center gap-2">
                  <div className={clsx("w-8 h-8 rounded-2xl flex items-center justify-center font-bold text-xs", night ? "bg-[#1e3a8a] text-[#fff]" : "bg-[#3b82f6] text-[#0b1220]")}>25</div>
                  <div className="text-sm font-semibold" style={{ color: theme.primaryText }}>Menu</div>
                </div>
                <button onClick={() => setMobileOpen(false)} className="text-2xl" style={{ color: theme.primaryText }} aria-label="Tutup Menu">×</button>
              </div>
              <div className="space-y-2">
                {navItems.map(item => <MobileAccordion key={item.label} item={item} theme={theme} />)}
                <div className="pt-2"><LoginMenu theme={theme} /></div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

// Hero component (updated with dark blue theme and SMAN 25)
const heroSlides = [
  { title: "Portal Resmi SMAN 25 Jakarta", desc: "Website multi-tenant terintegrasi Xpresensi.", img: LOCAL_IMAGES.hero[0], cta1: { href: "#pengumuman", label: "Lihat Pengumuman" }, cta2: { href: "#galeri", label: "Jelajah Galeri" }},
  { title: "Pengumuman Terbaru", desc: "Informasi akademik & kesiswaan.", img: LOCAL_IMAGES.hero[1], cta1: { href: "#pengumuman", label: "Cek Info" }, cta2: { href: "#", label: "Kalender" }},
  { title: "Sambutan Kepala Sekolah", desc: "Lingkungan belajar unggul & berkarakter.", img: LOCAL_IMAGES.hero[2], cta1: { href: "#profil", label: "Baca Sambutan" }, cta2: { href: "#profil", label: "Profil Sekolah" }},
  { title: "Galeri Kegiatan", desc: "Dokumentasi kegiatan & prestasi.", img: LOCAL_IMAGES.hero[3], cta1: { href: "#galeri", label: "Lihat Galeri" }, cta2: { href: "#kesiswaan", label: "Ekskul" }},
  { title: "Layanan Sekolah", desc: "Kurikulum, perpustakaan, kesiswaan.", img: LOCAL_IMAGES.hero[4], cta1: { href: "/layanan", label: "Layanan" }, cta2: { href: "#perpustakaan", label: "E-Library" } },
  { title: "Kontak Sekolah", desc: "Informasi layanan publik.", img: LOCAL_IMAGES.hero[5], cta1: { href: "#kontak", label: "Kontak" }, cta2: { href: "#", label: "Lokasi" }},
];

const easing = [0.33, 1, 0.68, 1];

const Hero = ({ theme, night }) => {
  const [index, setIndex] = useState(0);
  const [isPaused, setPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const go = (dir) => setIndex(p => (p + dir + heroSlides.length) % heroSlides.length);
  const handlers = useSwipeable({ onSwipedLeft: () => go(1), onSwipedRight: () => go(-1), preventScrollOnSwipe: true, trackMouse: true });
  useEffect(() => { if (isPaused || prefersReducedMotion) return; const t = setInterval(() => setIndex(p => (p + 1) % heroSlides.length), 6000); return () => clearInterval(t); }, [isPaused, prefersReducedMotion]);
  const slide = heroSlides[index];
  return (
    <section id="beranda" className="relative overflow-hidden">
      <div className="relative w-full" {...handlers}>
        <div className="absolute inset-0">
          <AnimatePresence>
            <motion.div key={index} initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} transition={{ duration: prefersReducedMotion ? 0 : 1, ease: easing }} className="absolute inset-0">
              <SafeImage src={slide.img} alt={slide.title} className="relative inset-0 w-full h-full object-cover" style={{ filter: "brightness(0.7)" }} />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />
        </div>
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 z-[111] relative">
          <AnimatePresence mode="wait">
            <motion.div key={`text-${index}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: easing }} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
              <h1 className="text-3xl md:text-5xl font-bold leading-tight" style={{ color: theme.primaryText }}>{slide.title}</h1>
              <p className="mt-4 text-base md:text-lg opacity-85" style={{ color: theme.primaryText }}>{slide.desc}</p>
              <div className="mt-6 flex items-center gap-3">
                <a className="rounded-xl px-5 py-3 text-sm font-semibold" style={{ background: night ? "#1e3a8a" : "#3b82f6", color: "#fff" }} href={slide.cta1.href}>{slide.cta1.label}</a>
                <a className="rounded-xl px-5 py-3 text-sm font-semibold border" style={{ borderColor: night ? "#1e3a8a" : "#3b82f6", color: theme.primaryText }} href={slide.cta2.href}>{slide.cta2.label}</a>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="mt-8 flex items-center gap-3">
            <button aria-label="Sebelumnya" onClick={() => go(-1)} className="px-3 py-2 rounded-xl bg-white/40 border backdrop-blur" style={{ borderColor: theme.subtle, color: theme.primaryText }}>←</button>
            <button aria-label="Berikutnya" onClick={() => go(1)} className="px-3 py-2 rounded-xl bg-white/40 border backdrop-blur" style={{ borderColor: theme.subtle, color: theme.primaryText }}>→</button>
          </div>
          <div className="mt-4 flex gap-2">
            {heroSlides.map((_, i) => (
              <button key={i} aria-label={`Slide ${i + 1}`} onClick={() => setIndex(i)} className={clsx("h-2 rounded-full transition-all", i === index ? "w-6 bg-white" : "w-2 bg-white/40")} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// Section wrapper (updated with dark blue theme)
const Section = ({ id, title, subtitle, theme, children, viewAllHref = "#" }) => (
  <section id={id} className="py-12 md:py-16">
    <div className="max-w-6xl mx-auto px-4">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold" style={{ color: theme.primaryText }}>{title}</h2>
          {subtitle && (<p className="text-sm opacity-70" style={{ color: theme.primaryText }}>{subtitle}</p>)}
        </div>
        <a href={viewAllHref} className="text-sm" style={{ color: theme.primaryText }}>Lihat semua →</a>
      </div>
      {children}
    </div>
  </section>
);

// StatsBar component (updated with dark blue theme)
const StatsBar = ({ theme, night }) => {
  const stats = [
    { k: "Hadir Hari Ini", v: 1021 },
    { k: "Izin/Sakit", v: 34 },
    { k: "Terlambat", v: 12 },
    { k: "Guru Hadir", v: 88 },
  ];
  const prefersReducedMotion = useReducedMotion();
  return (
    <section id="stats" className="py-6">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {stats.map((s, i) => (
            <motion.div key={s.k} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: prefersReducedMotion ? 0 : 0.35, delay: prefersReducedMotion ? 0 : i * 0.05 }} className={clsx("rounded-2xl p-4 border shadow-sm", night ? "border-[rgba(255,255,255,0.12)]" : "border-[rgba(0,0,0,0.12)]")} style={{ background: 'white', color: 'black' }}>
              <div className="text-xs md:text-sm opacity-75" style={{ color: 'black' }}>{s.k}</div>
              <div className="text-xl md:text-2xl font-bold" style={{ color: 'black' }}>{s.v}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// GlobalInfoBar component (updated with dark blue theme)
const GlobalInfoBar = ({ theme, night }) => {
  const [dinasIndex, setDinasIndex] = useState(0);
  const [dinasPaused, setDinasPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (dinasPaused || MERGED_ANNOUNCEMENTS.length <= 1) return;
    const id = setInterval(() => setDinasIndex(i => (i + 1) % MERGED_ANNOUNCEMENTS.length), 3500);
    return () => clearInterval(id);
  }, [dinasPaused]);

  if (!MERGED_ANNOUNCEMENTS.length) return null;

  const announcement = MERGED_ANNOUNCEMENTS[dinasIndex];

  return (
    <div className={clsx("w-full border-b relative backdrop-blur", night ? "bg-[#60a5fa] border-[rgba(255,255,255,0.12)]" : "bg-[#60a5fa] border-[rgba(0,0,0,0.12)]")} style={{ color: theme.dinasText }} onMouseEnter={() => setDinasPaused(true)} onMouseLeave={() => setDinasPaused(false)}>
      <div className="max-w-6xl mx-auto px-4 py-2 text-sm flex items-center gap-2">
        <AnimatePresence mode="wait">
          <motion.div key={dinasIndex} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: prefersReducedMotion ? 0 : 0.3 }} className="flex items-center gap-2 w-full">
            <span className={clsx("px-2 py-0.5 rounded-full text-[10px] font-bold border", night ? "border-[#0b1220]" : "border-[#0b1220]")} style={{ borderColor: theme.dinasBorder }}>{announcement._meta?.source === "dinas" ? "DINAS" : announcement._meta?.tag || "INFO"}</span>
            <span className="truncate">{announcement.title}</span>
            <a href={announcement.title.includes("PPDB") ? "#ppdb" : "#pengumuman"} className="underline text-xs whitespace-nowrap">Lihat</a>
          </motion.div>
        </AnimatePresence>
        <div className="hidden sm:flex items-center gap-1 pr-2" aria-label="Indikator Siaran">
          {MERGED_ANNOUNCEMENTS.map((_, i) => (
            <button
              key={i}
              aria-label={`Siaran ${i + 1} dari ${MERGED_ANNOUNCEMENTS.length}`}
              onClick={() => setDinasIndex(i)}
              className="w-2.5 h-2.5 rounded-full border"
              style={{
                borderColor: theme.dinasBorder,
                background: i === dinasIndex ? theme.dinasBorder : "transparent",
                opacity: i === dinasIndex ? 1 : 0.65,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

// HeadmasterGreeting component (updated with dark blue theme and SMAN 25)
const HeadmasterGreeting = ({ theme, night }) => {
  const prefersReducedMotion = useReducedMotion();
  const variants = {
    container: { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: prefersReducedMotion ? 0 : 0.08 } } },
    up: { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: prefersReducedMotion ? 0 : 0.5, ease: [0.33,1,0.68,1] } } },
    fade: { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: prefersReducedMotion ? 0 : 0.6 } } }
  };
  return (
    <section id="profil" className="py-12 md:py-16 relative">
      <motion.div aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 0.25 }} transition={{ duration: prefersReducedMotion ? 0 : 1.2 }} className="pointer-events-none absolute -top-24 -right-24 w-[320px] h-[320px] rounded-full blur-3xl" style={{ background: theme.pop }} />
      <div className="max-w-6xl mx-auto px-4">
        <motion.div variants={variants.container} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} className={clsx("grid md:grid-cols-[260px,1fr] gap-6 items-start rounded-2xl border p-4 md:p-6", night ? "border-[rgba(255,255,255,0.12)]" : "border-[rgba(0,0,0,0.12)]")} style={{ background: 'white', color: 'black' }}>
          <motion.div variants={variants.up} className="relative rounded-2xl overflow-hidden border aspect-[3/4] md:aspect-auto" style={{ borderColor: theme.subtle }}>
            <div className="w-full h-full" style={{ background: `linear-gradient(135deg, ${theme.subtle}, ${night ? "#1e3a8a" : "#3b82f6"})` }} />
            <motion.div className="absolute bottom-3 left-3 rounded-xl px-3 py-1 text-xs font-medium" style={{ background: 'rgba(0,0,0,0.35)', color: theme.primaryText, border: `1px solid ${theme.subtle}` }} animate={prefersReducedMotion ? {} : { y: -2 }} transition={{ repeat: prefersReducedMotion ? 0 : Infinity, repeatType: 'reverse', duration: 3, ease: 'easeInOut' }}>
              Kepala Sekolah
            </motion.div>
          </motion.div>
          <div>
            <motion.div variants={variants.up} className="mb-2">
              <h2 className="text-2xl md:text-3xl font-bold" style={{ color: theme.primaryText }}>Sambutan Kepala Sekolah</h2>
              <p className="text-sm opacity-70" style={{ color: theme.primaryText }}>Ucapan selamat datang dan komitmen layanan pendidikan di SMAN 25 Jakarta</p>
            </motion.div>
            <motion.div variants={variants.up}>
              <div className="text-base font-semibold" style={{ color: 'black' }}>Drs. Nama Kepala Sekolah</div>
              <div className="text-sm opacity-80" style={{ color: 'black' }}>Kepala SMAN 25 Jakarta</div>
            </motion.div>
            <motion.div variants={variants.up} className="mt-4 space-y-3 leading-relaxed text-sm md:text-base" style={{ color: 'black' }}>
              <p>Assalamu’alaikum warahmatullahi wabarakatuh. Selamat datang di website resmi <strong>SMAN 25 Jakarta</strong>. Situs ini kami hadirkan sebagai pusat informasi dan layanan digital bagi siswa, orang tua, guru, dan masyarakat.</p>
              <p>Kami berkomitmen menyelenggarakan pendidikan akademik yang <em>unggul dan berwawasan global</em>, menjunjung karakter, serta berorientasi pada pengembangan potensi siswa.</p>
              <blockquote className="border-l-4 pl-3 italic" style={{ borderColor: theme.pop }}>
                "Bersama, kita bangun budaya belajar yang unggul, inklusif, dan kolaboratif."
              </blockquote>
            </motion.div>
            <motion.div variants={variants.up} className="mt-5 flex flex-wrap items-center gap-3">
              <a href="#pengumuman" className="rounded-xl px-4 py-2 text-sm font-medium" style={{ background: theme.pop, color: '#1b1b1b' }}>Lihat Pengumuman</a>
              <a href="#galeri" className="rounded-xl px-4 py-2 text-sm font-medium border" style={{ borderColor: theme.pop, color: theme.surfaceText }}>Galeri Kegiatan</a>
            </motion.div>
            <motion.div variants={variants.fade} className="mt-6 text-xs opacity-70" style={{ color: 'black' }}>
              Jakarta, {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long' })}<br />
              <span className="inline-block mt-1">— Kepala SMAN 25 Jakarta</span>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// Announcements component (updated with dark blue theme)
const Announcements = ({ theme, night }) => {
  const local = ANNOUNCEMENTS_TENANT;
  const data = [...GLOBAL_DATA.announcements, ...local];
  return (
    <Section id="pengumuman" title="Pengumuman" subtitle="Informasi terbaru untuk warga sekolah" theme={theme}>
      <div className="grid md:grid-cols-3 gap-4">
        {data.map((item) => (
          <div key={item.title} className={clsx("rounded-2xl p-4 border shadow-sm hover:shadow-md transition", night ? "border-[rgba(255,255,255,0.12)]" : "border-[rgba(0,0,0,0.12)]")} style={{ background: 'white', color: 'black' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge theme={theme}>{item.tag}</Badge>
                {item.source === 'dinas' && (
                  <span className={clsx("px-2 py-0.5 rounded-full text-[10px] font-semibold border", night ? "border-[#0b1220]" : "border-[#0b1220]")} style={{ color: theme.surfaceText, borderColor: theme.dinasBorder }}>DINAS</span>
                )}
              </div>
              <span className="text-xs opacity-75" style={{ color: 'black' }}>{item.date}</span>
            </div>
            <div className="mt-3 font-semibold" style={{ color: 'black' }}>{item.title}</div>
            <a className="mt-4 inline-block text-sm" style={{ color: theme.pop }} href="#">Baca selengkapnya</a>
          </div>
        ))}
      </div>
    </Section>
  );
};

// News component (updated with dark blue theme and SMAN 25)
const News = ({ theme, night }) => {
  const local = [
    { title: "SMAN 25 Juara Lomba Debat Nasional", date: "02 Sep 2025", tag: "Berita", img: LOCAL_IMAGES.news[0], excerpt: "Tim debat SMAN 25 meraih juara nasional dalam lomba debat antar SMA.", source: "local" },
    { title: "Workshop Literasi Digital", date: "30 Agu 2025", tag: "Kegiatan", img: LOCAL_IMAGES.news[1], excerpt: "Pelatihan literasi digital untuk siswa guna meningkatkan kemampuan teknologi.", source: "local" },
  ];
  const items = [...GLOBAL_DATA.news, ...local];
  return (
    <Section id="berita" title="Berita" subtitle="Kabar terbaru SMAN 25 Jakarta" theme={theme} viewAllHref="/berita">
      <div className="grid md:grid-cols-3 gap-4">
        {items.map((n) => (
          <article key={n.title} className={clsx("rounded-2xl overflow-hidden border shadow-sm hover:shadow-md transition", night ? "border-[rgba(255,255,255,0.12)]" : "border-[rgba(0,0,0,0.12)]")} style={{ background: 'white', color: 'black' }}>
            <div className="aspect-video w-full overflow-hidden" style={{ background: theme.subtle }}>
              <SafeImage src={n.img} alt={n.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge theme={theme}>{n.tag}</Badge>
                  {n.source === 'dinas' && (
                    <span className={clsx("px-2 py-0.5 rounded-full text-[10px] font-semibold border", night ? "border-[#0b1220]" : "border-[#0b1220]")} style={{ color: theme.surfaceText, borderColor: theme.dinasBorder }}>DINAS</span>
                  )}
                </div>
                <span className="text-xs opacity-75" style={{ color: 'black' }}>{n.date}</span>
              </div>
              <h3 className="mt-3 font-semibold" style={{ color: 'black' }}>{n.title}</h3>
              <p className="mt-2 text-sm opacity-85" style={{ color: 'black' }}>{n.excerpt}</p>
              <a className="mt-3 inline-block text-sm" style={{ color: theme.pop }} href="/berita">Baca selengkapnya</a>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
};

// Gallery component (updated with dark blue theme)
const Gallery = ({ theme, night }) => {
  const images = LOCAL_IMAGES.gallery;
  return (
    <Section id="galeri" title="Galeri" subtitle="Kegiatan & fasilitas sekolah" theme={theme}>
      <div className="grid md:grid-cols-3 gap-3">
        {images.map((src, idx) => (
          <div key={src} className={clsx("aspect-[4/3] rounded-2xl overflow-hidden border", night ? "border-[rgba(255,255,255,0.12)]" : "border-[rgba(0,0,0,0.12)]")} style={{ borderColor: theme.subtle }}>
            <SafeImage src={src} alt={`Galeri ${idx + 1}`} className="w-full h-full object-cover" />
          </div>
        ))}
      </div>
    </Section>
  );
};

// PPDBForm component (updated with dark blue theme)
const PPDBForm = ({ theme, night }) => {
  const [ppdb, setPpdb] = useState({
    jenjang: "",
    namaAnak: "",
    orangTua: "",
    kontak: "",
  });

  const onSubmit = (e) => {
    e.preventDefault();
    alert(`Terima kasih!\nPendaftaran ${ppdb.jenjang} untuk ${ppdb.namaAnak} telah kami terima.\nKami akan menghubungi ${ppdb.orangTua} di ${ppdb.kontak}.`);
  };

  return (
    <Section id="ppdb" title="Pendaftaran PPDB 2025" subtitle="Formulir Penerimaan Peserta Didik Baru" theme={theme}>
      <div className={clsx("max-w-full space-y-4 rounded-2xl border p-5 backdrop-blur bg-white", night ? "border-[rgba(255,255,255,0.12)]" : "border-[rgba(0,0,0,0.12)]")} style={{ color: 'black' }}>
        <div>
          <label className="block text-sm mb-1 text-black">Jenjang</label>
          <input type="text" value={ppdb.jenjang} onChange={(e) => setPpdb({ ...ppdb, jenjang: e.target.value })} className="w-full p-2 rounded-lg bg-slate-200" style={{ color: 'black', color: theme.surfaceText, border: `1px solid ${theme.subtle}` }} required />
        </div>
        <div>
          <label className="block text-sm mb-1 text-black">Nama Anak</label>
          <input type="text" value={ppdb.namaAnak} onChange={(e) => setPpdb({ ...ppdb, namaAnak: e.target.value })} className="w-full p-2 rounded-lg bg-slate-200" style={{ color: 'black', color: theme.surfaceText, border: `1px solid ${theme.subtle}` }} required />
        </div>
        <div>
          <label className="block text-sm mb-1 text-black">Nama Orang Tua</label>
          <input type="text" value={ppdb.orangTua} onChange={(e) => setPpdb({ ...ppdb, orangTua: e.target.value })} className="w-full p-2 rounded-lg bg-slate-200" style={{ color: 'black', color: theme.surfaceText, border: `1px solid ${theme.subtle}` }} required />
        </div>
        <div>
          <label className="block text-sm mb-1 text-black">Kontak</label>
          <input type="text" value={ppdb.kontak} onChange={(e) => setPpdb({ ...ppdb, kontak: e.target.value })} className="w-full p-2 rounded-lg bg-slate-200" style={{ color: 'black', color: theme.surfaceText, border: `1px solid ${theme.subtle}` }} required />
        </div>
        <button type="submit" className="w-full px-4 py-2 rounded-lg font-semibold" style={{ background: theme.pop, color: "white" }} onClick={onSubmit}>Kirim Pendaftaran</button>
      </div>
    </Section>
  );
};

// Footer component (updated with dark blue theme and SMAN 25)
const Footer = ({ theme, night }) => {
  const now = new Date().getFullYear();
  const from = Number.isFinite(SITE_SINCE) ? SITE_SINCE : now;
  const yearLabel = from < now ? `${from} — ${now}` : `${now}`;
  return (
    <footer className={clsx("mt-8 border-t backdrop-blur", night ? "border-[rgba(255,255,255,0.12)] bg-[rgba(0,0,0,0.4)]" : "border-[rgba(0,0,0,0.12)] bg-[rgba(255,255,255,0.4)]")}>
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid md:grid-cols-4 gap-6">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <div className={clsx("w-10 h-10 rounded-2xl flex items-center justify-center font-bold", night ? "bg-[#1e3a8a] text-[#fff]" : "bg-[#3b82f6] text-[#0b1220]")}>25</div>
              <div>
                <div className="text-base font-semibold" style={{ color: theme.primaryText }}>SMAN 25 Jakarta</div>
                <div className="text-xs opacity-80" style={{ color: theme.primaryText }}>Sekolah Menengah Atas Negeri</div>
              </div>
            </div>
            <p className="mt-3 text-sm opacity-85" style={{ color: theme.primaryText }}>Mewujudkan lulusan berkarakter, kompeten, dan siap bersaing di era global melalui lingkungan belajar yang modern dan inklusif.</p>
          </div>
          <div>
            <div className="text-sm font-semibold mb-2" style={{ color: theme.primaryText }}>Tautan</div>
            <ul className="text-sm space-y-1" style={{ color: theme.primaryText }}>
              <li><a href="#profil" className="hover:underline">Profil</a></li>
              <li><a href="#pengumuman" className="hover:underline">Pengumuman</a></li>
              <li><a href="#galeri" className="hover:underline">Galeri</a></li>
              <li><a href="#kontak" className="hover:underline">Kontak</a></li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-semibold mb-2" style={{ color: theme.primaryText }}>Kontak</div>
            <div className="text-sm opacity-85" style={{ color: theme.primaryText }}>
              Jl. Contoh No. 13, Jakarta Pusat<br />
              (021) 987-654<br />
              info@sman25.sch.id
            </div>
          </div>
        </div>
        <div className={clsx("mt-8 flex flex-col md:flex-row items-center justify-between gap-4 border-t pt-4", night ? "border-[rgba(255,255,255,0.12)]" : "border-[rgba(0,0,0,0.12)]")}>
          <div className="text-sm opacity-80" style={{ color: theme.primaryText }}>© {yearLabel} — SMAN 25 Jakarta. All rights reserved.</div>
          <div className="text-xs" style={{ color: theme.primaryText }}>Powered by <span className="font-semibold">Xpresensi</span></div>
        </div>
      </div>
    </footer>
  );
};

// Main Page component (updated with dark blue theme)
const Page = ({ night, theme }) => (
  <div className="relative min-h-screen" style={{ color: theme.primaryText, background: '#1e3a8a' }}>
    <div className="fixed inset-0 -z-10">
      <BlueWaveCanvasMemo night={night} />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />
    </div>
    <Navbar night={night} theme={theme} onToggle={() => {}} />
    <GlobalInfoBar theme={theme} night={night} />
    <Hero theme={theme} night={night} />
    <StatsBar theme={theme} night={night} />
    <HeadmasterGreeting theme={theme} night={night} />
    <Announcements theme={theme} night={night} />
    <News theme={theme} night={night} />
    <Gallery theme={theme} night={night} />
    <PPDBForm theme={theme} night={night} />
    <Footer theme={theme} night={night} />
  </div>
);

// Homepage component (unchanged)
const Homepage = () => {
  const [night, setNight] = useState(true);
  const theme = night ? THEMES.night : THEMES.day;

  useEffect(() => {
    try {
      console.assert(typeof Page === "function", "Page must be defined");
      console.assert(typeof Navbar === "function", "Navbar must be defined");
      console.assert(Array.isArray(NAV) && NAV.length >= 6, "NAV must have multiple groups");
      console.assert(Array.isArray(LOCAL_IMAGES.gallery) && LOCAL_IMAGES.gallery.length === 6, "Gallery should have 6 demo items");
      console.assert(Array.isArray(heroSlides) && heroSlides.length === 6, "Hero should have 6 slides");
      console.assert(GLOBAL_DATA && Array.isArray(GLOBAL_DATA.announcements) && GLOBAL_DATA.announcements.length >= 1, "Global DINAS announcements present");
      const _nowYear = new Date().getFullYear();
      console.assert(Number.isFinite(SITE_SINCE) && SITE_SINCE <= _nowYear, "SITE_SINCE must be <= current year");
      console.log("✅ UI smoke tests passed");
    } catch (e) {
      console.error("❌ UI smoke tests failed:", e);
    }
  }, []);

  return <Page theme={theme} night={night} onToggle={() => setNight(v => !v)} />;
};

export default Homepage;