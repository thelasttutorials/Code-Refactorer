import { useState, useEffect, useRef } from "react";
import { useRoute, Link, useSearch } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  Heart, MapPin, Calendar, Clock, Music, Music2, ChevronDown, Copy, CheckCircle, Send, User, Users, Share2, X, Navigation, CalendarDays, MessageCircle
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Invitation, RsvpResponse, GuestMessage, DigitalGift, GalleryImage, WeddingTheme, ThemeBlock, UserTemplate, UserTemplateSection, LoveStoryItem, Guest } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";

type PublicData = {
  invitation: Invitation;
  rsvp: RsvpResponse[];
  messages: GuestMessage[];
  gifts: DigitalGift[];
  gallery: GalleryImage[];
  loveStory: LoveStoryItem[];
  theme: WeddingTheme | null;
  blocks: ThemeBlock[];
  userTemplate?: UserTemplate | null;
  userTemplateSections?: UserTemplateSection[];
  showWatermark?: boolean;
};

function useCountdown(targetDate: string | undefined) {
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (!targetDate) return;
    const parseDateStr = (str: string) => {
      const parts = str.match(/(\d{1,2})\s+(\w+)\s+(\d{4})/);
      if (parts) {
        const months: Record<string, number> = {
          Januari: 0, Februari: 1, Maret: 2, April: 3, Mei: 4, Juni: 5,
          Juli: 6, Agustus: 7, September: 8, Oktober: 9, November: 10, Desember: 11,
          January: 0, February: 1, March: 2, May: 4, June: 5,
          July: 6, August: 7, October: 9, December: 11,
        };
        const d = parseInt(parts[1]);
        const m = months[parts[2]] ?? 0;
        const y = parseInt(parts[3]);
        return new Date(y, m, d).getTime();
      }
      return new Date(str).getTime();
    };
    const target = parseDateStr(targetDate);
    const interval = setInterval(() => {
      const now = Date.now();
      const diff = target - now;
      if (diff <= 0) { setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 }); clearInterval(interval); return; }
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  return countdown;
}

function MusicPlayer({ musicUrl }: { musicUrl: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const tryPlay = async () => {
      try { await audio.play(); setPlaying(true); } catch {}
    };
    const onInteract = () => { tryPlay(); document.removeEventListener("click", onInteract); };
    document.addEventListener("click", onInteract, { once: true });
    return () => document.removeEventListener("click", onInteract);
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) { audio.pause(); setPlaying(false); }
    else { audio.play(); setPlaying(true); }
  };

  return (
    <>
      <audio ref={audioRef} src={musicUrl} loop preload="none" />
      <button
        onClick={toggle}
        className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-black/70 text-white flex items-center justify-center shadow-lg backdrop-blur-sm"
        data-testid="button-music-toggle"
      >
        {playing ? <Music className="w-5 h-5" /> : <Music2 className="w-5 h-5" />}
      </button>
    </>
  );
}

const rsvpSchema = z.object({
  name: z.string().min(2, "Nama wajib diisi"),
  phone: z.string().optional(),
  attending: z.enum(["yes", "no", "maybe"], { required_error: "Pilih konfirmasi kehadiran" }),
  guestCount: z.coerce.number().min(1).max(10).default(1),
  message: z.string().optional(),
});

const messageSchema = z.object({
  name: z.string().min(2, "Nama wajib diisi"),
  message: z.string().min(3, "Pesan wajib diisi"),
});

const giftConfirmSchema = z.object({
  senderName: z.string().min(2, "Nama pengirim wajib diisi"),
  amount: z.coerce.number().optional(),
  message: z.string().optional(),
  giftId: z.string(),
});

export default function PublicInvitation() {
  const [, paramsInvite] = useRoute("/invite/:slug");
  const [, paramsInvitation] = useRoute("/invitation/:slug");
  const slug = paramsInvite?.slug || paramsInvitation?.slug;
  const { toast } = useToast();
  const search = useSearch();
  const guestToken = new URLSearchParams(search).get("guest");

  const [rsvpSent, setRsvpSent] = useState(false);
  const [msgSent, setMsgSent] = useState(false);
  const [copiedGift, setCopiedGift] = useState<string | null>(null);
  const [isOpened, setIsOpened] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [confirmingGiftId, setConfirmingGiftId] = useState<string | null>(null);

  const { data, isLoading, isError } = useQuery<PublicData>({
    queryKey: ["/api/public/invitation", slug],
    queryFn: () => fetch(`/api/public/invitation/${slug}`).then(r => {
      if (!r.ok) throw new Error();
      return r.json();
    }),
    enabled: !!slug,
  });

  const { data: guestData } = useQuery<Guest>({
    queryKey: ["/api/public/guest", guestToken],
    queryFn: () => fetch(`/api/public/guest/${guestToken}`).then(r => r.ok ? r.json() : null),
    enabled: !!guestToken,
  });

  const countdown = useCountdown(data?.invitation?.receptionDate ?? data?.invitation?.akadDate ?? undefined);

  const rsvpForm = useForm<z.infer<typeof rsvpSchema>>({
    resolver: zodResolver(rsvpSchema),
    defaultValues: { name: guestData?.name || "", phone: guestData?.phone || "", attending: "yes", guestCount: guestData?.guestCount || 1, message: "" },
  });

  // Update RSVP form when guest data is loaded
  useEffect(() => {
    if (guestData) {
      rsvpForm.reset({
        name: guestData.name,
        phone: guestData.phone || "",
        attending: "yes",
        guestCount: guestData.guestCount || 1,
        message: "",
      });
    }
  }, [guestData, rsvpForm]);

  const msgForm = useForm<z.infer<typeof messageSchema>>({
    resolver: zodResolver(messageSchema),
    defaultValues: { name: guestData?.name || "", message: "" },
  });

  const giftConfirmForm = useForm<z.infer<typeof giftConfirmSchema>>({
    resolver: zodResolver(giftConfirmSchema),
    defaultValues: { senderName: guestData?.name || "", amount: undefined, message: "", giftId: "" },
  });

  const submitRsvp = useMutation({
    mutationFn: (d: z.infer<typeof rsvpSchema>) => apiRequest("POST", `/api/public/invitation/${slug}/rsvp`, d).then(r => r.json()),
    onSuccess: () => { setRsvpSent(true); rsvpForm.reset(); toast({ title: "RSVP terkirim! Terima kasih." }); },
    onError: (err: Error) => toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  });

  const submitMsg = useMutation({
    mutationFn: (d: z.infer<typeof messageSchema>) => apiRequest("POST", `/api/public/invitation/${slug}/messages`, d).then(r => r.json()),
    onSuccess: () => { setMsgSent(true); msgForm.reset(); setTimeout(() => setMsgSent(false), 3000); toast({ title: "Ucapan terkirim!" }); },
    onError: (err: Error) => toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  });

  const submitGiftConfirm = useMutation({
    mutationFn: (d: z.infer<typeof giftConfirmSchema>) => apiRequest("POST", `/api/public/invitation/${slug}/gift-confirm`, d).then(r => r.json()),
    onSuccess: () => { setConfirmingGiftId(null); giftConfirmForm.reset(); toast({ title: "Konfirmasi transfer terkirim! Terima kasih." }); },
    onError: (err: Error) => toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  });

  function trackShare(platform: string) {
    if (data?.invitation?.id) {
      fetch("/api/track-share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invitationId: data.invitation.id, platform }),
      }).catch(() => {});
    }
  }

  function copyGift(text: string, id: string) {
    navigator.clipboard.writeText(text);
    setCopiedGift(id);
    setTimeout(() => setCopiedGift(null), 2000);
    toast({ title: "Nomor disalin!" });
  }

  function shareInvitation() {
    const url = `${window.location.origin}/invitation/${slug}`;
    const groom = data?.invitation?.groomName || "";
    const bride = data?.invitation?.brideName || "";
    if (navigator.share) {
      navigator.share({ title: `Undangan ${groom} & ${bride}`, url });
      trackShare("native_share");
    } else {
      setShareOpen(prev => !prev);
    }
  }

  function copyInvLink() {
    const url = `${window.location.origin}/invitation/${slug}`;
    navigator.clipboard.writeText(url);
    toast({ title: "Link undangan disalin!" });
    setShareOpen(false);
    trackShare("copy_link");
  }

  function shareWA() {
    const url = `${window.location.origin}/invitation/${slug}`;
    const groom = data?.invitation?.groomName || "";
    const bride = data?.invitation?.brideName || "";
    const text = `Anda mendapat undangan pernikahan dari ${groom} & ${bride}. Buka di: ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
    setShareOpen(false);
    trackShare("whatsapp");
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-950">
        <div className="text-center">
          <Heart className="w-8 h-8 text-rose-300 mx-auto mb-3 animate-pulse" />
          <p className="text-stone-400 text-sm">Memuat undangan...</p>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-950">
        <div className="text-center px-4">
          <Heart className="w-10 h-10 text-rose-400/30 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Undangan Tidak Ditemukan</h1>
          <p className="text-stone-400 mb-6">Link undangan tidak valid atau sudah tidak aktif</p>
          <Link href="/"><Button variant="outline">Kembali ke Beranda</Button></Link>
        </div>
      </div>
    );
  }

  const inv = data.invitation;

  // If invitation has a user template, use its global settings; otherwise use theme settings
  const utSections = data.userTemplateSections || [];
  const utTemplate = data.userTemplate ?? null;
  const utGlobalSettings = (utTemplate?.globalSettings as any) || null;

  function isSectionVisible(sectionType: string): boolean {
    if (!utTemplate) return true; // No user template = show all
    const section = utSections.find(s => s.sectionType === sectionType);
    if (!section) return false; // Not in template = hide
    return section.isVisible !== false;
  }

  function getSectionContent(sectionType: string): Record<string, any> {
    const section = utSections.find(s => s.sectionType === sectionType);
    return (section?.content as any) || {};
  }

  const gs = utGlobalSettings || (data.theme?.globalSettings as any) || {};
  const fontHeading = gs.fontHeading || "'Playfair Display', serif";
  const primaryColor = gs.primaryColor || "#be9b7b";
  const bgColor = gs.backgroundColor || "#1a1008";
  const textColor = gs.textColor || "#f5f0e8";

  const coverBg = inv.coverImage
    ? `url(${inv.coverImage})`
    : `radial-gradient(ellipse at top, #3d1f15, #1a0f08)`;

  return (
    <div className="min-h-screen" style={{ backgroundColor: bgColor, color: textColor }}>
      {inv.musicUrl && <MusicPlayer musicUrl={inv.musicUrl} />}

      {/* Floating Share Button */}
      {isOpened && (
        <div className="fixed bottom-6 left-6 z-50">
          <AnimatePresence>
            {shareOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.9 }}
                className="mb-3 rounded-xl shadow-2xl overflow-hidden"
                style={{ backgroundColor: bgColor, border: `1px solid ${primaryColor}30` }}
              >
                <button
                  onClick={copyInvLink}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:opacity-80 transition-opacity border-b text-left"
                  style={{ borderColor: `${primaryColor}20`, color: textColor }}
                  data-testid="button-share-copy-link"
                >
                  <Copy className="w-4 h-4 opacity-60" />
                  <span className="text-sm">Salin Link</span>
                </button>
                <button
                  onClick={shareWA}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:opacity-80 transition-opacity text-left"
                  style={{ color: textColor }}
                  data-testid="button-share-whatsapp-public"
                >
                  <span className="text-base">💬</span>
                  <span className="text-sm">WhatsApp</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          <button
            onClick={shareInvitation}
            className="w-12 h-12 rounded-full shadow-xl flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
            style={{ backgroundColor: primaryColor, color: bgColor }}
            data-testid="button-share-invitation"
          >
            {shareOpen ? <X className="w-5 h-5" /> : <Share2 className="w-5 h-5" />}
          </button>
        </div>
      )}

      {/* Cover / Opening */}
      {!isOpened ? (
        <div
          className="min-h-screen flex items-center justify-center relative overflow-hidden"
          style={{
            background: inv.coverImage
              ? `linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.7)), ${coverBg}`
              : `radial-gradient(ellipse at top, #3d1f15, #1a0f08)`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          data-testid="section-cover"
        >
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: "radial-gradient(circle at 2px 2px, rgba(255,255,255,0.3) 1px, transparent 0)", backgroundSize: "30px 30px" }}
          />
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="text-center px-8 max-w-lg"
          >
            <p className="text-xs uppercase tracking-[0.3em] text-white/60 mb-6">Undangan Pernikahan</p>
            <h1 className="text-5xl sm:text-6xl font-bold text-white mb-3" style={{ fontFamily: fontHeading }}>
              {inv.brideName}
            </h1>
            <div className="flex items-center justify-center gap-4 mb-3">
              <div className="h-px flex-1 max-w-16" style={{ background: `${primaryColor}60` }} />
              <Heart className="w-5 h-5" style={{ color: primaryColor }} />
              <div className="h-px flex-1 max-w-16" style={{ background: `${primaryColor}60` }} />
            </div>
            <h1 className="text-5xl sm:text-6xl font-bold text-white mb-8" style={{ fontFamily: fontHeading }}>
              {inv.groomName}
            </h1>
            {(inv.receptionDate || inv.akadDate) && (
              <p className="text-white/70 text-sm tracking-wider mb-10">
                {inv.receptionDate || inv.akadDate}
              </p>
            )}
            <motion.button
              onClick={() => setIsOpened(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              className="px-8 py-3 rounded-full text-sm font-medium border text-white transition-all"
              style={{ borderColor: primaryColor, backgroundColor: `${primaryColor}20` }}
              data-testid="button-open-invitation"
            >
              Buka Undangan
            </motion.button>
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="mt-10"
            >
              <ChevronDown className="w-5 h-5 mx-auto text-white/40" />
            </motion.div>
          </motion.div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          {/* Quote */}
          {inv.quote && isSectionVisible("quote") && (
            <section className="py-20 px-4 text-center" style={{ backgroundColor: `${bgColor}` }} data-testid="section-quote">
              <div className="max-w-2xl mx-auto">
                <div className="text-4xl mb-6 opacity-30" style={{ color: primaryColor }}>"</div>
                <p className="text-lg leading-relaxed italic mb-4" style={{ fontFamily: fontHeading, color: textColor }}>
                  {inv.quote}
                </p>
                {inv.quoteAuthor && (
                  <p className="text-sm opacity-60">{inv.quoteAuthor}</p>
                )}
              </div>
            </section>
          )}

          {/* Couple */}
          {isSectionVisible("couple") && (
            <section className="py-20 px-4 text-center" style={{ backgroundColor: `${bgColor}ee` }} data-testid="section-couple">
              <div className="max-w-2xl mx-auto">
                <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-12">Mempelai</p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-10 sm:gap-16">
                  <div className="text-center">
                    {inv.bridePhoto ? (
                      <div className="w-36 h-36 rounded-full mx-auto mb-4 overflow-hidden border-2" style={{ borderColor: `${primaryColor}40` }}>
                        <img src={inv.bridePhoto} alt={inv.brideName} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-36 h-36 rounded-full mx-auto mb-4 bg-white/5 border-2 flex items-center justify-center" style={{ borderColor: `${primaryColor}40` }}>
                        <User className="w-12 h-12 opacity-30" />
                      </div>
                    )}
                    <h2 className="text-3xl font-bold" style={{ fontFamily: fontHeading, color: textColor }}>{inv.brideName}</h2>
                  </div>

                  <div className="flex flex-col items-center gap-3">
                    <div className="h-px w-12 opacity-30" style={{ backgroundColor: primaryColor }} />
                    <Heart className="w-8 h-8" style={{ color: primaryColor }} />
                    <div className="h-px w-12 opacity-30" style={{ backgroundColor: primaryColor }} />
                  </div>

                  <div className="text-center">
                    {inv.groomPhoto ? (
                      <div className="w-36 h-36 rounded-full mx-auto mb-4 overflow-hidden border-2" style={{ borderColor: `${primaryColor}40` }}>
                        <img src={inv.groomPhoto} alt={inv.groomName} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-36 h-36 rounded-full mx-auto mb-4 bg-white/5 border-2 flex items-center justify-center" style={{ borderColor: `${primaryColor}40` }}>
                        <User className="w-12 h-12 opacity-30" />
                      </div>
                    )}
                    <h2 className="text-3xl font-bold" style={{ fontFamily: fontHeading, color: textColor }}>{inv.groomName}</h2>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Countdown */}
          {(inv.receptionDate || inv.akadDate) && isSectionVisible("countdown") && (
            <section className="py-20 px-4 text-center" style={{ backgroundColor: `${primaryColor}15` }} data-testid="section-countdown">
              <div className="max-w-xl mx-auto">
                <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-10">Menuju Hari Bahagia</p>
                <div className="flex items-center justify-center gap-4 sm:gap-8">
                  {[
                    { val: countdown.days, label: "Hari" },
                    { val: countdown.hours, label: "Jam" },
                    { val: countdown.minutes, label: "Menit" },
                    { val: countdown.seconds, label: "Detik" },
                  ].map(({ val, label }) => (
                    <div key={label} className="text-center">
                      <div className="text-4xl sm:text-5xl font-bold mb-1" style={{ fontFamily: fontHeading, color: textColor }}>
                        {String(val).padStart(2, "0")}
                      </div>
                      <p className="text-xs uppercase tracking-wider opacity-50">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Events */}
          {(inv.akadDate || inv.receptionDate) && isSectionVisible("events") && (
            <section className="py-20 px-4" style={{ backgroundColor: bgColor }} data-testid="section-events">
              <div className="max-w-2xl mx-auto">
                <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-12 text-center">Detail Acara</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {inv.akadDate && (
                    <div className="p-6 rounded-lg border text-center" style={{ borderColor: `${primaryColor}30`, backgroundColor: `${primaryColor}08` }}>
                      <p className="text-xs uppercase tracking-[0.2em] opacity-60 mb-4">Akad Nikah</p>
                      {inv.akadDate && <div className="flex items-center justify-center gap-2 mb-2"><Calendar className="w-4 h-4 opacity-60" /><p className="text-sm">{inv.akadDate}</p></div>}
                      {inv.akadTime && <div className="flex items-center justify-center gap-2 mb-2"><Clock className="w-4 h-4 opacity-60" /><p className="text-sm">{inv.akadTime}</p></div>}
                      {inv.akadVenue && <p className="font-semibold mt-3" style={{ fontFamily: fontHeading }}>{inv.akadVenue}</p>}
                      {inv.akadAddress && <p className="text-sm opacity-60 mt-1">{inv.akadAddress}</p>}
                    </div>
                  )}
                  {inv.receptionDate && (
                    <div className="p-6 rounded-lg border text-center" style={{ borderColor: `${primaryColor}30`, backgroundColor: `${primaryColor}08` }}>
                      <p className="text-xs uppercase tracking-[0.2em] opacity-60 mb-4">Resepsi</p>
                      {inv.receptionDate && <div className="flex items-center justify-center gap-2 mb-2"><Calendar className="w-4 h-4 opacity-60" /><p className="text-sm">{inv.receptionDate}</p></div>}
                      {inv.receptionTime && <div className="flex items-center justify-center gap-2 mb-2"><Clock className="w-4 h-4 opacity-60" /><p className="text-sm">{inv.receptionTime}</p></div>}
                      {inv.receptionVenue && <p className="font-semibold mt-3" style={{ fontFamily: fontHeading }}>{inv.receptionVenue}</p>}
                      {inv.receptionAddress && <p className="text-sm opacity-60 mt-1">{inv.receptionAddress}</p>}
                    </div>
                  )}
                </div>
                {inv.mapsUrl && (
                  <div className="mt-6 text-center">
                    <a href={inv.mapsUrl} target="_blank" rel="noreferrer">
                      <Button variant="outline" className="gap-2 border-white/20 text-white bg-transparent" data-testid="button-maps">
                        <MapPin className="w-4 h-4" /> Buka Peta
                      </Button>
                    </a>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Gallery */}
          {data.gallery.length > 0 && isSectionVisible("gallery") && (
            <section className="py-20 px-4" style={{ backgroundColor: `${bgColor}` }} data-testid="section-gallery">
              <div className="max-w-4xl mx-auto">
                <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-12 text-center">Galeri</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {data.gallery.map(img => (
                    <div key={img.id} className="aspect-square rounded-md overflow-hidden" style={{ border: `1px solid ${primaryColor}20` }}>
                      <img src={img.url} alt={img.caption || ""} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* RSVP */}
          {isSectionVisible("rsvp") && (
            <section className="py-20 px-4" style={{ backgroundColor: `${primaryColor}12` }} data-testid="section-rsvp">
            <div className="max-w-lg mx-auto">
              <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-2 text-center">Konfirmasi Kehadiran</p>
              <h2 className="text-3xl font-bold text-center mb-10" style={{ fontFamily: fontHeading }}>RSVP</h2>
              {rsvpSent ? (
                <div className="text-center py-8">
                  <CheckCircle className="w-12 h-12 mx-auto mb-4" style={{ color: primaryColor }} />
                  <p className="text-lg font-medium">Terima kasih!</p>
                  <p className="opacity-60 text-sm mt-2">Konfirmasi kehadiran Anda sudah kami terima</p>
                </div>
              ) : (
                <Form {...rsvpForm}>
                  <form onSubmit={rsvpForm.handleSubmit(d => submitRsvp.mutate(d))} className="space-y-4">
                    <FormField control={rsvpForm.control} name="name" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="opacity-70">Nama Lengkap</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Nama Anda"
                            data-testid="input-rsvp-name"
                            className="border-white/20 bg-white/5 text-white placeholder:text-white/30"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={rsvpForm.control} name="phone" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="opacity-70">No. HP (opsional)</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="08xxxxxxxxxx"
                            data-testid="input-rsvp-phone"
                            className="border-white/20 bg-white/5 text-white placeholder:text-white/30"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={rsvpForm.control} name="attending" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="opacity-70">Kehadiran</FormLabel>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger className="border-white/20 bg-white/5 text-white" data-testid="select-rsvp-attending">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="yes">Hadir</SelectItem>
                              <SelectItem value="no">Tidak Hadir</SelectItem>
                              <SelectItem value="maybe">Mungkin</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={rsvpForm.control} name="guestCount" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="opacity-70">Jumlah Tamu</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number" min={1} max={10}
                              data-testid="input-rsvp-guest-count"
                              className="border-white/20 bg-white/5 text-white"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>
                    <FormField control={rsvpForm.control} name="message" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="opacity-70">Pesan (opsional)</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder="Tulis pesan untuk pasangan..."
                            data-testid="input-rsvp-message"
                            className="border-white/20 bg-white/5 text-white placeholder:text-white/30 resize-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <Button
                      type="submit"
                      className="w-full gap-2"
                      disabled={submitRsvp.isPending}
                      style={{ backgroundColor: primaryColor, color: "#fff", borderColor: primaryColor }}
                      data-testid="button-submit-rsvp"
                    >
                      <Send className="w-4 h-4" />
                      {submitRsvp.isPending ? "Mengirim..." : "Kirim Konfirmasi"}
                    </Button>
                  </form>
                </Form>
              )}
            </div>
          </section>
          )}

          {/* Messages */}
          {isSectionVisible("messages") && (
          <section className="py-20 px-4" style={{ backgroundColor: bgColor }} data-testid="section-messages">
            <div className="max-w-lg mx-auto">
              <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-2 text-center">Doa & Ucapan</p>
              <h2 className="text-3xl font-bold text-center mb-10" style={{ fontFamily: fontHeading }}>Ucapan Tamu</h2>

              <Form {...msgForm}>
                <form onSubmit={msgForm.handleSubmit(d => submitMsg.mutate(d))} className="space-y-3 mb-10">
                  <div className="grid grid-cols-1 gap-3">
                    <FormField control={msgForm.control} name="name" render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Nama Anda"
                            data-testid="input-message-name"
                            className="border-white/20 bg-white/5 text-white placeholder:text-white/30"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={msgForm.control} name="message" render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder="Tulis doa dan ucapan untuk pasangan..."
                            data-testid="input-message-text"
                            rows={3}
                            className="border-white/20 bg-white/5 text-white placeholder:text-white/30 resize-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={submitMsg.isPending}
                    style={{ backgroundColor: primaryColor, borderColor: primaryColor }}
                    data-testid="button-submit-message"
                    className="gap-2 text-white"
                  >
                    {msgSent ? <CheckCircle className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                    {msgSent ? "Terkirim!" : "Kirim Ucapan"}
                  </Button>
                </form>
              </Form>

              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {data.messages.map(msg => (
                  <div key={msg.id} className="p-4 rounded-lg" style={{ backgroundColor: `${primaryColor}10`, border: `1px solid ${primaryColor}20` }} data-testid={`message-item-${msg.id}`}>
                    <p className="font-medium text-sm mb-1">{msg.name}</p>
                    <p className="text-sm opacity-70">{msg.message}</p>
                  </div>
                ))}
                {data.messages.length === 0 && (
                  <p className="text-center opacity-40 text-sm py-4">Belum ada ucapan. Jadilah yang pertama!</p>
                )}
              </div>
            </div>
          </section>
          )}

          {/* Gifts */}
          {data.gifts.length > 0 && isSectionVisible("gifts") && (
            <section className="py-20 px-4" style={{ backgroundColor: `${primaryColor}12` }} data-testid="section-gifts">
              <div className="max-w-lg mx-auto">
                <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-2 text-center">Hadiah Pernikahan</p>
                <h2 className="text-3xl font-bold text-center mb-4" style={{ fontFamily: fontHeading }}>Kirim Hadiah</h2>
                <p className="text-center opacity-60 text-sm mb-10">Doa restu kalian adalah hadiah terbaik bagi kami. Namun jika ingin memberikan hadiah, berikut informasinya:</p>
                <div className="space-y-3">
                  {data.gifts.map(gift => (
                    <div key={gift.id} className="p-4 rounded-lg flex items-center justify-between" style={{ backgroundColor: `${primaryColor}10`, border: `1px solid ${primaryColor}20` }} data-testid={`gift-item-${gift.id}`}>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm" style={{ backgroundColor: `${primaryColor}30`, color: textColor }}>
                          {gift.provider.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium">{gift.provider}</p>
                          <p className="text-sm opacity-60">{gift.accountNumber}</p>
                          <p className="text-xs opacity-50">{gift.accountName}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => copyGift(gift.accountNumber, gift.id)}
                        className="p-2 rounded-md transition-colors"
                        style={{ backgroundColor: `${primaryColor}20` }}
                        data-testid={`button-copy-gift-${gift.id}`}
                      >
                        {copiedGift === gift.id ? <CheckCircle className="w-4 h-4" style={{ color: primaryColor }} /> : <Copy className="w-4 h-4 opacity-60" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Closing */}
          {isSectionVisible("closing") && <section className="py-24 px-4 text-center" style={{
            background: inv.coverImage
              ? `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.8)), url(${inv.coverImage})`
              : `radial-gradient(ellipse at bottom, #3d1f15, #1a0f08)`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }} data-testid="section-closing">
            <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-8">Terima Kasih</p>
            <h2 className="text-4xl font-bold text-white mb-6" style={{ fontFamily: fontHeading }}>
              {inv.brideName} & {inv.groomName}
            </h2>
            <p className="text-white/60 max-w-sm mx-auto text-sm">
              Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.
            </p>
            <div className="mt-8 flex items-center justify-center gap-3">
              <div className="h-px w-16" style={{ backgroundColor: `${primaryColor}60` }} />
              <Heart className="w-5 h-5" style={{ color: primaryColor }} />
              <div className="h-px w-16" style={{ backgroundColor: `${primaryColor}60` }} />
            </div>
          </section>}
        </motion.div>
      )}
    </div>
  );
}
