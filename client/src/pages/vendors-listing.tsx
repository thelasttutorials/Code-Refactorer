import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star, Search, Heart, ChevronRight } from "lucide-react";

type VendorCategory = { id: string; name: string; slug: string; icon: string; };
type Vendor = { id: string; name: string; slug: string; location?: string; bio?: string; coverImage?: string; priceMin: number; priceMax: number; priceUnit?: string; isVerified: boolean; avgRating: number; reviewCount: number; category?: VendorCategory; };

function formatRp(n: number) {
  if (n >= 1000000) return `Rp ${(n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1)}jt`;
  if (n >= 1000) return `Rp ${(n / 1000).toFixed(0)}rb`;
  return `Rp ${n}`;
}

export default function VendorsListing() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const { data: categories = [] } = useQuery<VendorCategory[]>({ queryKey: ["/api/public/vendor-categories"] });
  const { data: vendors = [], isLoading } = useQuery<Vendor[]>({
    queryKey: ["/api/public/vendors", activeCategory, search],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (activeCategory !== "all") params.set("category", activeCategory);
      if (search) params.set("search", search);
      const res = await fetch(`/api/public/vendors?${params}`);
      return res.json();
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-primary" />
              <span className="font-bold text-lg">WedSaaS</span>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <Link href="/themes" className="text-muted-foreground hover:text-foreground">Template</Link>
            <Link href="/vendors" className="font-medium text-foreground">Vendor</Link>
            <Link href="/login"><Button size="sm">Masuk</Button></Link>
          </nav>
        </div>
      </header>

      <div className="bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950/20 dark:to-pink-950/20 py-12">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Vendor Pernikahan Terpercaya</h1>
          <p className="text-muted-foreground text-lg mb-6">Temukan fotografer, MUA, dekorasi, catering & vendor pernikahan terbaik</p>
          <div className="relative max-w-lg mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-testid="input-vendor-search"
              className="pl-10 h-11"
              placeholder="Cari nama vendor atau lokasi..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-wrap gap-2 mb-8">
          <Button
            variant={activeCategory === "all" ? "default" : "outline"}
            size="sm"
            data-testid="button-category-all"
            onClick={() => setActiveCategory("all")}
          >
            Semua
          </Button>
          {categories.map(cat => (
            <Button
              key={cat.id}
              variant={activeCategory === cat.slug ? "default" : "outline"}
              size="sm"
              data-testid={`button-category-${cat.slug}`}
              onClick={() => setActiveCategory(cat.slug)}
            >
              {cat.icon} {cat.name}
            </Button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="h-44 bg-muted rounded-t-lg" />
                <CardContent className="p-4 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : vendors.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Search className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">Vendor tidak ditemukan</p>
            <p className="text-sm">Coba kata kunci atau kategori lain</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {vendors.map(vendor => (
              <Card key={vendor.id} className="overflow-hidden group hover:shadow-md transition-shadow" data-testid={`card-vendor-${vendor.id}`}>
                <div className="relative h-44 bg-muted overflow-hidden">
                  {vendor.coverImage ? (
                    <img src={vendor.coverImage} alt={vendor.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl">
                      {vendor.category?.icon || "🏪"}
                    </div>
                  )}
                  {vendor.isVerified && (
                    <Badge className="absolute top-2 right-2 bg-primary text-primary-foreground text-xs">✓ Terverifikasi</Badge>
                  )}
                </div>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-semibold text-base leading-tight">{vendor.name}</h3>
                    {vendor.avgRating > 0 && (
                      <div className="flex items-center gap-1 text-xs text-amber-500 flex-shrink-0 ml-2">
                        <Star className="w-3 h-3 fill-current" />
                        <span>{vendor.avgRating}.0</span>
                        <span className="text-muted-foreground">({vendor.reviewCount})</span>
                      </div>
                    )}
                  </div>
                  {vendor.category && <Badge variant="outline" className="text-xs mb-2">{vendor.category.icon} {vendor.category.name}</Badge>}
                  {vendor.location && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                      <MapPin className="w-3 h-3" />
                      <span>{vendor.location}</span>
                    </div>
                  )}
                  {vendor.bio && <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{vendor.bio}</p>}
                  <div className="flex items-center justify-between">
                    <div className="text-sm">
                      <span className="font-semibold text-primary">{formatRp(vendor.priceMin)}</span>
                      {vendor.priceMax > vendor.priceMin && <span className="text-muted-foreground"> – {formatRp(vendor.priceMax)}</span>}
                      {vendor.priceUnit && <span className="text-xs text-muted-foreground ml-1">/{vendor.priceUnit}</span>}
                    </div>
                    <Link href={`/vendors/${vendor.slug}`}>
                      <Button size="sm" variant="outline" data-testid={`button-vendor-detail-${vendor.id}`} className="text-xs h-7">
                        Lihat Profil <ChevronRight className="w-3 h-3 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <footer className="border-t mt-12 py-6 text-center text-sm text-muted-foreground">
        <p>© 2026 WedSaaS — Undangan Pernikahan Digital Indonesia</p>
      </footer>
    </div>
  );
}
