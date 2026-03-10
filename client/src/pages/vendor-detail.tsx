import { useQuery } from "@tanstack/react-query";
import { Link, useRoute } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Heart, MapPin, Star, Phone, Globe, Instagram, ArrowLeft, CheckCircle2 } from "lucide-react";

type Vendor = {
  id: string; name: string; slug: string; location?: string; bio?: string;
  coverImage?: string; portfolioUrls: string[]; priceMin: number; priceMax: number;
  priceUnit?: string; phone?: string; instagram?: string; website?: string;
  isVerified: boolean; avgRating: number; reviewCount: number;
};

function formatRp(n: number) {
  if (n >= 1000000) return `Rp ${(n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1)} juta`;
  if (n >= 1000) return `Rp ${(n / 1000).toFixed(0)} ribu`;
  return `Rp ${n}`;
}

export default function VendorDetail() {
  const [, params] = useRoute("/vendors/:slug");
  const slug = params?.slug;

  const { data: vendor, isLoading } = useQuery<Vendor>({
    queryKey: ["/api/public/vendors", slug],
    queryFn: async () => {
      const res = await fetch(`/api/public/vendors/${slug}`);
      if (!res.ok) throw new Error("Not found");
      return res.json();
    },
    enabled: !!slug,
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-primary" />
              <span className="font-bold text-lg">WedSaaS</span>
            </div>
          </Link>
          <Link href="/vendors">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />Semua Vendor
            </Button>
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-64 rounded-xl" />
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : !vendor ? (
          <div className="text-center py-20">
            <p className="text-xl font-medium mb-2">Vendor tidak ditemukan</p>
            <Link href="/vendors"><Button variant="outline">Kembali ke Vendor</Button></Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="relative h-64 md:h-80 rounded-xl overflow-hidden bg-muted mb-6">
                {vendor.coverImage ? (
                  <img src={vendor.coverImage} alt={vendor.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-6xl">🏪</div>
                )}
                {vendor.isVerified && (
                  <div className="absolute bottom-3 left-3">
                    <Badge className="bg-white text-primary border border-primary text-xs gap-1">
                      <CheckCircle2 className="w-3 h-3" />Terverifikasi
                    </Badge>
                  </div>
                )}
              </div>

              <div className="mb-6">
                <div className="flex items-start justify-between mb-2">
                  <h1 className="text-2xl font-bold" data-testid="text-vendor-name">{vendor.name}</h1>
                  {vendor.avgRating > 0 && (
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="font-semibold">{vendor.avgRating}.0</span>
                      <span className="text-muted-foreground text-sm">({vendor.reviewCount} ulasan)</span>
                    </div>
                  )}
                </div>
                {vendor.location && (
                  <div className="flex items-center gap-1 text-muted-foreground mb-3">
                    <MapPin className="w-4 h-4" /><span>{vendor.location}</span>
                  </div>
                )}
                {vendor.bio && <p className="text-muted-foreground leading-relaxed">{vendor.bio}</p>}
              </div>

              {(vendor.portfolioUrls as string[]).length > 0 && (
                <div className="mb-6">
                  <h2 className="font-semibold text-lg mb-3">Portfolio</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {(vendor.portfolioUrls as string[]).map((url, i) => (
                      <div key={i} className="aspect-square rounded-lg overflow-hidden bg-muted">
                        <img src={url} alt={`Portfolio ${i + 1}`} className="w-full h-full object-cover hover:scale-105 transition-transform" data-testid={`img-portfolio-${i}`} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <Card>
                <CardContent className="pt-4">
                  <h3 className="font-semibold mb-3">Harga</h3>
                  <div className="text-2xl font-bold text-primary mb-1">
                    {formatRp(vendor.priceMin)}
                    {vendor.priceMax > vendor.priceMin && <span className="text-muted-foreground text-lg"> – {formatRp(vendor.priceMax)}</span>}
                  </div>
                  {vendor.priceUnit && <p className="text-sm text-muted-foreground">per {vendor.priceUnit}</p>}
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-4 space-y-3">
                  <h3 className="font-semibold">Kontak</h3>
                  {vendor.phone && (
                    <a
                      href={`https://wa.me/${vendor.phone.replace(/^0/, "62").replace(/\D/g, "")}`}
                      target="_blank" rel="noopener noreferrer"
                      data-testid="button-whatsapp"
                    >
                      <Button className="w-full bg-green-600 hover:bg-green-700">
                        <Phone className="w-4 h-4 mr-2" />WhatsApp
                      </Button>
                    </a>
                  )}
                  {vendor.instagram && (
                    <a href={`https://instagram.com/${vendor.instagram.replace("@", "")}`} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" className="w-full">
                        <Instagram className="w-4 h-4 mr-2" />{vendor.instagram}
                      </Button>
                    </a>
                  )}
                  {vendor.website && (
                    <a href={vendor.website.startsWith("http") ? vendor.website : `https://${vendor.website}`} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" className="w-full">
                        <Globe className="w-4 h-4 mr-2" />Website
                      </Button>
                    </a>
                  )}
                  {!vendor.phone && !vendor.instagram && !vendor.website && (
                    <p className="text-sm text-muted-foreground">Kontak tidak tersedia</p>
                  )}
                </CardContent>
              </Card>

              <Link href="/vendors">
                <Button variant="ghost" className="w-full">
                  <ArrowLeft className="w-4 h-4 mr-2" />Kembali ke Daftar Vendor
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
