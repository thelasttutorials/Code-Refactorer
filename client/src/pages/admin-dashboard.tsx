import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Heart, Palette, Eye, ArrowRight, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Invitation } from "@shared/schema";

type Stats = {
  totalUsers: number;
  totalInvitations: number;
  publishedInvitations: number;
  totalThemes: number;
  totalOpened: number;
};

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery<Stats>({
    queryKey: ["/api/admin/stats"],
  });

  const { data: invitations } = useQuery<Invitation[]>({
    queryKey: ["/api/admin/invitations"],
  });

  const recentInvitations = invitations?.slice(0, 5) || [];

  const statCards = [
    { label: "Total Pengguna", value: stats?.totalUsers, icon: Users, href: "/admin/users", color: "text-blue-500 bg-blue-500/10" },
    { label: "Total Undangan", value: stats?.totalInvitations, icon: Heart, href: "/admin/invitations", color: "text-rose-500 bg-rose-500/10" },
    { label: "Undangan Aktif", value: stats?.publishedInvitations, icon: TrendingUp, href: "/admin/invitations", color: "text-green-500 bg-green-500/10" },
    { label: "Total Tema", value: stats?.totalThemes, icon: Palette, href: "/admin/themes", color: "text-purple-500 bg-purple-500/10" },
    { label: "Total Dibuka", value: stats?.totalOpened, icon: Eye, href: "/admin/invitations", color: "text-amber-500 bg-amber-500/10" },
  ];

  return (
    <DashboardLayout isAdmin>
      <div className="p-6 max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
          <p className="text-muted-foreground text-sm mt-1">Overview platform WedSaas</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          {statCards.map(stat => (
            <Link key={stat.label} href={stat.href}>
              <Card className="hover-elevate cursor-pointer" data-testid={`stat-card-${stat.label.toLowerCase().replace(/ /g, "-")}`}>
                <CardContent className="p-4">
                  <div className={`w-8 h-8 rounded-md flex items-center justify-center mb-3 ${stat.color}`}>
                    <stat.icon className="w-4 h-4" />
                  </div>
                  {isLoading ? (
                    <Skeleton className="h-7 w-10 mb-1" />
                  ) : (
                    <p className="text-2xl font-bold text-foreground" data-testid={`stat-value-${stat.label}`}>{stat.value ?? 0}</p>
                  )}
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Link href="/admin/themes/new">
            <Card className="hover-elevate cursor-pointer border-dashed">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center">
                  <Palette className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm text-foreground">Buat Tema Baru</p>
                  <p className="text-xs text-muted-foreground">Theme builder</p>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground ml-auto" />
              </CardContent>
            </Card>
          </Link>
          <Link href="/admin/users">
            <Card className="hover-elevate cursor-pointer border-dashed">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm text-foreground">Kelola Pengguna</p>
                  <p className="text-xs text-muted-foreground">User management</p>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground ml-auto" />
              </CardContent>
            </Card>
          </Link>
          <Link href="/admin/settings">
            <Card className="hover-elevate cursor-pointer border-dashed">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm text-foreground">Pengaturan Site</p>
                  <p className="text-xs text-muted-foreground">SEO & konten</p>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground ml-auto" />
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Recent Invitations */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base">Undangan Terbaru</CardTitle>
              <Link href="/admin/invitations">
                <Button variant="ghost" size="sm" className="gap-1">Lihat Semua <ArrowRight className="w-3 h-3" /></Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentInvitations.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">Belum ada undangan</p>
            ) : (
              <div className="space-y-2">
                {recentInvitations.map(inv => (
                  <div key={inv.id} className="flex items-center justify-between py-2 px-3 rounded-md hover:bg-muted/50 transition-colors" data-testid={`admin-inv-row-${inv.id}`}>
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Heart className="w-3.5 h-3.5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate text-foreground">{inv.brideName} & {inv.groomName}</p>
                        <p className="text-xs text-muted-foreground">/{inv.slug}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-xs text-muted-foreground">{inv.openedCount || 0} dibuka</span>
                      <Badge variant={inv.status === "published" ? "default" : "secondary"} className="text-xs">
                        {inv.status === "published" ? "Aktif" : "Draft"}
                      </Badge>
                    </div>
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
