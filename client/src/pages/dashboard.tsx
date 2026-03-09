import { Link, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Heart, Plus, Eye, Edit2, Trash2, MoreHorizontal, Globe, Lock, Copy, ExternalLink } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Invitation } from "@shared/schema";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";

function InvitationCard({ inv }: { inv: Invitation }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const toggleStatus = useMutation({
    mutationFn: () => apiRequest("PUT", `/api/invitations/${inv.id}`, {
      status: inv.status === "published" ? "draft" : "published",
    }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/invitations"] });
      toast({ title: inv.status === "published" ? "Undangan disembunyikan" : "Undangan dipublish!" });
    },
  });

  const deleteInv = useMutation({
    mutationFn: () => apiRequest("DELETE", `/api/invitations/${inv.id}`).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/invitations"] });
      toast({ title: "Undangan dihapus" });
    },
  });

  function copyLink() {
    navigator.clipboard.writeText(`${window.location.origin}/invite/${inv.slug}`);
    toast({ title: "Link disalin!" });
  }

  return (
    <Card className="hover-elevate" data-testid={`card-invitation-${inv.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h3 className="font-semibold text-foreground truncate" data-testid={`text-invitation-title-${inv.id}`}>
                {inv.brideName} & {inv.groomName}
              </h3>
              <Badge variant={inv.status === "published" ? "default" : "secondary"} data-testid={`status-invitation-${inv.id}`}>
                {inv.status === "published" ? "Aktif" : "Draft"}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">/{inv.slug}</p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="ghost" data-testid={`button-invitation-menu-${inv.id}`}>
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => navigate(`/dashboard/invitations/${inv.id}/edit`)} data-testid={`menu-edit-${inv.id}`}>
                <Edit2 className="w-4 h-4 mr-2" /> Edit
              </DropdownMenuItem>
              {inv.status === "published" && (
                <>
                  <DropdownMenuItem onClick={copyLink}>
                    <Copy className="w-4 h-4 mr-2" /> Salin Link
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => window.open(`/invite/${inv.slug}`, "_blank")}>
                    <ExternalLink className="w-4 h-4 mr-2" /> Buka
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuItem onClick={() => toggleStatus.mutate()} disabled={toggleStatus.isPending}>
                {inv.status === "published" ? <><Lock className="w-4 h-4 mr-2" /> Sembunyikan</> : <><Globe className="w-4 h-4 mr-2" /> Publish</>}
              </DropdownMenuItem>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <DropdownMenuItem onSelect={e => e.preventDefault()} className="text-destructive">
                    <Trash2 className="w-4 h-4 mr-2" /> Hapus
                  </DropdownMenuItem>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Hapus Undangan?</AlertDialogTitle>
                    <AlertDialogDescription>Tindakan ini tidak dapat dibatalkan. Semua data RSVP dan pesan akan terhapus.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Batal</AlertDialogCancel>
                    <AlertDialogAction onClick={() => deleteInv.mutate()} className="bg-destructive text-destructive-foreground" data-testid={`button-confirm-delete-${inv.id}`}>Hapus</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="text-xs text-muted-foreground space-y-1 mb-4">
          {inv.receptionDate && (
            <p className="flex items-center gap-1">
              Resepsi: {inv.receptionDate}
            </p>
          )}
          {inv.receptionVenue && <p className="truncate">{inv.receptionVenue}</p>}
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground border-t border-border pt-3">
          <span className="flex items-center gap-1">
            <Eye className="w-3 h-3" /> {inv.openedCount || 0} dibuka
          </span>
          <span className="ml-auto">
            {format(new Date(inv.createdAt), "d MMM yyyy", { locale: idLocale })}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data: invitations, isLoading } = useQuery<Invitation[]>({
    queryKey: ["/api/invitations"],
  });

  const published = invitations?.filter(i => i.status === "published").length || 0;
  const draft = invitations?.filter(i => i.status === "draft").length || 0;
  const totalOpened = invitations?.reduce((s, i) => s + (i.openedCount || 0), 0) || 0;

  return (
    <DashboardLayout>
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Halo, {user?.fullName || user?.username}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">Kelola undangan pernikahan digital Anda</p>
          </div>
          <Link href="/dashboard/invitations/new">
            <Button data-testid="button-new-invitation" className="gap-2">
              <Plus className="w-4 h-4" /> Buat Undangan
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          {[
            { label: "Total Undangan", value: invitations?.length || 0, icon: Heart },
            { label: "Aktif", value: published, icon: Globe },
            { label: "Total Dibuka", value: totalOpened, icon: Eye },
          ].map(stat => (
            <Card key={stat.label}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center">
                    <stat.icon className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-foreground" data-testid={`stat-${stat.label.toLowerCase().replace(/ /g, "-")}`}>{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Invitations */}
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="font-semibold text-foreground">Undangan Saya</h2>
          {invitations && invitations.length > 0 && (
            <span className="text-sm text-muted-foreground">{invitations.length} undangan</span>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-40" />)}
          </div>
        ) : invitations && invitations.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {invitations.map(inv => <InvitationCard key={inv.id} inv={inv} />)}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Heart className="w-6 h-6 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Belum ada undangan</h3>
              <p className="text-sm text-muted-foreground mb-6">Buat undangan pernikahan digital pertama Anda sekarang</p>
              <Link href="/dashboard/invitations/new">
                <Button data-testid="button-empty-new">
                  <Plus className="w-4 h-4 mr-2" /> Buat Undangan Pertama
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
