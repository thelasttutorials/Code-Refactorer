import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { Heart, Sparkles, Smartphone, Globe, Edit3, Image, Gift, Users, CheckCircle, Star, ArrowRight, Play, Eye } from "lucide-react";
import { motion } from "framer-motion";
import * as LucideIcons from "lucide-react";
import type { ThemeWithStats } from "@shared/schema";

const fadeIn = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
const stagger = { visible: { transition: { staggerChildren: 0.1 } } };

function getCmsValue(settings: Record<string, any> | undefined, key: string, fallback: any) {
  if (!settings || !settings[key]) return fallback;
  try {
    const val = settings[key];
    return typeof val === 'string' ? JSON.parse(val) : val;
  } catch (e) {
    return settings[key] || fallback;
  }
}

function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Heart className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">WedSaas</span>
          </div>
        </Link>
        <div className="hidden md:flex items-center gap-6">
          <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Fitur</a>
          <a href="#howit" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Cara Kerja</a>
          <Link href="/themes" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Tema</Link>
          <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Harga</a>
          <a href="#faq" className="text-sm text-muted-foreground hover:text-foreground transition-colors">FAQ</a>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/login">
            <Button variant="ghost" size="sm" data-testid="button-nav-login">Masuk</Button>
          </Link>
          <Link href="/register">
            <Button size="sm" data-testid="button-nav-register">Mulai Gratis</Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}

const features = [
  { icon: Edit3, title: "Builder Visual", desc: "Susun undangan dengan drag & drop. Tidak perlu coding sama sekali." },
  { icon: Smartphone, title: "Responsif di Semua Device", desc: "Undangan tampil sempurna di HP, tablet, dan desktop." },
  { icon: Globe, title: "Link Khusus", desc: "Bagikan undangan dengan link unik yang mudah diingat." },
  { icon: Users, title: "RSVP Online", desc: "Kumpulkan konfirmasi kehadiran tamu secara digital." },
  { icon: Image, title: "Galeri Foto", desc: "Tampilkan foto-foto kenangan indah kalian bersama." },
  { icon: Gift, title: "Hadiah Digital", desc: "Terima hadiah melalui transfer bank atau e-wallet dengan mudah." },
];

const steps = [
  { num: "01", title: "Daftar Akun", desc: "Buat akun gratis dalam 30 detik. Tidak perlu kartu kredit." },
  { num: "02", title: "Isi Data Pernikahan", desc: "Masukkan nama, tanggal, lokasi, dan detail acara kalian." },
  { num: "03", title: "Pilih Tema", desc: "Pilih dari berbagai tema elegan yang bisa dikustomisasi." },
  { num: "04", title: "Bagikan & Rayakan", desc: "Bagikan link undangan ke semua tamu dan mulai menerima RSVP!" },
];

const pricing = [
  {
    name: "Gratis",
    price: "Rp 0",
    period: "",
    desc: "Sempurna untuk mencoba",
    features: ["1 undangan aktif", "Semua fitur dasar", "RSVP & pesan tamu", "Link undangan"],
    cta: "Mulai Gratis",
    variant: "outline" as const,
    highlighted: false,
  },
  {
    name: "Premium",
    price: "Rp 99.000",
    period: "/undangan",
    desc: "Untuk hari spesial yang sempurna",
    features: ["Undangan tak terbatas", "Semua tema premium", "Galeri foto", "Hadiah digital", "Countdown timer", "Musik latar", "Statistik tamu", "Prioritas dukungan"],
    cta: "Pilih Premium",
    variant: "default" as const,
    highlighted: true,
  },
  {
    name: "Pro",
    price: "Rp 199.000",
    period: "/undangan",
    desc: "Untuk pasangan yang menginginkan yang terbaik",
    features: ["Semua fitur Premium", "Custom domain", "Video background", "Animasi eksklusif", "Template eksklusif", "Konsultasi desain"],
    cta: "Hubungi Kami",
    variant: "outline" as const,
    highlighted: false,
  },
];

const testimonials = [
  { name: "Reza & Alya", text: "Undangan kami mendapat banyak pujian dari tamu! Desainnya elegan dan mudah dibuat.", stars: 5 },
  { name: "Bagas & Sinta", text: "RSVP online sangat membantu kami menghitung tamu. Prosesnya lancar banget!", stars: 5 },
  { name: "Dimas & Fitri", text: "Bisa buat undangan cantik dalam 1 jam. Luar biasa mudah digunakan!", stars: 5 },
];

const faqs = [
  { q: "Apakah undangan bisa dilihat sebelum dipublish?", a: "Ya, Anda bisa preview undangan kapan saja sebelum dipublish ke publik. Hanya Anda yang bisa melihat undangan draft." },
  { q: "Berapa lama undangan aktif setelah dibuat?", a: "Undangan aktif selamanya dan bisa diakses kapan saja. Anda bisa unpublish kapanpun diperlukan." },
  { q: "Apakah tamu bisa RSVP tanpa mendaftar?", a: "Tentu! Tamu cukup mengisi form RSVP tanpa perlu membuat akun. Mudah dan praktis." },
  { q: "Bisakah mengubah tema setelah undangan dibuat?", a: "Ya, Anda bisa mengganti tema kapan saja. Data undangan akan tetap tersimpan." },
  { q: "Apakah ada batasan jumlah tamu yang bisa RSVP?", a: "Tidak ada batasan. Semua paket mendukung RSVP tanpa batas jumlah tamu." },
];

function ThemeCardSkeleton() {
  return <Skeleton className="h-80 rounded-xl" />;
}

function LandingThemeCard({ theme }: { theme: ThemeWithStats }) {
  const gs = (theme.globalSettings as any) || {};
  const bg = gs.backgroundColor || "#1a1008";
  const primary = gs.primaryColor || "#be9b7b";
  const textColor = gs.textColor || "#f5f0e8";
  const fontHeading = gs.fontHeading || "'Playfair Display', serif";
  const badge = gs.badge || "Free";
  const subtitle = gs.subtitle || "";

  return (
    <motion.div variants={fadeIn} className="group">
      <div className="rounded-xl overflow-hidden border border-border bg-card hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
        <div className="relative h-44 overflow-hidden" style={{ backgroundColor: bg }}>
          {theme.thumbnailUrl && (
            <img
              src={theme.thumbnailUrl}
              alt={theme.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          )}
          <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, transparent 30%, ${bg}cc)` }} />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center px-3">
              <p className="text-xs tracking-widest opacity-50 mb-1" style={{ color: textColor }}>Undangan Digital</p>
              <h3 className="text-xl font-bold" style={{ fontFamily: fontHeading, color: textColor }}>Ahmad & Sari</h3>
              <div className="flex items-center justify-center gap-2 mt-1">
                <div className="h-px w-6 opacity-30" style={{ background: primary }} />
                <Heart className="w-3 h-3" style={{ color: primary }} />
                <div className="h-px w-6 opacity-30" style={{ background: primary }} />
              </div>
            </div>
          </div>
          <div className="absolute top-2 left-2">
            <Badge
              className="text-xs"
              style={{
                backgroundColor: badge === "Premium" ? primary : "transparent",
                color: badge === "Premium" ? bg : primary,
                border: badge === "Free" ? `1px solid ${primary}` : "none",
              }}
            >
              {badge}
            </Badge>
          </div>
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <p className="font-bold text-sm text-foreground">{theme.name}</p>
              {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center gap-1.5 mb-3">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`w-3 h-3 ${i < Math.floor(theme.avgRating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`} />
              ))}
            </div>
            <span className="text-xs font-medium">{theme.avgRating > 0 ? theme.avgRating.toFixed(1) : "—"}</span>
            {theme.reviewCount > 0 && <span className="text-xs text-muted-foreground">({theme.reviewCount})</span>}
          </div>
          <div className="flex flex-col gap-2">
            <Link href={`/themes/${theme.slug}/preview`}>
              <Button className="w-full gap-1.5" size="sm" data-testid={`button-preview-theme-${theme.slug}`}>
                <Eye className="w-3.5 h-3.5" /> Preview Demo
              </Button>
            </Link>
            <div className="grid grid-cols-2 gap-1.5">
              <Link href={`/themes/${theme.slug}`}>
                <Button variant="outline" size="sm" className="w-full text-xs" data-testid={`button-review-theme-${theme.slug}`}>
                  Lihat Ulasan
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="outline" size="sm" className="w-full text-xs text-primary border-primary/30" data-testid={`button-use-theme-${theme.slug}`}>
                  Gunakan
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Landing() {
  const { data: themes, isLoading: themesLoading } = useQuery<ThemeWithStats[]>({
    queryKey: ["/api/public/themes"],
    queryFn: () => fetch("/api/public/themes").then(r => r.json()),
  });

  const { data: siteSettings } = useQuery<Record<string, string>>({
    queryKey: ["/api/settings"],
    queryFn: () => fetch("/api/settings").then(r => r.ok ? r.json() : {}),
  });

  const cmsSettings = siteSettings ?? undefined;
  const cmsHero = getCmsValue(cmsSettings, "cms_hero", null);
  const cmsFeatures = getCmsValue(cmsSettings, "cms_features", null);
  const cmsTestimonials = getCmsValue(cmsSettings, "cms_testimonials", null);
  const cmsFaq = getCmsValue(cmsSettings, "cms_faq", null);
  const cmsStats = getCmsValue(cmsSettings, "cms_stats", null);
  const cmsVisible = getCmsValue(cmsSettings, "cms_visible_sections", null);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-accent/30" />
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: `radial-gradient(circle at 2px 2px, hsl(var(--foreground)) 1px, transparent 0)`, backgroundSize: "40px 40px" }}
        />
        <div className="absolute top-20 right-0 w-1/2 h-full opacity-10">
          <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-primary blur-3xl" />
          <div className="absolute bottom-1/4 right-1/3 w-64 h-64 rounded-full bg-primary/50 blur-3xl" />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-20">
          <motion.div initial="hidden" animate="visible" variants={stagger} className="max-w-3xl">
            <motion.div variants={fadeIn}>
              <Badge variant="secondary" className="mb-6 gap-1">
                <Sparkles className="w-3 h-3" /> Platform undangan digital terbaik
              </Badge>
            </motion.div>
            <motion.h1 variants={fadeIn} className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6 leading-tight">
              {cmsHero?.title || <>Undangan Pernikahan{" "}<span className="text-primary">Digital</span>{" "}yang Elegan & Modern</>}
            </motion.h1>
            <motion.p variants={fadeIn} className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl">
              {cmsHero?.subtitle || "Buat undangan pernikahan digital yang memukau dalam hitungan menit. Desain premium, RSVP online, galeri foto, dan banyak lagi."}
            </motion.p>
            <motion.div variants={fadeIn} className="flex flex-wrap gap-3">
              <Link href="/register">
                <Button size="lg" data-testid="button-hero-cta" className="gap-2">
                  Buat Undangan Gratis <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/themes">
                <Button size="lg" variant="outline" className="gap-2">
                  <Play className="w-4 h-4" /> Lihat Tema
                </Button>
              </Link>
            </motion.div>
            <motion.div variants={fadeIn} className="mt-12 flex flex-wrap gap-8">
              {[["10.000+", "Pasangan"], ["4.9/5", "Rating"], ["100%", "Gratis Mulai"]].map(([val, label]) => (
                <div key={label}>
                  <p className="text-2xl font-bold text-foreground">{val}</p>
                  <p className="text-sm text-muted-foreground">{label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-card/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.div variants={fadeIn}><Badge variant="secondary" className="mb-4">Fitur Lengkap</Badge></motion.div>
            <motion.h2 variants={fadeIn} className="text-3xl sm:text-4xl font-bold text-foreground mb-4">Semua yang Kamu Butuhkan</motion.h2>
            <motion.p variants={fadeIn} className="text-lg text-muted-foreground max-w-2xl mx-auto">Dari RSVP hingga galeri foto — semua ada di satu platform yang mudah digunakan.</motion.p>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <motion.div key={f.title} variants={fadeIn}>
                <Card className="hover-elevate h-full">
                  <CardContent className="p-6">
                    <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                      <f.icon className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground mb-2">{f.title}</h3>
                    <p className="text-sm text-muted-foreground">{f.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section id="howit" className="py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.div variants={fadeIn}><Badge variant="secondary" className="mb-4">Cara Kerja</Badge></motion.div>
            <motion.h2 variants={fadeIn} className="text-3xl sm:text-4xl font-bold text-foreground mb-4">Mudah dalam 4 Langkah</motion.h2>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step) => (
              <motion.div key={step.num} variants={fadeIn} className="text-center">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <span className="text-lg font-bold text-primary">{step.num}</span>
                </div>
                <h3 className="font-semibold text-foreground mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Theme Showcase — now live from API */}
      <section id="themes" className="py-24 bg-card/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.div variants={fadeIn}><Badge variant="secondary" className="mb-4">Tema Premium</Badge></motion.div>
            <motion.h2 variants={fadeIn} className="text-3xl sm:text-4xl font-bold text-foreground mb-4">Desain yang Memukau</motion.h2>
            <motion.p variants={fadeIn} className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Coba preview langsung setiap tema sebelum memilih. Semua tema responsif dan bisa dikustomisasi penuh.
            </motion.p>
          </motion.div>

          {themesLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => <ThemeCardSkeleton key={i} />)}
            </div>
          ) : themes && themes.length > 0 ? (
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {themes.slice(0, 4).map(theme => <LandingThemeCard key={theme.id} theme={theme} />)}
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => <ThemeCardSkeleton key={i} />)}
            </div>
          )}

          <div className="text-center mt-10">
            <Link href="/themes">
              <Button variant="outline" className="gap-2">
                Lihat Semua Tema <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.div variants={fadeIn}><Badge variant="secondary" className="mb-4">Harga</Badge></motion.div>
            <motion.h2 variants={fadeIn} className="text-3xl sm:text-4xl font-bold text-foreground mb-4">Pilihan yang Sesuai Budget</motion.h2>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {pricing.map((plan) => (
              <motion.div key={plan.name} variants={fadeIn}>
                <Card className={`h-full ${plan.highlighted ? "border-primary shadow-lg" : ""}`}>
                  <CardContent className="p-6 flex flex-col h-full">
                    {plan.highlighted && <Badge className="w-fit mb-3">Paling Populer</Badge>}
                    <h3 className="font-bold text-lg text-foreground">{plan.name}</h3>
                    <p className="text-muted-foreground text-sm mb-4">{plan.desc}</p>
                    <div className="mb-6">
                      <span className="text-3xl font-bold text-foreground">{plan.price}</span>
                      <span className="text-muted-foreground text-sm">{plan.period}</span>
                    </div>
                    <ul className="space-y-2 mb-8 flex-1">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Link href="/register">
                      <Button variant={plan.variant} className="w-full" data-testid={`button-pricing-${plan.name.toLowerCase()}`}>{plan.cta}</Button>
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-card/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.div variants={fadeIn}><Badge variant="secondary" className="mb-4">Testimoni</Badge></motion.div>
            <motion.h2 variants={fadeIn} className="text-3xl sm:text-4xl font-bold text-foreground mb-4">Kata Mereka</motion.h2>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <motion.div key={t.name} variants={fadeIn}>
                <Card className="h-full">
                  <CardContent className="p-6">
                    <div className="flex gap-0.5 mb-4">
                      {Array.from({ length: t.stars }).map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
                    </div>
                    <p className="text-sm text-muted-foreground mb-4 italic">"{t.text}"</p>
                    <p className="font-semibold text-sm text-foreground">{t.name}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.div variants={fadeIn}><Badge variant="secondary" className="mb-4">FAQ</Badge></motion.div>
            <motion.h2 variants={fadeIn} className="text-3xl sm:text-4xl font-bold text-foreground mb-4">Pertanyaan Umum</motion.h2>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}>
            <Accordion type="single" collapsible className="space-y-2">
              {faqs.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="border border-border rounded-md px-4" data-testid={`faq-item-${i}`}>
                  <AccordionTrigger className="text-sm font-medium text-foreground hover:no-underline">{faq.q}</AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground">{faq.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-primary">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeIn} className="text-3xl sm:text-4xl font-bold text-primary-foreground mb-4">
              Siap Membuat Undangan Impianmu?
            </motion.h2>
            <motion.p variants={fadeIn} className="text-lg text-primary-foreground/80 mb-8">
              Bergabung dengan ribuan pasangan yang sudah menggunakan WedSaas
            </motion.p>
            <motion.div variants={fadeIn} className="flex flex-wrap justify-center gap-3">
              <Link href="/register">
                <Button size="lg" variant="secondary" data-testid="button-cta-bottom">
                  Mulai Sekarang — Gratis <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/themes">
                <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                  Lihat Koleksi Tema
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
                <Heart className="w-3.5 h-3.5 text-primary-foreground" />
              </div>
              <span className="font-semibold text-foreground">WedSaas</span>
            </div>
            <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
              <Link href="/themes" className="hover:text-foreground transition-colors">Tema</Link>
              <a href="#" className="hover:text-foreground transition-colors">Privasi</a>
              <a href="#" className="hover:text-foreground transition-colors">Syarat</a>
              <a href="#" className="hover:text-foreground transition-colors">Kontak</a>
            </div>
            <p className="text-xs text-muted-foreground">© 2025 WedSaas. Dibuat dengan cinta.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
