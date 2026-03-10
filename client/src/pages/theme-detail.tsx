import { Link, useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, Heart, Eye, ArrowLeft, CheckCircle, Calendar, Users, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import type { ThemeWithStats, ThemeReview } from "@shared/schema";

const fadeIn = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
const stagger = { visible: { transition: { staggerChildren: 0.1 } } };

function StarRating({ rating, size = "sm" }: { rating: number; size?: "sm" | "lg" }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  const sz = size === "lg" ? "w-5 h-5" : "w-3.5 h-3.5";
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`${sz} ${i < full ? "fill-amber-400 text-amber-400" : i === full && half ? "fill-amber-400/50 text-amber-400" : "text-muted-foreground"}`} />
      ))}
    </div>
  );
}

function ReviewCard({ review }: { review: ThemeReview }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <p className="font-semibold text-sm text-foreground">{review.reviewerName}</p>
            {review.weddingDateLabel && (
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                <Calendar className="w-3 h-3" /> {review.weddingDateLabel}
              </p>
            )}
          </div>
          <StarRating rating={review.rating} />
        </div>
        <p className="text-sm text-muted-foreground italic">"{review.comment}"</p>
      </CardContent>
    </Card>
  );
}

export default function ThemeDetail() {
  const [, params] = useRoute("/themes/:slug");
  const slug = params?.slug;

  const { data: theme, isLoading, isError } = useQuery<ThemeWithStats>({
    queryKey: ["/api/public/themes", slug],
    queryFn: () => fetch(`/api/public/themes/${slug}`).then(r => { if (!r.ok) throw new Error(); return r.json(); }),
    enabled: !!slug,
  });

  const { data: allThemes } = useQuery<ThemeWithStats[]>({
    queryKey: ["/api/public/themes"],
    queryFn: () => fetch("/api/public/themes").then(r => r.json()),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
          <Skeleton className="h-8 w-48 mb-8" />
          <Skeleton className="h-72 rounded-xl mb-8" />
          <Skeleton className="h-40 rounded-xl" />
        </div>
      </div>
    );
  }

  if (isError || !theme) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center px-4">
          <Heart className="w-10 h-10 text-muted-foreground mx-auto mb-4 opacity-20" />
          <h1 className="text-xl font-bold text-foreground mb-2">Tema Tidak Ditemukan</h1>
          <p className="text-muted-foreground mb-6">Tema yang kamu cari tidak tersedia</p>
          <Link href="/themes"><Button>Lihat Semua Tema</Button></Link>
        </div>
      </div>
    );
  }

  const gs = (theme.globalSettings as any) || {};
  const badge = gs.badge || "Free";
  const subtitle = gs.subtitle || "";
  const suitedFor: string[] = gs.suitedFor || [];
  const features: string[] = gs.features || [];
  const bg = gs.backgroundColor || "#1a1008";
  const primary = gs.primaryColor || "#be9b7b";
  const textColor = gs.textColor || "#f5f0e8";
  const fontHeading = gs.fontHeading || "'Playfair Display', serif";
  const coverImage = gs.coverImage || theme.thumbnailUrl;
  const otherThemes = allThemes?.filter(t => t.slug !== slug).slice(0, 3) || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/40 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-4">
          <Link href="/themes">
            <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-4 h-4" /> Semua Tema
            </button>
          </Link>
          <div className="h-4 w-px bg-border" />
          <span className="font-semibold text-foreground text-sm truncate">{theme.name}</span>
          <div className="ml-auto flex gap-2">
            <Link href={`/themes/${slug}/preview`}>
              <Button size="sm" className="gap-1.5" data-testid="button-preview-hero">
                <Eye className="w-3.5 h-3.5" /> Preview Demo
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm" variant="outline" data-testid="button-use-hero">Gunakan Tema</Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <motion.div initial="hidden" animate="visible" variants={stagger}>

          {/* Hero Preview */}
          <motion.div variants={fadeIn} className="rounded-2xl overflow-hidden mb-10 shadow-2xl" style={{ height: "380px", position: "relative", backgroundColor: bg }}>
            {coverImage && (
              <img src={coverImage} alt={theme.name} className="absolute inset-0 w-full h-full object-cover" />
            )}
            <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${bg}40, ${bg}e0)` }} />
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
              <Badge className="mb-4" style={{ backgroundColor: primary, color: bg, border: "none" }}>
                {badge}
              </Badge>
              <h1 className="text-5xl font-bold mb-2" style={{ fontFamily: fontHeading, color: textColor }}>
                Ahmad & Sari
              </h1>
              <div className="flex items-center gap-3 mb-2">
                <div className="h-px w-12 opacity-50" style={{ background: primary }} />
                <Heart className="w-4 h-4" style={{ color: primary }} />
                <div className="h-px w-12 opacity-50" style={{ background: primary }} />
              </div>
              <p className="opacity-60 text-sm" style={{ color: textColor }}>12 Desember 2027 · Ballroom Grand Mahkota</p>
            </div>
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
              <Link href={`/themes/${slug}/preview`}>
                <Button
                  size="lg"
                  className="shadow-xl gap-2 px-8"
                  style={{ backgroundColor: primary, borderColor: primary, color: bg }}
                  data-testid="button-preview-cover"
                >
                  <Eye className="w-4 h-4" /> Preview Demo Live
                </Button>
              </Link>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Details */}
            <div className="lg:col-span-2 space-y-8">
              {/* Info */}
              <motion.div variants={fadeIn}>
                <div className="flex items-start gap-3 mb-4 flex-wrap">
                  <h1 className="text-2xl font-bold text-foreground">{theme.name}</h1>
                  <Badge variant={badge === "Premium" ? "default" : "secondary"}>{badge}</Badge>
                </div>
                {subtitle && <p className="text-muted-foreground mb-3">{subtitle}</p>}
                <div className="flex items-center gap-3 mb-4">
                  <StarRating rating={theme.avgRating} size="lg" />
                  <span className="font-bold text-lg text-foreground">{theme.avgRating > 0 ? theme.avgRating.toFixed(1) : "—"}</span>
                  <span className="text-muted-foreground text-sm">{theme.reviewCount} ulasan</span>
                </div>
                <p className="text-muted-foreground leading-relaxed">{theme.description}</p>
              </motion.div>

              {/* Suited For */}
              {suitedFor.length > 0 && (
                <motion.div variants={fadeIn}>
                  <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" /> Cocok Untuk
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {suitedFor.map((s, i) => (
                      <Badge key={i} variant="outline" className="text-xs">{s}</Badge>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Features */}
              {features.length > 0 && (
                <motion.div variants={fadeIn}>
                  <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" /> Fitur Tema
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {features.map((f, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" /> {f}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Reviews */}
              <motion.div variants={fadeIn}>
                <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" /> Ulasan Pengguna
                  <span className="text-muted-foreground font-normal text-sm">({theme.reviewCount})</span>
                </h3>
                {theme.reviews && theme.reviews.length > 0 ? (
                  <div className="space-y-3">
                    {theme.reviews.map(review => <ReviewCard key={review.id} review={review} />)}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm text-center py-8">Belum ada ulasan untuk tema ini</p>
                )}
              </motion.div>
            </div>

            {/* Right: Sticky CTA */}
            <div className="lg:col-span-1">
              <motion.div variants={fadeIn} className="sticky top-20 space-y-4">
                <Card>
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant={badge === "Premium" ? "default" : "secondary"}>{badge}</Badge>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{theme.avgRating > 0 ? theme.avgRating.toFixed(1) : "—"}</span>
                      </div>
                    </div>
                    <Link href={`/themes/${slug}/preview`} className="block">
                      <Button className="w-full gap-2" size="lg" data-testid="button-preview-sidebar">
                        <Eye className="w-4 h-4" /> Preview Demo
                      </Button>
                    </Link>
                    <Link href="/register" className="block">
                      <Button variant="outline" className="w-full" data-testid="button-use-sidebar">
                        Gunakan Tema Ini
                      </Button>
                    </Link>
                    <p className="text-xs text-muted-foreground text-center">
                      Daftar gratis · Tidak perlu kartu kredit
                    </p>
                  </CardContent>
                </Card>

                {/* Rating breakdown */}
                <Card>
                  <CardContent className="p-4">
                    <p className="font-semibold text-sm text-foreground mb-3">Ringkasan Ulasan</p>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-4xl font-bold text-foreground">{theme.avgRating > 0 ? theme.avgRating.toFixed(1) : "—"}</span>
                      <div>
                        <StarRating rating={theme.avgRating} size="lg" />
                        <p className="text-xs text-muted-foreground mt-1">{theme.reviewCount} ulasan</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>

          {/* Other Themes */}
          {otherThemes.length > 0 && (
            <motion.div variants={fadeIn} className="mt-16">
              <h3 className="font-bold text-xl text-foreground mb-6">Tema Lainnya</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {otherThemes.map(t => {
                  const tGs = (t.globalSettings as any) || {};
                  return (
                    <Link key={t.id} href={`/themes/${t.slug}`}>
                      <Card className="hover-elevate overflow-hidden cursor-pointer">
                        <div className="h-32 relative" style={{ backgroundColor: tGs.backgroundColor || "#1a1008" }}>
                          {t.thumbnailUrl && (
                            <img src={t.thumbnailUrl} alt={t.name} className="w-full h-full object-cover" />
                          )}
                          <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, transparent 40%, ${tGs.backgroundColor || "#1a1008"}cc)` }} />
                        </div>
                        <CardContent className="p-3">
                          <p className="font-semibold text-sm text-foreground">{t.name}</p>
                          <p className="text-xs text-muted-foreground">{tGs.subtitle || ""}</p>
                          <div className="flex items-center gap-1.5 mt-1.5">
                            <StarRating rating={t.avgRating} />
                            <span className="text-xs text-muted-foreground">{t.avgRating > 0 ? t.avgRating.toFixed(1) : ""}</span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
