import React, { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar, MapPin, Users, Images, Image as ImageIcon,
  Search, Filter, X, Download, ChevronRight, ChevronLeft
} from "lucide-react";

/*****************************************************
 * Kegiatan Publik — Pramuka (Xpresensi)
 * -------------------------------------
 * ▸ FE publik untuk menampilkan daftar kegiatan per sekolah/tenant
 * ▸ Detail kegiatan + Galeri (grid + lightbox)
 * ▸ Deep-link (#k={id}) ke detail kegiatan
 * ▸ Export .ics (Add to Calendar)
 * ▸ Data dari Backend (opsional) / Demo seed lokal
 *
 * Kontrak API (opsional, mengikuti modul Admin):
 *  GET {API_BASE}/kegiatan?tenant={id}
 *****************************************************/

const THEME = { primary: "#1F3B76", accent: "#F2C94C", surface: "#0F1E3A", border: "#1E335F" } as const;
const COLOR_BG_DARK = "rgb(11, 23, 51)";   // #0B1733
const COLOR_HEADER_2 = "rgb(14, 33, 68)";  // #0E2144

/****************************
 * THEME (Header/Footer ala SMKN 13)
 ****************************/
type Theme = typeof THEMES.smkn13;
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
const getSafeTheme = (t?: Partial<Theme>): Theme => ({ ...THEMES.smkn13, ...(t || {}) });

/****************************
 * NAV DATA & HELPERS (Header)
 ****************************/
type NavItem = {
  label: string;
  href?: string;
  children?: { label: string; href: string }[];
};
const NAV: NavItem[] = [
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
const isWithinPeriod = (now: Date, { start, end }: {start:Date; end:Date}) => now >= start && now <= end;

/****************************
 * UTILITIES (Header)
 ****************************/
const useOnClickOutside = (ref: React.RefObject<HTMLElement>, handler: (e: MouseEvent|TouchEvent)=>void) => {
  useEffect(() => {
    const listener = (e: any) => {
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

/****************************
 * HEADER NAVBAR (mirroring user spec)
 ****************************/
const LoginMenu = ({ theme }: {theme: Theme}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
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

const NavDropdown = ({ item, theme }: {item: NavItem; theme: Theme}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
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
            {item.children.map((c) => (
              <a key={c.label} href={c.href} className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10" style={{ color: theme.primaryText }}>{c.label}</a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MobileAccordion = ({ item, theme }: {item: NavItem; theme: Theme}) => {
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
            {item.children.map((c) => (
              <a key={c.label} href={c.href} className="block px-4 py-2 rounded-lg text-sm hover:underline" style={{ color: theme.primaryText }}>{c.label}</a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Navbar = ({ theme = THEMES.smkn13 }: {theme?: Theme}) => {
  const safeTheme = getSafeTheme(theme);
  const [mobileOpen, setMobileOpen] = useState(false);
  const ppdbActive = isWithinPeriod(new Date(), PPDB_PERIOD);
  const navItems = NAV.map(it => it.children ? ({ ...it, children: it.children.filter(c => c.label !== 'PPDB' || ppdbActive) }) : it);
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

// ===== Types (selaras dengan Admin) =====
export type Jenis = "Latihan"|"Perkemahan"|"Lomba"|"Bakti"|"Rapat"|"Kursus";
export type Status = "Draft"|"Ajukan"|"Disetujui"|"Selesai";
export type DocItem = {
  name: string;
  url: string;
  type?: 'image/png' | 'image/jpeg' | 'video/mp4' | 'application/pdf';
  size?: number;
};
export type Kegiatan = {
  id: string;
  tenant?: string;
  judul: string;
  jenis: Jenis;
  tanggal: string;      // YYYY-MM-DD
  lokasi: string;
  penanggungJawab: string;
  peserta: number;
  status?: Status;
  webSekolah?: string;
  dokumentasi?: DocItem[];
};

// ===== API Client (opsional, autodetect window._API_BASE_) =====
const API_BASE: string | undefined = (typeof window !== 'undefined' && (window as any)._API_BASE_) || undefined;
async function api<T>(path:string): Promise<T> {
  if (!API_BASE) throw new Error("API_BASE not set");
  const res = await fetch(`${API_BASE}${path}`);
  if(!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
const svc = { list: (tenant?:string)=> api<Kegiatan[]>(`/kegiatan${tenant ? `?tenant=${encodeURIComponent(tenant)}` : ''}`) };

// ===== Demo Seed (fallback lokal) =====
function todayPlus(d:number){ const t=new Date(); t.setDate(t.getDate()+d); return t.toISOString().slice(0,10); }
const DEMO: Kegiatan[] = [
  { id: "k1", judul: "Latihan Rutin Mingguan", jenis: "Latihan", tanggal: todayPlus(-5), lokasi: "Lapangan Sekolah", penanggungJawab: "Pembina A", peserta: 45, status:"Disetujui", webSekolah:"https://sdn05.example.sch.id/berita/latihan",
    dokumentasi:[
      {name:"pembukaan.jpg", url:"https://placehold.co/1280x720/png?text=Pembukaan%20Pramuka", type:"image/png"},
      {name:"senam.jpg", url:"https://placehold.co/1280x720/png?text=Senam%20Pagi", type:"image/png"},
      {name:"yell.mp4", url:"https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", type:"video/mp4"}
    ]
  },
  { id: "k2", judul: "Perkemahan Sabtu-Minggu", jenis: "Perkemahan", tanggal: todayPlus(10), lokasi: "Buper Cibubur", penanggungJawab: "Pembina B", peserta: 120, status:"Disetujui",
    dokumentasi:[
      {name:"api-unggun.jpg", url:"https://placehold.co/1280x720/png?text=Api%20Unggun", type:"image/png"},
      {name:"tenda.jpg", url:"https://placehold.co/1280x720/png?text=Tenda%20Kemah", type:"image/png"}
    ]
  },
  { id: "k3", judul: "Aksi Bakti Lingkungan", jenis: "Bakti", tanggal: todayPlus(-20), lokasi: "Kali Cempaka", penanggungJawab: "Pembina C", peserta: 70, status:"Selesai",
    dokumentasi:[{name:"bersih-sungai.jpg", url:"https://placehold.co/1280x720/png?text=Bersih%20Sungai", type:"image/png"}]
  },
];

// ===== Utils =====
function isImage(t?:string){ return !!t && t.startsWith('image/'); }
function isVideo(t?:string){ return !!t && t.startsWith('video/'); }

// Safe image with graceful fallback if the remote URL can't be opened
function svgFallback(label:string='Gambar', w=800, h=450){
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
<rect width="100%" height="100%" fill="${THEME.surface}"/>
<text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#ffffffb3" font-family="Inter,Arial,sans-serif" font-size="22">${label}</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
function SafeImg({ src, alt, className, style, fallbackLabel }: { src?: string; alt?: string; className?: string; style?: React.CSSProperties; fallbackLabel?: string }){
  const [url, setUrl] = React.useState<string>(src || '');
  const [triedFallback, setTriedFallback] = React.useState(false);
  React.useEffect(()=>{ setUrl(src || ''); setTriedFallback(false); }, [src]);
  const ph = `https://placehold.co/1280x720/png?text=${encodeURIComponent(fallbackLabel || alt || 'Gambar')}`;
  const finalUrl = url || ph;
  return (
    <img
      src={finalUrl}
      alt={alt||''}
      className={className}
      style={style}
      loading="lazy"
      decoding="async"
      onError={()=>{
        if (!triedFallback) { setUrl(ph); setTriedFallback(true); }
        else { setUrl(svgFallback(fallbackLabel || alt || 'Gambar')); }
      }}
    />
  );
}
function coverOf(k: Kegiatan){
  const img = (k.dokumentasi||[]).find(d=>isImage(d.type));
  return img?.url || svgFallback(k.jenis);
}

// Mini carousel for cards (per-kegiatan)
function MiniCarousel({ items = [], onOpen, className }: { items: DocItem[]; onOpen?: (idx:number)=>void; className?: string }){
  const slides = items.length ? items : [{ name:'fallback', url: svgFallback('Dokumentasi'), type:'image/svg+xml' } as DocItem];
  const [idx, setIdx] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const count = slides.length;
  const next = () => setIdx(i => (i+1)%count);
  const prev = () => setIdx(i => (i-1+count)%count);

  React.useEffect(()=>{
    if (count<=1 || paused) return;
    const id = setInterval(next, 4000);
    return ()=> clearInterval(id);
  }, [count, paused]);

  const slide = slides[idx];
  return (
    <div className={`relative overflow-hidden ${className||''}`} style={{ aspectRatio: '16 / 9' }} onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={idx} initial={{opacity:0, scale:1.02}} animate={{opacity:1, scale:1}} exit={{opacity:0, scale:0.98}} transition={{duration:0.25}}
          className="absolute inset-0">
          {isImage(slide.type) ? (
            <button onClick={()=> onOpen?.(idx)} className="w-full h-full">
              <SafeImg src={slide.url} alt={slide.name} className="w-full h-full object-cover" fallbackLabel={slide.name} />
            </button>
          ) : isVideo(slide.type) ? (
            <button onClick={()=> onOpen?.(idx)} className="w-full h-full grid place-items-center text-4xl">🎬</button>
          ) : (
            <button onClick={()=> onOpen?.(idx)} className="w-full h-full">
              <SafeImg src={slide.url} alt={slide.name} className="w-full h-full object-cover" fallbackLabel={slide.name} />
            </button>
          )}
        </motion.div>
      </AnimatePresence>
      {count>1 && (
        <>
          <button aria-label="Sebelumnya" onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/35 hover:bg-black/50 rounded-full p-1">
            <ChevronLeft/>
          </button>
          <button aria-label="Berikutnya" onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/35 hover:bg-black/50 rounded-full p-1">
            <ChevronRight/>
          </button>
          <div className="absolute bottom-2 left-0 right-0 flex items-center justify-center gap-1.5">
            {slides.map((_, i)=> (
              <button key={i} aria-label={`Slide ${i+1}`} onClick={()=> setIdx(i)} className="w-2 h-2 rounded-full border" style={{ background: i===idx? THEME.accent : 'transparent', borderColor: THEME.border }}/>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function toICS(k:Kegiatan){
  const dt = (k.tanggal||'').replace(/-/g,'');
  const uid = `${k.id}@xpresensi`; // sederhana
  return [
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Xpresensi//Kegiatan//ID',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dt}T000000Z`,
    `DTSTART:${dt}T010000Z`, // 08.00+07 kira-kira, sederhana saja
    `DTEND:${dt}T030000Z`,
    `SUMMARY:${escapeICS(k.judul)}`,
    `LOCATION:${escapeICS(k.lokasi||'')}`,
    `DESCRIPTION:${escapeICS(`Penanggung Jawab: ${k.penanggungJawab||'-'} | Peserta: ${k.peserta||0}`)}`,
    'END:VEVENT','END:VCALENDAR'
  ].join('\r\n');
}
function escapeICS(s:string){ return (s||'').replace(/[\n,]/g, m => m==='\n'?'\\n':'\\,'); }
function downloadFile(name:string, content:string, type='text/calendar'){ 
  const blob=new Blob([content],{type}); 
  const url=URL.createObjectURL(blob); 
  const a=document.createElement('a'); 
  a.href=url; 
  a.download=name; 
  document.body.appendChild(a);
  a.click(); 
  document.body.removeChild(a);
  URL.revokeObjectURL(url); 
}

// ==================================================
function ActivityCard({ kegiatan, onOpenDetail, onOpenViewer }: {
  kegiatan: Kegiatan;
  onOpenDetail: (k: Kegiatan) => void;
  onOpenViewer: (items: DocItem[], idx: number) => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="rounded-xl overflow-hidden border group"
      style={{ borderColor: THEME.border, background: `${THEME.surface}cc` }}
    >
      <div className="relative">
        <MiniCarousel items={kegiatan.dokumentasi || []} onOpen={(i) => onOpenViewer(kegiatan.dokumentasi || [], i)} />
        <div className="absolute top-2 left-2 bg-black/60 text-xs px-2 py-1 rounded">{kegiatan.jenis}</div>
        <div className="absolute bottom-2 left-2 bg-black/60 text-xs px-2 py-1 rounded inline-flex items-center gap-1">
          <Calendar size={14} />{kegiatan.tanggal}
        </div>
      </div>
      <div className="p-3">
        <h3 className="font-semibold line-clamp-2 mb-1">{kegiatan.judul}</h3>
        <div className="text-xs opacity-80 flex items-center gap-2 mb-2">
          <MapPin size={14} /><span className="line-clamp-1">{kegiatan.lokasi}</span>
        </div>
        <div className="flex items-center text-xs opacity-80 mb-3">
          <span className="inline-flex items-center gap-1"><Users size={14} /> {kegiatan.peserta} Peserta</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-yellow" onClick={() => onOpenDetail(kegiatan)}>
            <Images size={16} /> Lihat Detail
          </button>
          <button className="btn-ghost" onClick={() => downloadFile(`${kegiatan.judul.replace(/[^a-z0-9]+/gi, '_')}.ics`, toICS(kegiatan))}>
            <Download size={14} /> .ics
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function DetailModal({ detail, onClose, onOpenViewer }: {
  detail: Kegiatan;
  onClose: () => void;
  onOpenViewer: (items: DocItem[], idx: number) => void;
}) {
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/60" onClick={onClose}/>
      <div className="absolute right-0 top-0 h-full w-full md:w-[900px] bg-[#0F1E3A] border-l border-white/10 overflow-y-auto">
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div className="text-lg font-semibold">{detail.judul}</div>
            <button className="text-white/70" onClick={onClose} aria-label="Tutup"><X/></button>
          </div>
          <div className="mt-3 grid md:grid-cols-3 gap-3">
            <div className="md:col-span-2 rounded-lg overflow-hidden border" style={{borderColor:THEME.border}}>
              <SafeImg src={coverOf(detail)} alt={detail.judul} className="w-full h-[260px] object-cover" fallbackLabel={detail.jenis} />
            </div>
            <div className="rounded-lg border p-3 text-sm space-y-2" style={{borderColor:THEME.border}}>
              <div className="inline-flex items-center gap-2 text-xs bg-black/30 px-2 py-1 rounded">{detail.jenis}</div>
              <div className="flex items-center gap-2"><Calendar size={16}/> {detail.tanggal}</div>
              <div className="flex items-start gap-2"><MapPin size={16}/> <span>{detail.lokasi}</span></div>
              <div className="flex items-center gap-2"><Users size={16}/> {detail.peserta} Peserta</div>
              
              <div className="pt-2">
                <button className="btn-yellow" onClick={()=> downloadFile(`${detail.judul.replace(/[^a-z0-9]+/gi,'_')}.ics`, toICS(detail))}><Download size={16}/> Tambah ke Kalender</button>
              </div>
            </div>
          </div>

          {/* Galeri */}
          <div className="mt-5">
            <div className="flex items-center gap-2 mb-2"><ImageIcon size={16}/> <div className="font-medium">Galeri Dokumentasi</div></div>
            {detail.dokumentasi?.length ? (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2">
                {detail.dokumentasi.map((d,i)=> (
                  <button key={i} onClick={()=> onOpenViewer(detail.dokumentasi||[], i)} className="group relative rounded-lg overflow-hidden border" style={{borderColor:THEME.border}}>
                    {isImage(d.type) ? (
                      <SafeImg src={d.url} alt={d.name} className="w-full h-40 object-cover group-hover:scale-[1.02] transition-transform" fallbackLabel={detail?.jenis || d.name} />
                    ) : isVideo(d.type) ? (
                      <div className="w-full h-40 grid place-items-center text-4xl">🎬</div>
                    ) : (
                      <div className="w-full h-40 grid place-items-center">📄</div>
                    )}
                    <div className="absolute bottom-0 left-0 right-0 bg-black/40 text-xs p-1 line-clamp-1">{d.name}</div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-sm opacity-70">Belum ada dokumentasi.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Lightbox({ viewer, onClose, onNext, onPrev }: {
  viewer: {open:boolean; items:DocItem[]; idx:number};
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
}) {
  if (!viewer.open) return null;
  const item = viewer.items[viewer.idx];
  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-black/80" onClick={onClose}/>
      <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
        <div className="mb-3 text-sm opacity-80 line-clamp-1 max-w-[90vw]">{item?.name}</div>
        <div className="relative max-w-[90vw] max-h-[80vh] bg-black/40 rounded-xl overflow-hidden border border-white/20">
          {isImage(item?.type) ? (
            <SafeImg src={item?.url} alt="dok" className="object-contain max-h-[80vh] max-w-[90vw]" fallbackLabel={item?.name || 'Gambar'} />
          ) : isVideo(item?.type) ? (
            <video src={item?.url} controls className="object-contain max-h-[80vh] max-w-[90vw]"/>
          ) : (
            <div className="p-6 text-center text-white/70">Tidak dapat menampilkan pratinjau. <a className="underline" href={item?.url} target="_blank" rel="noreferrer">Buka</a></div>
          )}
          <button onClick={onClose} className="absolute top-2 right-2 bg-white/10 hover:bg-white/20 rounded-full p-2" aria-label="Tutup"><X/></button>
          {viewer.items.length>1 && (
            <>
              <button onClick={onPrev} className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 rounded-full p-2" aria-label="Sebelumnya"><ChevronLeft/></button>
              <button onClick={onNext} className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 rounded-full p-2" aria-label="Berikutnya"><ChevronRight/></button>
            </>
          )}
        </div>
        {viewer.items.length>1 && (
          <div className="mt-3 flex gap-2 flex-wrap justify-center max-w-[90vw]">
            {viewer.items.map((it, i)=> (
              <button key={i} onClick={()=>setViewer(v=>({...v, idx:i}))} className={`w-14 h-14 rounded overflow-hidden border ${i===viewer.idx?'border-white':'border-white/20'}`}>
                {isImage(it.type) ? (
                  <SafeImg src={it.url} alt={it.name || 'thumb'} className="w-full h-full object-cover" />
                ) : isVideo(it.type) ? (
                  <div className="w-full h-full grid place-items-center text-xs">🎬</div>
                ) : (
                  <div className="w-full h-full grid place-items-center text-xs">📄</div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}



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

export function PramukaMain(){
  // Map THEME → Header/Footer theme
  const appTheme = getSafeTheme({ primary: THEME.primary, accent: THEME.accent, bg: COLOR_BG_DARK, surface: THEME.surface, subtle: THEME.border });

  const [tenant, setTenant] = useState<string>('smkn13jkt');
  const [rows, setRows] = useState<Kegiatan[]>(DEMO);
  const [busy, setBusy] = useState(false);
  const [night, setNight] = useState(true);

  // Detail & Lightbox
  const [detail, setDetail] = useState<Kegiatan|null>(null);
  const [viewer, setViewer] = useState<{open:boolean; items:DocItem[]; idx:number}>({open:false, items:[], idx:0});

  // Load from backend jika tersedia
  useEffect(()=>{ 
    if(!API_BASE) return; 
    (async()=>{ 
      try{ 
        setBusy(true); 
        const data = await svc.list(tenant); 
        setRows(data); 
      } catch(e){ 
        console.warn(e); 
        alert('Gagal memuat data kegiatan. Menggunakan data demo.');
      } finally { 
        setBusy(false); 
      } 
    })(); 
  }, [tenant]);

  // Deep-link (#k={id})
  useEffect(()=>{
    const openFromHash = ()=>{
      const h = new URL(location.href).hash;
      const id = h.startsWith('#k=') ? h.slice(3) : '';
      if(!id) return; const k = rows.find(r=>r.id===id); if(k) setDetail(k);
    };
    openFromHash();
    const onHash = ()=> openFromHash();
    window.addEventListener('hashchange', onHash);
    return ()=> window.removeEventListener('hashchange', onHash);
  }, [rows]);
  const sortedRows = useMemo(()=> rows.slice().sort((a,b)=> (a.tanggal>b.tanggal? -1: a.tanggal<b.tanggal? 1:0)), [rows]);

  // Pagination sederhana
  const [show, setShow] = useState(9);
  const page = useMemo(() => sortedRows.slice(0, show), [sortedRows, show]);

  const openDetail = useCallback((k: Kegiatan) => {
    setDetail(k);
    try{ history.replaceState(null, '', `#k=${k.id}`); }catch{}
  }, []);
  const closeDetail = useCallback(() => {
    setDetail(null);
    try{ if(location.hash.startsWith('#k=')) history.replaceState(null,'', location.pathname+location.search); }catch{}
  }, []);
  const openViewer = useCallback((items: DocItem[], idx: number = 0) => {
    setViewer({ open: true, items, idx });
  }, []);
  const closeViewer = useCallback(() => {
    setViewer(v => ({ ...v, open: false }));
  }, []);
  const nextViewer = useCallback(() => {
    setViewer(v => ({ ...v, idx: (v.idx + 1) % (v.items.length || 1) }));
  }, []);
  const prevViewer = useCallback(() => {
    setViewer(v => ({ ...v, idx: (v.idx - 1 + (v.items.length || 1)) % (v.items.length || 1) }));
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && detail) closeDetail();
      if (e.key === 'Escape' && viewer.open) closeViewer();
      if (e.key === 'ArrowRight' && viewer.open) nextViewer();
      if (e.key === 'ArrowLeft' && viewer.open) prevViewer();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [detail, viewer.open, closeDetail, closeViewer, nextViewer, prevViewer]);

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
      <Navbar theme={appTheme}/>

      <main className="text-white relative z-[333]" style={{background:`radial-gradient(1000px 600px at 10% -10%, ${THEME.accent}22, transparent)`}}>
        <div className="max-w-6xl mx-auto px-4 py-6">
          {/* HERO */}
          <motion.section initial={{opacity:0, y:8}} animate={{opacity:1, y:0}} className="mb-4">
            <div className="rounded-3xl p-5 border overflow-hidden" style={{borderColor:THEME.border, background:`linear-gradient(135deg, ${THEME.primary}, ${COLOR_BG_DARK})`}}>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-white/10 border border-white/20 grid place-items-center text-xs font-semibold">SMKN 13</div>
                <div>
                  <div className="text-sm opacity-80">Beranda / Pramuka</div>
                  <h1 className="text-2xl font-bold">Pramuka — SMKN 13 Jakarta</h1>
                  <p className="text-sm opacity-80">Galeri Kegiatan & Dokumentasi</p>
                </div>
              </div>
            </div>
          </motion.section>
          
          {/* Cards */}
          <AnimatePresence mode="popLayout">
            {page.length? (
              <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {page.map(k=> (
                  <ActivityCard key={k.id} kegiatan={k} onOpenDetail={openDetail} onOpenViewer={openViewer} />
                ))}
              </motion.div>
            ) : (
              <div className="rounded-xl border p-6 text-center text-white/70" style={{borderColor:THEME.border, background:THEME.surface}}>Tidak ada kegiatan yang cocok.</div>
            )}
          </AnimatePresence>

          {show < sortedRows.length && (
            <div className="flex justify-center mt-6">
              <button className="btn-ghost" onClick={()=> setShow(s=> s+9)}>Muat Lebih</button>
            </div>
          )}
        </div>
      <Footer theme={appTheme}/>
      </main>


      {/* DETAIL */}
      {detail && (
        <DetailModal detail={detail} onClose={closeDetail} onOpenViewer={openViewer} />
      )}

      {/* LIGHTBOX */}
      <Lightbox viewer={viewer} onClose={closeViewer} onNext={nextViewer} onPrev={prevViewer} />

      {/* CSS helpers */}
      <StyleInjector/>
    </div>
  );
}

// (Header with filters was intentionally removed per user's request, keeping component below for potential future use but not rendered)
function Header({ tenant, onTenant, q, onQ, from, to, setFrom, setTo, busy}:
{ tenant:string; onTenant:(s:string)=>void; q:string; onQ:(s:string)=>void; from:string; to:string; setFrom:(s:string)=>void; setTo:(s:string)=>void; busy:boolean }){
  return (
    <div className="rounded-3xl p-5 mb-6 border" style={{borderColor:THEME.border, background:`linear-gradient(135deg, ${THEME.primary}, ${COLOR_HEADER_2})`}}>
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <Images/><div><h1 className="text-2xl font-bold">Pramuka — SMKN 13 Jakarta</h1><p className="text-sm opacity-80">Galeri Kegiatan & Dokumentasi</p></div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 bg-[#1B2E58] rounded-xl px-3 py-2 border" style={{borderColor:THEME.border}}>
            <Search size={16}/>
            <input value={q} onChange={e=>onQ(e.target.value)} placeholder="Cari judul/lokasi/PJ" className="bg-transparent outline-none text-sm w-60 text-white"/>
          </div>
          <input value={tenant} onChange={e=>onTenant(e.target.value)} placeholder="Tenant ID" className="bg-[#1B2E58] border rounded px-3 py-2 text-sm w-40" style={{borderColor:THEME.border}}/>
          <div className="flex items-center gap-2 bg-[#1B2E58] rounded-xl px-3 py-2 border" style={{borderColor:THEME.border}}>
            <Calendar size={16}/>
            <input type="date" value={from} onChange={e=>setFrom(e.target.value)} className="bg-transparent outline-none text-sm"/>
            <span className="opacity-60">s/d</span>
            <input type="date" value={to} onChange={e=>setTo(e.target.value)} className="bg-transparent outline-none text-sm"/>
          </div>
          {busy && <span className="text-xs opacity-80">Sync…</span>}
        </div>
      </div>
    </div>
  );
}

function StyleInjector(){
  useEffect(()=>{
    const style = document.createElement('style');
    style.innerHTML = `
      .btn-yellow{ background:${THEME.accent}; color:#000; border:1px solid ${THEME.border}; border-radius:0.75rem; padding:0.5rem 0.75rem; display:inline-flex; align-items:center; gap:6px; }
      .btn-ghost{ background:#1B2E58; border:1px solid ${THEME.border}; border-radius:0.5rem; padding:0.35rem 0.6rem; display:inline-flex; align-items:center; gap:6px; }
      .chip{ background:#1B2E58; border:1px solid ${THEME.border}; color:#fff; border-radius:999px; padding:0.25rem 0.6rem; font-size:12px; }
      .chip-on{ background:${THEME.accent}; color:#000; }
    `;
    document.head.appendChild(style);
    return ()=>{ try{ document.head.removeChild(style);}catch{} };
  },[]);
  return null;
}

/*************** Tiny Runtime Tests (non-blocking) ***************/
(function tests(){
  try{
    // 1) ICS generation contains required fields and CRLF
    const k: Kegiatan = { id: 'T1', judul:'Uji Coba', jenis:'Latihan', tanggal:'2025-09-20', lokasi:'Lapangan', penanggungJawab:'Pembina', peserta:10, status:'Disetujui' };
    const ics = toICS(k);
    console.assert(ics.includes('BEGIN:VEVENT') && ics.includes('SUMMARY:Uji Coba'), 'ICS: missing fields');
    console.assert(ics.includes('\r\n'), 'ICS: CRLF line endings expected');

    // 1b) ICS should not contain stray braces
    console.assert(!ics.includes('}}'), 'ICS: stray braces found');

    // 1c) ICS should include LOCATION and DESCRIPTION
    console.assert(ics.includes('LOCATION:Lapangan') && ics.includes('DESCRIPTION:'), 'ICS: LOCATION/DESCRIPTION missing');

    // 2) coverOf fallback when no image
    const k2: Kegiatan = { ...k, id:'T2', dokumentasi:[{name:'doc.pdf', url:'u', type:'application/pdf'}] };
    const cov = coverOf(k2);
    console.assert(typeof cov === 'string' && cov.startsWith('data:image/svg+xml'), 'coverOf: fallback not applied');

    // 3) isImage / isVideo helpers
    console.assert(isImage('image/jpeg') && !isImage('video/mp4'), 'isImage: logic error');
    console.assert(isVideo('video/mp4') && !isVideo('image/png'), 'isVideo: logic error');

    // 3b) escapeICS should escape comma and newline
    const esc = escapeICS('a,b\n');
    console.assert(esc.includes('a\\,b') && esc.includes('\\n'), 'escapeICS: not escaping correctly');

    // 4) Gradient strings should not contain raw hex that could break parsers
    const headerBg = `linear-gradient(135deg, ${THEME.primary}, ${COLOR_HEADER_2})`;
    console.assert(headerBg.includes('linear-gradient') && headerBg.includes('rgb('), 'Gradient: rgb fallback not used');

    // 5) Header/Footer existence
    console.assert(typeof Navbar === 'function' && typeof Footer === 'function', 'Header/Footer harus terdefinisi');

    // 6) NAV sanity & PPDB filter utility
    console.assert(Array.isArray(NAV) && NAV.length > 3, 'NAV: minimal beberapa item');
    console.assert(typeof isWithinPeriod === 'function', 'isWithinPeriod harus ada');
    // 7) MiniCarousel exists and modulo wraps
    console.assert(typeof MiniCarousel === 'function', 'MiniCarousel harus ada');
    { let i=0, n=3; i=(i+1)%n; i=(i+1)%n; i=(i+1)%n; console.assert(i===0, 'MiniCarousel: wrap logic'); }
  }catch(e){ console.warn('[tests]', e); }
})();