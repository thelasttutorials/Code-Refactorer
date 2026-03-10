import { Link, useLocation } from "wouter";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Heart, Plus, Eye, Edit2, Trash2, MoreHorizontal, Globe, Lock, Copy,
  ExternalLink, Share2, CheckCircle, Crown, Clock, AlertTriangle, Star, CopyPlus,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Invitation, Subscription, PricingPlan } from "@shared/schema";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";

type SubWithPlan = Subscription & { plan?: PricingPlan };

function SubscriptionBanner({ sub }: { sub: SubWithPlan | null }) {
  if (!sub) {
    return (
      <div className="flex items-center gap-3 p-3 bg-muted rounded-lg border border-border mb-6" data-testid="banner-subscription">
        <div className="w-8 h-8 rounded-full bg-muted-foreground/10 flex items-center justify-center flex-shrink-0">
          <Star className="w-4 h-4 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground">Paket Gratis</p>
          <p className="text-xs text-muted-foreground">Upgrade untuk fitur lengkap tanpa batasan</p>
        </div>
        <Link href="/dashboard/billing">
          <Button size="sm" variant="outline" className="text-xs h-7 flex-shrink-0" data-testid="button-upgrade-plan">
            Upgrade Sekarang
          </Button>
        </Link>
      </div>
    );
  }

  const now = new Date();
  const isExpired = sub.endDate && new Date(sub.endDate) < now;
  const isActive = sub.status === "active" && !isExpired;
  const isPendingPayment = !isActive && !isExpired;

  if (isExpired) {
    return (
      <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-900 mb-6" data-testid="banner-subscription">
        <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
          <AlertTriangle className="w-4 h-4 text-red-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-red-700 dark:text-red-400">Langganan Kadaluarsa</p>
          <p className="text-xs text-red-600/70">Paket {sub.plan?.name} Anda telah habis masa berlakunya</p>
        </div>
        <Link href="/dashboard/billing">
          <Button size="sm" className="text-xs h-7 bg-red-600 hover:bg-red-700 flex-shrink-0" data-testid="button-renew-plan">
            Perpanjang
          </Button>
        </Link>
      </div>
    );
  }

  if (isActive) {
    return (
      <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900 mb-6" data-testid="banner-subscription">
        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
          <Crown className="w-4 h-4 text-green-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-green-700 dark:text-green-400">
            {sub.plan?.name} Aktif
          </p>
          <p className="text-xs text-green-600/70">
            {sub.endDate
              ? `Berlaku sampai ${format(new Date(sub.endDate), "d MMMM yyyy", { locale: idLocale })}`
              : "Berlaku selamanya"}
          </p>
        </div>
        <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">Aktif</Badge>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-900 mb-6" data-testid="banner-subscription">
      <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
        <Clock className="w-4 h-4 text-amber-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-amber-700 dark:text-amber-400">Menunggu Verifikasi</p>
        <p className="text-xs text-amber-600/70">Pembayaran Anda sedang dalam proses verifikasi oleh admin</p>
      </div>
      <Link href="/dashboard/billing">
        <Button size="sm" variant="outline" className="text-xs h-7 border-amber-300 text-amber-700 hover:bg-amber-50 flex-shrink-0" data-testid="button-check-payment">
          Cek Status
        </Button>
      </Link>
    </div>
  );
}

function ShareDialog({ inv, open, onClose }: { inv: Invitation; open: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const invUrl = `${window.location.origin}/invitation/${inv.slug}`;

  function copyLink() {
    navigator.clipboard.writeText(invUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function shareWhatsApp() {
    const text = `Saya mengundang Anda ke pernikahan ${inv.groomName} & ${inv.brideName}. Buka undangan di: ${invUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  }

  function shareInstagram() {
    navigator.clipboard.writeText(invUrl);
    alert("Link disalin! Tempel di bio atau story Instagram kamu.");
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm" data-testid="dialog-share">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-primary" /> Bagikan Undangan
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="rounded-md bg-muted p-3">
            <p className="text-xs text-muted-foreground mb-1">Link undangan:</p>
            <p className="text-sm font-mono text-foreground break-all" data-testid="text-share-url">{invUrl}</p>
          </div>
          <button
            onClick={copyLink}
            className="w-full flex items-center gap-3 p-3 rounded-md border border-border hover:bg-muted transition-colors text-left"
            data-testid="button-copy-invitation-link"
          >
            {copied ? <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" /> : <Copy className="w-5 h-5 text-muted-foreground flex-shrink-0" />}
            <div>
              <p className="text-sm font-medium text-foreground">{copied ? "Link Disalin!" : "Salin Link"}</p>
              <p className="text-xs text-muted-foreground">Tempel di chat atau email</p>
            </div>
          </button>
          <button
            onClick={shareWhatsApp}
            className="w-full flex items-center gap-3 p-3 rounded-md border border-border hover:bg-muted transition-colors text-left"
            data-testid="button-share-whatsapp-inv"
          >
            <span className="text-xl flex-shrink-0">💬</span>
            <div>
              <p className="text-sm font-medium text-foreground">WhatsApp</p>
              <p className="text-xs text-muted-foreground">Bagikan via WhatsApp</p>
            </div>
          </button>
          <button
            onClick={shareInstagram}
            className="w-full flex items-center gap-3 p-3 rounded-md border border-border hover:bg-muted transition-colors text-left"
            data-testid="button-share-instagram-inv"
          >
            <span className="text-xl flex-shrink-0">📸</span>
            <div>
              <p className="text-sm font-medium text-foreground">Instagram</p>
              <p className="text-xs text-muted-foreground">Salin link untuk Instagram</p>
            </div>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function InvitationCard({ inv }: { inv: Invitation }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [shareOpen, setShareOpen] = useState(false);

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

  const duplicateInv = useMutation({
    mutationFn: () => apiRequest("POST", `/api/invitations/${inv.id}/duplicate`).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/invitations"] });
      toast({ title: "Undangan berhasil diduplikat!" });
    },
  });

  const invUrl = `${window.location.origin}/invitation/${inv.slug}`;

  function copyLink() {
    navigator.clipboard.writeText(invUrl);
    toast({ title: "Link disalin!", description: invUrl });
  }

  return (
    <>
      <ShareDialog inv={inv} open={shareOpen} onClose={() => setShareOpen(false)} />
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
              <p className="text-xs text-muted-foreground font-mono">/invitation/{inv.slug}</p>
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
                <DropdownMenuItem onClick={() => duplicateInv.mutate()} disabled={duplicateInv.isPending} data-testid={`menu-duplicate-${inv.id}`}>
                  <CopyPlus className="w-4 h-4 mr-2" /> Duplikat
                </DropdownMenuItem>
                {inv.status === "published" && (
                  <>
                    <DropdownMenuItem onClick={() => setShareOpen(true)} data-testid={`menu-share-${inv.id}`}>
                      <Share2 className="w-4 h-4 mr-2" /> Bagikan
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={copyLink} data-testid={`menu-copy-${inv.id}`}>
                      <Copy className="w-4 h-4 mr-2" /> Salin Link
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => window.open(`/invitation/${inv.slug}`, "_blank")} data-testid={`menu-open-${inv.id}`}>
                      <ExternalLink className="w-4 h-4 mr-2" /> Buka Undangan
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
            {inv.receptionDate && <p>Resepsi: {inv.receptionDate}</p>}
            {inv.receptionVenue && <p className="truncate">{inv.receptionVenue}</p>}
          </div>

          <div className="flex items-center gap-2 mb-3 flex-wrap">
            {inv.status === "published" ? (
              <>
                <Button size="sm" variant="outline" className="gap-1.5 h-7 text-xs flex-1" onClick={() => setShareOpen(true)} data-testid={`button-share-inv-${inv.id}`}>
                  <Share2 className="w-3 h-3" /> Bagikan
                </Button>
                <Button size="sm" variant="outline" className="gap-1.5 h-7 text-xs flex-1" onClick={copyLink} data-testid={`button-copy-inv-${inv.id}`}>
                  <Copy className="w-3 h-3" /> Salin Link
                </Button>
                <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => window.open(`/invitation/${inv.slug}`, "_blank")} data-testid={`button-open-inv-${inv.id}`}>
                  <ExternalLink className="w-3 h-3" />
                </Button>
              </>
            ) : (
              <Link href={`/dashboard/invitations/${inv.id}/edit`} className="flex-1">
                <Button size="sm" variant="outline" className="gap-1.5 h-7 text-xs w-full" data-testid={`button-edit-inv-${inv.id}`}>
                  <Edit2 className="w-3 h-3" /> Edit & Publish
                </Button>
              </Link>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground border-t border-border pt-3">
            <span className="flex items-center gap-1" data-testid={`stat-views-${inv.id}`}>
              <Eye className="w-3 h-3" /> {inv.openedCount || 0} dilihat
            </span>
            <span className="ml-auto">
              {format(new Date(inv.createdAt), "d MMM yyyy", { locale: idLocale })}
            </span>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  const { data: invitations, isLoading } = useQuery<Invitation[]>({
    queryKey: ["/api/invitations"],
  });

  const { data: subscription } = useQuery<SubWithPlan | null>({
    queryKey: ["/api/subscription"],
  });

  const published = invitations?.filter(i => i.status === "published").length || 0;
  const totalOpened = invitations?.reduce((s, i) => s + (i.openedCount || 0), 0) || 0;

  return (
    <DashboardLayout>
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-6">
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

        {/* Subscription Status */}
        <SubscriptionBanner sub={subscription ?? null} />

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
