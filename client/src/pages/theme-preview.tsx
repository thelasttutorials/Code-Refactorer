import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Heart, MapPin, Calendar, Clock, Copy, CheckCircle, Share2,
  ArrowLeft, Smartphone, Monitor, ChevronDown, X, Send
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { ThemeWithStats, ThemeGlobalSettings } from "@shared/schema";

const DEMO = {
  brideName: "Sari",
  groomName: "Ahmad",
  brideFullName: "Sari Putri Dewi, S.Psi",
  groomFullName: "Ahmad Pratama Putra, S.T",
  brideFather: "Bpk. Hendra Kusuma & Ibu Yani",
  groomFather: "Bpk. Wahyu Pratama & Ibu Ratna",
  weddingTarget: new Date("2027-12-12T09:00:00"),
  akad: { date: "Ahad, 12 Desember 2027", time: "09.00 – 11.00 WIB", venue: "Masjid Al-Ikhlas", address: "Jl. Kenangan Indah No. 1, Jakarta Selatan" },
  reception: { date: "Ahad, 12 Desember 2027", time: "11.00 – 14.00 WIB", venue: "Ballroom Grand Mahkota", address: "Jl. Gatot Subroto No. 1, Jakarta Selatan" },
  mapsUrl: "https://maps.google.com",
  quote: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu cenderung dan merasa tentram kepadanya",
  quoteAuthor: "QS. Ar-Rum: 21",
  loveStory: "Berawal dari pertemuan sederhana di sebuah seminar nasional, persahabatan kami tumbuh perlahan menjadi rasa yang lebih dalam. Dua tahun penuh cerita, tawa, dan doa bersama — kini kami siap menapaki babak baru kehidupan.",
  bridePhoto: "https://images.unsplash.com/photo-1594744803329-e58b31de8bf?w=400&q=80",
  groomPhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
  gallery: [
    "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=600&q=80",
    "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=600&q=80",
    "https://images.unsplash.com/photo-1529634597503-139d3726fed5?w=600&q=80",
    "https://images.unsplash.com/photo-1464916308600-6f30de9093ef?w=600&q=80",
    "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=600&q=80",
    "https://images.unsplash.com/photo-1547032175-7fc8c7bd15b3?w=600&q=80",
  ],
  messages: [
    { name: "Budi & Ratna", message: "Selamat menempuh hidup baru! Semoga menjadi keluarga sakinah mawaddah warahmah. Aamiin." },
    { name: "Hendra Wijaya", message: "Masya Allah, semoga lancar sampai hari H ya. Kami doakan yang terbaik." },
    { name: "Rini Susanti", message: "Tema undangannya cantik banget! Ikut senang melihatnya. Barakallah!" },
    { name: "Pak Suharto", message: "Barakallahu lakuma wa baraka alaikuma wa jama'a bainakuma fi khair." },
  ],
  gift: { bank: "BCA", accountName: "Ahmad Pratama", accountNumber: "1234-5678-9012" },
};

function useCountdown(target: Date) {
  const [cd, setCd] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false });
  useEffect(() => {
    const tick = () => {
      const diff = target.getTime() - Date.now();
      if (diff <= 0) { setCd({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true }); return; }
      setCd({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
        isPast: false,
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);
  return cd;
}

function getSeparator(slug: string, primary: string) {
  switch (slug) {
    case "minimal-modern": return <div className="h-px my-12 mx-auto max-w-xs opacity-30" style={{ backgroundColor: primary }} />;
    case "romantic-floral": return <div className="text-center my-12 text-2xl select-none">🌸 🌷 🌸</div>;
    case "luxury-gold": return (
      <div className="text-center my-12 tracking-[0.5em] text-lg select-none" style={{ color: primary }}>✦ ✦ ✦</div>
    );
    default: return (
      <div className="flex items-center justify-center gap-4 my-12 opacity-40">
        <div className="h-px flex-1 max-w-20" style={{ backgroundColor: primary }} />
        <span className="text-lg" style={{ color: primary }}>◆</span>
        <div className="h-px flex-1 max-w-20" style={{ backgroundColor: primary }} />
      </div>
    );
  }
}

function SectionLabel({ text, primary, textColor, slug }: { text: string; primary: string; textColor: string; slug: string }) {
  if (slug === "minimal-modern") {
    return <p className="text-xs font-bold tracking-[0.4em] uppercase mb-3" style={{ color: primary }}>{text}</p>;
  }
  return <p className="text-xs uppercase tracking-[0.35em] mb-4 opacity-50" style={{ color: textColor }}>{text}</p>;
}

function SectionHeading({ text, fontHeading, textColor, slug }: { text: string; fontHeading: string; textColor: string; slug: string }) {
  const isModern = slug === "minimal-modern";
  return (
    <h2
      className={`text-3xl sm:text-4xl font-bold text-center mb-10 ${isModern ? "tracking-tight" : "italic"}`}
      style={{ fontFamily: fontHeading, color: textColor }}
    >
      {text}
    </h2>
  );
}

const sectionAnim = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
};

export default function ThemePreview() {
  const [, params] = useRoute("/themes/:slug/preview");
  const slug = params?.slug ?? "";
  const [isOpened, setIsOpened] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [copied, setCopied] = useState(false);
  const [rsvpAttending, setRsvpAttending] = useState("yes");
  const [rsvpDone, setRsvpDone] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const countdown = useCountdown(DEMO.weddingTarget);

  const { data: theme, isLoading } = useQuery<ThemeWithStats>({
    queryKey: ["/api/public/themes", slug],
    queryFn: () => fetch(`/api/public/themes/${slug}`).then(r => { if (!r.ok) throw new Error(); return r.json(); }),
    enabled: !!slug,
  });

  const gs = (theme?.globalSettings as ThemeGlobalSettings) || {};
  const bg = gs.backgroundColor || "#1a1008";
  const primary = gs.primaryColor || "#be9b7b";
  const secondary = gs.secondaryColor || "#a07850";
  const textColor = gs.textColor || "#f5f0e8";
  const fontHeading = gs.fontHeading || "'Playfair Display', serif";
  const fontBody = gs.fontBody || "Poppins, sans-serif";
  const radius = gs.borderRadius || "0.5rem";
  const coverImage = gs.coverImage || "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1600&q=85";
  const badge = gs.badge || "Free";
  const subtitle = gs.subtitle || "";

  const isDark = (() => {
    const hex = bg.replace("#", "");
    if (hex.length < 6) return true;
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 < 128;
  })();

  const overlayBg = isDark ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,0.25)";
  const cardBg = isDark ? `${primary}12` : `${primary}08`;
  const cardBorder = `${primary}30`;

  const shareUrl = `${window.location.origin}/themes/${slug}/preview`;

  function copyLink() {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function shareWhatsApp() {
    window.open(`https://wa.me/?text=${encodeURIComponent(`Lihat preview tema undangan ini: ${shareUrl}`)}`, "_blank");
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-950">
        <div className="text-center">
          <Heart className="w-8 h-8 text-rose-300 mx-auto mb-3 animate-pulse" />
          <p className="text-stone-400 text-sm">Memuat preview tema...</p>
        </div>
      </div>
    );
  }

  if (!theme) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-950">
        <div className="text-center px-4">
          <Heart className="w-10 h-10 text-rose-400/30 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-white mb-2">Tema Tidak Ditemukan</h1>
          <Link href="/themes"><Button variant="outline">Lihat Semua Tema</Button></Link>
        </div>
      </div>
    );
  }

  const previewContent = (
    <div
      className="min-h-screen"
      style={{ backgroundColor: bg, color: textColor, fontFamily: fontBody }}
    >
      {/* ── COVER ── */}
      <AnimatePresence>
        {!isOpened && (
          <motion.div
            key="cover"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: -60 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{
              background: `linear-gradient(${overlayBg}, ${overlayBg}), url(${coverImage}) center/cover no-repeat`,
            }}
          >
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: "radial-gradient(circle at 2px 2px, rgba(255,255,255,0.3) 1px, transparent 0)", backgroundSize: "30px 30px" }}
            />
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
              className="text-center px-8 max-w-lg"
            >
              <p className="text-xs uppercase tracking-[0.4em] text-white/60 mb-6">Undangan Pernikahan</p>

              {slug === "minimal-modern" ? (
                <>
                  <h1 className="text-5xl sm:text-6xl font-bold text-white mb-2" style={{ fontFamily: fontHeading }}>{DEMO.brideName}</h1>
                  <p className="text-white/60 tracking-[0.3em] text-sm mb-2">&amp;</p>
                  <h1 className="text-5xl sm:text-6xl font-bold text-white mb-8" style={{ fontFamily: fontHeading }}>{DEMO.groomName}</h1>
                </>
              ) : (
                <>
                  <h1 className="text-5xl sm:text-6xl font-bold text-white mb-3" style={{ fontFamily: fontHeading }}>{DEMO.brideName}</h1>
                  <div className="flex items-center justify-center gap-4 mb-3">
                    <div className="h-px flex-1 max-w-16" style={{ background: `${primary}80` }} />
                    <Heart className="w-5 h-5" style={{ color: primary }} />
                    <div className="h-px flex-1 max-w-16" style={{ background: `${primary}80` }} />
                  </div>
                  <h1 className="text-5xl sm:text-6xl font-bold text-white mb-8" style={{ fontFamily: fontHeading }}>{DEMO.groomName}</h1>
                </>
              )}

              <p className="text-white/60 text-sm tracking-wider mb-10">12 Desember 2027</p>
              <motion.button
                onClick={() => setIsOpened(true)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                className="px-8 py-3 text-sm font-medium transition-all"
                style={{
                  borderRadius: "9999px",
                  border: `1px solid ${primary}`,
                  backgroundColor: `${primary}25`,
                  color: "white",
                }}
                data-testid="button-open-invitation"
              >
                Buka Undangan
              </motion.button>
              <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.5 }} className="mt-10">
                <ChevronDown className="w-5 h-5 mx-auto text-white/30" />
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── MAIN CONTENT (after open) ── */}
      {isOpened && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }}>

          {/* Quote */}
          <motion.section {...sectionAnim} className="py-20 px-4 text-center" style={{ backgroundColor: bg }}>
            <div className="max-w-2xl mx-auto">
              {slug === "romantic-floral" && <div className="text-3xl mb-4 select-none">🕌</div>}
              <div className="text-5xl mb-4 opacity-20" style={{ color: primary }}>"</div>
              <p className="text-lg leading-relaxed mb-4 italic" style={{ fontFamily: fontHeading, color: textColor }}>
                {DEMO.quote}
              </p>
              <p className="text-sm opacity-50">{DEMO.quoteAuthor}</p>
            </div>
          </motion.section>

          {getSeparator(slug, primary)}

          {/* Countdown */}
          <motion.section {...sectionAnim} className="py-20 px-4 text-center" style={{ backgroundColor: `${primary}12` }}>
            <div className="max-w-xl mx-auto">
              <SectionLabel text="Menuju Hari Bahagia" primary={primary} textColor={textColor} slug={slug} />
              {countdown.isPast ? (
                <p className="text-2xl font-bold" style={{ fontFamily: fontHeading, color: textColor }}>
                  🎉 Momen Bahagia Telah Tiba!
                </p>
              ) : (
                <div className="flex items-center justify-center gap-4 sm:gap-8">
                  {[
                    { val: countdown.days, label: "Hari" },
                    { val: countdown.hours, label: "Jam" },
                    { val: countdown.minutes, label: "Menit" },
                    { val: countdown.seconds, label: "Detik" },
                  ].map(({ val, label }) => (
                    <div key={label} className="text-center">
                      <div
                        className="text-4xl sm:text-5xl font-bold mb-1"
                        style={{ fontFamily: fontHeading, color: textColor }}
                      >
                        {String(val).padStart(2, "0")}
                      </div>
                      <p className="text-xs uppercase tracking-wider opacity-50">{label}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.section>

          {getSeparator(slug, primary)}

          {/* Couple */}
          <motion.section {...sectionAnim} className="py-20 px-4 text-center" style={{ backgroundColor: bg }}>
            <div className="max-w-2xl mx-auto">
              <SectionLabel text="Mempelai" primary={primary} textColor={textColor} slug={slug} />
              <div className="flex flex-col sm:flex-row items-center justify-center gap-10 sm:gap-16">
                <div className="text-center">
                  <div
                    className="w-36 h-36 rounded-full mx-auto mb-4 overflow-hidden border-2"
                    style={{ borderColor: `${primary}40` }}
                  >
                    <img src={DEMO.bridePhoto} alt={DEMO.brideName} className="w-full h-full object-cover" />
                  </div>
                  <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: fontHeading, color: textColor }}>{DEMO.brideFullName}</h2>
                  <p className="text-sm opacity-50">{DEMO.brideFather}</p>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="h-px w-10 opacity-20" style={{ background: primary }} />
                  <Heart className="w-7 h-7" style={{ color: primary }} />
                  <div className="h-px w-10 opacity-20" style={{ background: primary }} />
                </div>
                <div className="text-center">
                  <div
                    className="w-36 h-36 rounded-full mx-auto mb-4 overflow-hidden border-2"
                    style={{ borderColor: `${primary}40` }}
                  >
                    <img src={DEMO.groomPhoto} alt={DEMO.groomName} className="w-full h-full object-cover" />
                  </div>
                  <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: fontHeading, color: textColor }}>{DEMO.groomFullName}</h2>
                  <p className="text-sm opacity-50">{DEMO.groomFather}</p>
                </div>
              </div>
            </div>
          </motion.section>

          {getSeparator(slug, primary)}

          {/* Love Story */}
          <motion.section {...sectionAnim} className="py-20 px-4 text-center" style={{ backgroundColor: `${primary}08` }}>
            <div className="max-w-2xl mx-auto">
              <SectionLabel text="Kisah Cinta" primary={primary} textColor={textColor} slug={slug} />
              <SectionHeading text="Our Love Story" fontHeading={fontHeading} textColor={textColor} slug={slug} />
              {slug === "romantic-floral" && <div className="text-2xl mb-6 select-none">🌸</div>}
              <p className="text-base leading-relaxed opacity-70" style={{ fontFamily: slug === "minimal-modern" ? fontBody : fontHeading, fontStyle: slug === "minimal-modern" ? "normal" : "italic" }}>
                {DEMO.loveStory}
              </p>
            </div>
          </motion.section>

          {getSeparator(slug, primary)}

          {/* Events */}
          <motion.section {...sectionAnim} className="py-20 px-4" style={{ backgroundColor: bg }}>
            <div className="max-w-2xl mx-auto">
              <SectionLabel text="Detail Acara" primary={primary} textColor={textColor} slug={slug} />
              <SectionHeading text="Turut Mengundang" fontHeading={fontHeading} textColor={textColor} slug={slug} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {[
                  { title: "Akad Nikah", ...DEMO.akad },
                  { title: "Resepsi", ...DEMO.reception },
                ].map(ev => (
                  <div
                    key={ev.title}
                    className="p-6 text-center"
                    style={{
                      backgroundColor: cardBg,
                      border: `1px solid ${cardBorder}`,
                      borderRadius: radius,
                    }}
                  >
                    <p className="text-xs uppercase tracking-[0.2em] opacity-60 mb-4">{ev.title}</p>
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 opacity-50" />
                      <p className="text-sm">{ev.date}</p>
                    </div>
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Clock className="w-4 h-4 opacity-50" />
                      <p className="text-sm">{ev.time}</p>
                    </div>
                    <p className="font-semibold mt-3" style={{ fontFamily: fontHeading }}>{ev.venue}</p>
                    <p className="text-sm opacity-50 mt-1">{ev.address}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 text-center">
                <a href={DEMO.mapsUrl} target="_blank" rel="noreferrer">
                  <Button
                    variant="outline"
                    className="gap-2"
                    style={{ borderColor: `${primary}40`, color: textColor, backgroundColor: "transparent" }}
                    data-testid="button-maps-demo"
                  >
                    <MapPin className="w-4 h-4" /> Buka Peta Lokasi
                  </Button>
                </a>
              </div>
            </div>
          </motion.section>

          {getSeparator(slug, primary)}

          {/* Gallery */}
          <motion.section {...sectionAnim} className="py-20 px-4" style={{ backgroundColor: `${primary}08` }}>
            <div className="max-w-4xl mx-auto">
              <SectionLabel text="Galeri Foto" primary={primary} textColor={textColor} slug={slug} />
              <SectionHeading text="Momen Berharga" fontHeading={fontHeading} textColor={textColor} slug={slug} />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {DEMO.gallery.map((img, i) => (
                  <motion.div
                    key={i}
                    className="aspect-square overflow-hidden"
                    style={{ borderRadius: radius, border: `1px solid ${primary}20` }}
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    <img src={img} alt={`Gallery ${i + 1}`} className="w-full h-full object-cover" />
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.section>

          {getSeparator(slug, primary)}

          {/* RSVP */}
          <motion.section {...sectionAnim} className="py-20 px-4" style={{ backgroundColor: bg }}>
            <div className="max-w-lg mx-auto">
              <SectionLabel text="Konfirmasi Kehadiran" primary={primary} textColor={textColor} slug={slug} />
              <SectionHeading text="RSVP" fontHeading={fontHeading} textColor={textColor} slug={slug} />
              {rsvpDone ? (
                <div className="text-center py-8">
                  <CheckCircle className="w-12 h-12 mx-auto mb-4" style={{ color: primary }} />
                  <p className="text-lg font-medium">Terima kasih!</p>
                  <p className="opacity-60 text-sm mt-2">Ini adalah mode preview — RSVP tidak dikirim</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm opacity-60 block mb-1.5">Nama Lengkap</label>
                    <Input
                      placeholder="Nama Anda"
                      className="border-opacity-20 bg-white/5"
                      style={{ borderColor: `${primary}30`, backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)", color: textColor }}
                      data-testid="input-demo-rsvp-name"
                    />
                  </div>
                  <div>
                    <label className="text-sm opacity-60 block mb-1.5">Kehadiran</label>
                    <select
                      value={rsvpAttending}
                      onChange={e => setRsvpAttending(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-md outline-none"
                      style={{
                        borderRadius: radius,
                        border: `1px solid ${primary}30`,
                        backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)",
                        color: textColor,
                      }}
                      data-testid="select-demo-rsvp-attending"
                    >
                      <option value="yes" style={{ color: "#000" }}>Hadir</option>
                      <option value="no" style={{ color: "#000" }}>Tidak Hadir</option>
                      <option value="maybe" style={{ color: "#000" }}>Mungkin</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm opacity-60 block mb-1.5">Ucapan (opsional)</label>
                    <Textarea
                      placeholder="Tulis doa dan ucapan..."
                      rows={3}
                      className="resize-none"
                      style={{ borderColor: `${primary}30`, backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)", color: textColor }}
                      data-testid="input-demo-rsvp-message"
                    />
                  </div>
                  <button
                    onClick={() => setRsvpDone(true)}
                    className="w-full py-3 text-sm font-medium transition-all gap-2 flex items-center justify-center"
                    style={{ backgroundColor: primary, color: isDark ? bg : "#fff", borderRadius: radius }}
                    data-testid="button-demo-rsvp-submit"
                  >
                    <Send className="w-4 h-4" /> Kirim Konfirmasi
                  </button>
                  <p className="text-xs text-center opacity-40">Mode preview — data tidak disimpan</p>
                </div>
              )}
            </div>
          </motion.section>

          {getSeparator(slug, primary)}

          {/* Guest Messages */}
          <motion.section {...sectionAnim} className="py-20 px-4" style={{ backgroundColor: `${primary}08` }}>
            <div className="max-w-lg mx-auto">
              <SectionLabel text="Doa & Ucapan" primary={primary} textColor={textColor} slug={slug} />
              <SectionHeading text="Ucapan Tamu" fontHeading={fontHeading} textColor={textColor} slug={slug} />
              <div className="space-y-3 mb-8">
                {DEMO.messages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="p-4"
                    style={{ backgroundColor: cardBg, border: `1px solid ${cardBorder}`, borderRadius: radius }}
                    data-testid={`message-demo-${i}`}
                  >
                    <p className="font-medium text-sm mb-1" style={{ color: primary }}>{msg.name}</p>
                    <p className="text-sm opacity-70">{msg.message}</p>
                  </motion.div>
                ))}
              </div>
              <div className="space-y-2">
                <Input
                  placeholder="Nama Anda"
                  className="text-sm"
                  style={{ borderColor: `${primary}30`, backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)", color: textColor }}
                  data-testid="input-demo-message-name"
                />
                <Textarea
                  placeholder="Tulis doa dan ucapan untuk pasangan..."
                  rows={3}
                  className="resize-none text-sm"
                  style={{ borderColor: `${primary}30`, backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)", color: textColor }}
                  data-testid="input-demo-message-text"
                />
                <button
                  className="w-full py-2.5 text-sm font-medium flex items-center justify-center gap-2"
                  style={{ backgroundColor: primary, color: isDark ? bg : "#fff", borderRadius: radius }}
                  data-testid="button-demo-send-message"
                >
                  <Send className="w-4 h-4" /> Kirim Ucapan
                </button>
              </div>
            </div>
          </motion.section>

          {getSeparator(slug, primary)}

          {/* Digital Gift */}
          <motion.section {...sectionAnim} className="py-20 px-4" style={{ backgroundColor: bg }}>
            <div className="max-w-lg mx-auto">
              <SectionLabel text="Hadiah Pernikahan" primary={primary} textColor={textColor} slug={slug} />
              <SectionHeading text="Kirim Hadiah" fontHeading={fontHeading} textColor={textColor} slug={slug} />
              <p className="text-center opacity-50 text-sm mb-8">Doa restu kalian adalah hadiah terbaik. Namun jika ingin memberikan hadiah:</p>
              <div
                className="p-5 flex items-center justify-between"
                style={{ backgroundColor: cardBg, border: `1px solid ${cardBorder}`, borderRadius: radius }}
                data-testid="gift-demo"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm" style={{ backgroundColor: `${primary}30`, color: textColor }}>
                    BCA
                  </div>
                  <div>
                    <p className="font-semibold">{DEMO.gift.bank}</p>
                    <p className="font-mono text-base tracking-widest mt-0.5" style={{ color: primary }}>{DEMO.gift.accountNumber}</p>
                    <p className="text-xs opacity-50">{DEMO.gift.accountName}</p>
                  </div>
                </div>
                <button
                  onClick={() => { navigator.clipboard.writeText(DEMO.gift.accountNumber); }}
                  className="p-2.5 rounded-md transition-colors"
                  style={{ backgroundColor: `${primary}20` }}
                  data-testid="button-demo-copy-gift"
                >
                  <Copy className="w-4 h-4 opacity-70" />
                </button>
              </div>
            </div>
          </motion.section>

          {/* Closing */}
          <motion.section {...sectionAnim} className="py-24 px-4 text-center" style={{ backgroundColor: `${primary}15` }}>
            <div className="max-w-xl mx-auto">
              {slug === "romantic-floral" && <div className="text-3xl mb-6 select-none">🌸 💍 🌸</div>}
              {(slug === "luxury-gold" || slug === "classic-elegant") && (
                <div className="text-xl mb-6 tracking-widest" style={{ color: primary }}>✦</div>
              )}
              <h2 className="text-4xl font-bold mb-4" style={{ fontFamily: fontHeading, color: textColor }}>
                {DEMO.brideName} & {DEMO.groomName}
              </h2>
              <p className="opacity-60 text-sm mb-6">12 Desember 2027</p>
              <p className="opacity-50 text-sm leading-relaxed max-w-sm mx-auto">
                Merupakan suatu kehormatan bagi kami mengundang Bapak/Ibu/Saudara/i untuk hadir di hari bahagia kami. Atas doa dan kehadiran Anda, kami ucapkan terima kasih.
              </p>
              <div className="mt-10 pt-10 border-t opacity-20" style={{ borderColor: primary }}>
                <p className="text-xs tracking-widest uppercase" style={{ color: textColor }}>WedSaas — Undangan Digital Premium</p>
              </div>
            </div>
          </motion.section>
        </motion.div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-950">
      {/* ── TOP BAR ── */}
      <div className="fixed top-0 left-0 right-0 z-[60] bg-stone-900/95 backdrop-blur-sm border-b border-stone-800">
        <div className="max-w-5xl mx-auto px-3 h-14 flex items-center gap-2">
          <Link href={`/themes/${slug}`}>
            <button className="flex items-center gap-1.5 text-sm text-stone-400 hover:text-white transition-colors flex-shrink-0" data-testid="button-back-to-detail">
              <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">Detail Tema</span>
            </button>
          </Link>

          <div className="h-4 w-px bg-stone-700 mx-1" />

          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Heart className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span className="font-semibold text-white text-sm truncate">{theme.name}</span>
            <Badge variant="secondary" className="text-xs hidden sm:flex flex-shrink-0">{badge}</Badge>
          </div>

          {/* Device toggle */}
          <div className="flex items-center gap-1 bg-stone-800 rounded-md p-1 flex-shrink-0">
            <button
              onClick={() => setIsMobile(false)}
              className={`p-1.5 rounded transition-colors ${!isMobile ? "bg-stone-600 text-white" : "text-stone-400 hover:text-white"}`}
              data-testid="button-device-desktop"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsMobile(true)}
              className={`p-1.5 rounded transition-colors ${isMobile ? "bg-stone-600 text-white" : "text-stone-400 hover:text-white"}`}
              data-testid="button-device-mobile"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>

          {/* Share */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setShareOpen(!shareOpen)}
              className="p-2 rounded-md bg-stone-800 text-stone-400 hover:text-white transition-colors"
              data-testid="button-share-preview"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <AnimatePresence>
              {shareOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -8 }}
                  className="absolute right-0 top-full mt-2 bg-stone-800 border border-stone-700 rounded-lg shadow-xl p-2 min-w-48 z-10"
                >
                  <button
                    onClick={() => { copyLink(); setShareOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-stone-300 hover:bg-stone-700 rounded-md transition-colors"
                    data-testid="button-copy-preview-link"
                  >
                    {copied ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    {copied ? "Link Disalin!" : "Salin Link"}
                  </button>
                  <button
                    onClick={() => { shareWhatsApp(); setShareOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-stone-300 hover:bg-stone-700 rounded-md transition-colors"
                    data-testid="button-share-whatsapp"
                  >
                    <span className="text-base">💬</span> Share via WhatsApp
                  </button>
                  <button
                    onClick={() => setShareOpen(false)}
                    className="absolute top-1 right-1 p-1 text-stone-500 hover:text-stone-300 rounded"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link href="/register" className="flex-shrink-0">
            <Button size="sm" className="gap-1.5 text-xs" data-testid="button-use-theme-topbar">
              <Heart className="w-3.5 h-3.5" /> Gunakan Tema
            </Button>
          </Link>
        </div>
      </div>

      {/* ── PREVIEW CANVAS ── */}
      <div className="pt-14 bg-stone-950 min-h-screen" data-testid="preview-canvas-wrapper">
        <div
          className="transition-all duration-500 mx-auto"
          style={{
            width: isMobile ? "390px" : "100%",
            boxShadow: isMobile ? "0 0 60px rgba(0,0,0,0.8)" : "none",
          }}
          data-testid="preview-canvas"
        >
          {previewContent}
        </div>
      </div>

      {/* Floating "Gunakan Tema" button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
      >
        <Link href="/register">
          <Button
            size="lg"
            className="shadow-2xl gap-2 px-6 rounded-full"
            style={{ background: `linear-gradient(135deg, ${primary}, ${secondary || primary})` }}
            data-testid="button-use-theme-floating"
          >
            <Heart className="w-4 h-4" /> Gunakan Tema Ini
          </Button>
        </Link>
      </motion.div>
    </div>
  );
}
