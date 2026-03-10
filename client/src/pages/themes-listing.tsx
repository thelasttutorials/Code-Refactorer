import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, Heart, Eye, ArrowLeft, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import type { ThemeWithStats } from "@shared/schema";

const fadeIn = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
const stagger = { visible: { transition: { staggerChildren: 0.08 } } };

function StarRating({ rating, count }: { rating: number; count: number }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`w-3.5 h-3.5 ${i < full ? "fill-amber-400 text-amber-400" : i === full && half ? "fill-amber-400/50 text-amber-400" : "text-muted-foreground"}`}
          />
        ))}
      </div>
      <span className="text-sm font-medium">{rating > 0 ? rating.toFixed(1) : "—"}</span>
      {count > 0 && <span className="text-xs text-muted-foreground">({count} ulasan)</span>}
    </div>
  );
}

function ThemeCard({ theme }: { theme: ThemeWithStats }) {
  const gs = (theme.globalSettings as any) || {};
  const badge = gs.badge || "Free";
  const subtitle = gs.subtitle || "";
  const bg = gs.backgroundColor || "#1a1008";
  const primary = gs.primaryColor || "#be9b7b";
  const textColor = gs.textColor || "#f5f0e8";
  const fontHeading = gs.fontHeading || "'Playfair Display', serif";

  return (
    <motion.div variants={fadeIn} className="group">
      <div className="rounded-xl overflow-hidden border border-border bg-card hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
        {/* Preview thumbnail */}
        <div
          className="relative h-52 overflow-hidden"
          style={{ backgroundColor: bg }}
        >
          {theme.thumbnailUrl ? (
            <img
              src={theme.thumbnailUrl}
              alt={theme.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          ) : null}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4"
            style={{ background: `linear-gradient(to bottom, transparent 30%, ${bg}dd)` }}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center px-4">
                <div className="text-xs uppercase tracking-widest mb-2 opacity-60" style={{ color: textColor }}>
                  Undangan Pernikahan
                </div>
                <h3 className="text-2xl font-bold mb-1" style={{ fontFamily: fontHeading, color: textColor }}>
                  Ahmad & Sari
                </h3>
                <div className="flex items-center justify-center gap-2 mb-1">
                  <div className="h-px w-8 opacity-40" style={{ background: primary }} />
                  <Heart className="w-3 h-3 opacity-60" style={{ color: primary }} />
                  <div className="h-px w-8 opacity-40" style={{ background: primary }} />
                </div>
                <p className="text-xs opacity-50" style={{ color: textColor }}>12 Desember 2027</p>
              </div>
            </div>
          </div>
          <div className="absolute top-3 left-3">
            <Badge
              className="text-xs font-semibold shadow-sm"
              style={{
                backgroundColor: badge === "Premium" ? primary : "transparent",
                color: badge === "Premium" ? bg : primary,
                borderColor: primary,
                border: badge === "Free" ? `1px solid ${primary}` : "none",
              }}
            >
              {badge}
            </Badge>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="mb-2">
            <h3 className="font-bold text-foreground text-base">{theme.name}</h3>
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          </div>

          <div className="mb-4">
            <StarRating rating={theme.avgRating} count={theme.reviewCount} />
          </div>

          <div className="flex flex-col gap-2">
            <Link href={`/themes/${theme.slug}/preview`}>
              <Button className="w-full gap-2" size="sm" data-testid={`button-preview-${theme.slug}`}>
                <Eye className="w-4 h-4" /> Preview Demo
              </Button>
            </Link>
            <div className="grid grid-cols-2 gap-2">
              <Link href={`/themes/${theme.slug}`}>
                <Button variant="outline" size="sm" className="w-full text-xs" data-testid={`button-review-${theme.slug}`}>
                  Lihat Ulasan
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="outline" size="sm" className="w-full text-xs text-primary border-primary/40 hover:bg-primary/5" data-testid={`button-use-${theme.slug}`}>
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

export default function ThemesListing() {
  const { data: themes, isLoading } = useQuery<ThemeWithStats[]>({
    queryKey: ["/api/public/themes"],
    queryFn: () => fetch("/api/public/themes").then(r => r.json()),
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/40 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-4">
          <Link href="/">
            <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-4 h-4" /> Beranda
            </button>
          </Link>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-primary" />
            <span className="font-semibold text-foreground text-sm">Koleksi Tema</span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="text-center mb-14"
        >
          <motion.div variants={fadeIn}>
            <Badge variant="secondary" className="mb-4 gap-1">
              <Sparkles className="w-3 h-3" /> Tema Premium
            </Badge>
          </motion.div>
          <motion.h1 variants={fadeIn} className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Pilih Tema Undanganmu
          </motion.h1>
          <motion.p variants={fadeIn} className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Setiap tema dirancang dengan detail untuk menciptakan undangan pernikahan yang memukau. Coba preview langsung sebelum memilih.
          </motion.p>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-80 rounded-xl" />)}
          </div>
        ) : themes && themes.length > 0 ? (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {themes.map(theme => <ThemeCard key={theme.id} theme={theme} />)}
          </motion.div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            <Heart className="w-10 h-10 mx-auto mb-4 opacity-20" />
            <p>Belum ada tema yang tersedia</p>
          </div>
        )}

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20 text-center bg-primary/5 border border-primary/10 rounded-2xl p-10"
        >
          <h2 className="text-2xl font-bold text-foreground mb-3">Siap Membuat Undanganmu?</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Daftar gratis dan mulai membuat undangan pernikahan digital yang indah dalam hitungan menit.
          </p>
          <Link href="/register">
            <Button size="lg" className="gap-2">
              Mulai Gratis Sekarang <Heart className="w-4 h-4" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
