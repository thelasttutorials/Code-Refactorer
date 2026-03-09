import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Heart, Search, ExternalLink, Eye } from "lucide-react";
import type { Invitation } from "@shared/schema";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";

export default function AdminInvitations() {
  const [search, setSearch] = useState("");

  const { data: invitations = [], isLoading } = useQuery<Invitation[]>({
    queryKey: ["/api/admin/invitations"],
  });

  const filtered = invitations.filter(inv =>
    inv.brideName.toLowerCase().includes(search.toLowerCase()) ||
    inv.groomName.toLowerCase().includes(search.toLowerCase()) ||
    inv.slug.toLowerCase().includes(search.toLowerCase())
  );

  const published = invitations.filter(i => i.status === "published").length;

  return (
    <DashboardLayout isAdmin>
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Semua Undangan</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {invitations.length} total · {published} aktif
            </p>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              className="pl-9 w-56"
              placeholder="Cari undangan..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              data-testid="input-search-invitations"
            />
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-16" />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-12 text-center">
                <Heart className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">Tidak ada undangan ditemukan</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filtered.map(inv => (
                  <div key={inv.id} className="flex items-center gap-4 p-4" data-testid={`inv-row-${inv.id}`}>
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Heart className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-foreground">
                        {inv.brideName} & {inv.groomName}
                      </p>
                      <p className="text-xs text-muted-foreground">/{inv.slug}</p>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground flex-shrink-0">
                      <Eye className="w-3 h-3" />
                      <span>{inv.openedCount || 0}</span>
                    </div>
                    <div className="hidden sm:block text-xs text-muted-foreground flex-shrink-0">
                      {format(new Date(inv.createdAt), "d MMM yyyy", { locale: idLocale })}
                    </div>
                    <Badge variant={inv.status === "published" ? "default" : "secondary"} className="flex-shrink-0">
                      {inv.status === "published" ? "Aktif" : "Draft"}
                    </Badge>
                    {inv.status === "published" && (
                      <a href={`/invite/${inv.slug}`} target="_blank" rel="noreferrer">
                        <Button size="icon" variant="ghost" data-testid={`button-view-inv-${inv.id}`}>
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
