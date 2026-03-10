import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  CheckCircle2, XCircle, Clock, Eye, CreditCard, Search,
  AlertCircle, Ban, RefreshCw,
} from "lucide-react";

type Payment = {
  id: string;
  invoiceNumber: string;
  finalAmount: number;
  amount: number;
  uniqueCode: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
  paidAt?: string;
  expiresAt?: string;
  transferProofUrl?: string;
  rejectedReason?: string;
  adminNotes?: string;
  user?: { email: string; fullName?: string; username?: string };
  plan?: { name: string; slug: string };
};

const STATUS_CONFIG: Record<string, {
  label: string;
  variant: "default" | "secondary" | "destructive" | "outline";
  color: string;
  icon: React.ElementType;
}> = {
  PENDING: { label: "Menunggu Bayar", variant: "secondary", color: "text-amber-600", icon: Clock },
  WAITING_CONFIRMATION: { label: "Menunggu Verifikasi", variant: "default", color: "text-blue-600", icon: RefreshCw },
  PAID: { label: "Lunas", variant: "default", color: "text-green-600", icon: CheckCircle2 },
  FREE: { label: "Gratis", variant: "secondary", color: "text-muted-foreground", icon: CheckCircle2 },
  REJECTED: { label: "Ditolak", variant: "destructive", color: "text-red-600", icon: XCircle },
  EXPIRED: { label: "Kadaluarsa", variant: "outline", color: "text-muted-foreground", icon: Ban },
  FAILED: { label: "Gagal", variant: "destructive", color: "text-red-600", icon: AlertCircle },
};

const ALL_STATUSES = ["PENDING", "WAITING_CONFIRMATION", "PAID", "FREE", "REJECTED", "EXPIRED", "FAILED"];

function formatRp(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG["PENDING"];
  return (
    <Badge variant={cfg.variant} className={`text-xs gap-1 ${status === "PAID" ? "bg-green-100 text-green-700 border-green-200" : status === "WAITING_CONFIRMATION" ? "bg-blue-100 text-blue-700 border-blue-200" : ""}`}>
      <cfg.icon className="w-3 h-3" />
      {cfg.label}
    </Badge>
  );
}

export default function AdminPayments() {
  const { toast } = useToast();
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [detailPayment, setDetailPayment] = useState<Payment | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [rejectedReason, setRejectedReason] = useState("");
  const [newStatus, setNewStatus] = useState("");

  const { data: payments = [], isLoading } = useQuery<Payment[]>({
    queryKey: ["/api/admin/payments"],
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status, notes, reason }: { id: string; status: string; notes?: string; reason?: string }) =>
      apiRequest("PUT", `/api/admin/payments/${id}/update-status`, {
        status,
        adminNotes: notes,
        rejectedReason: reason,
      }).then(r => r.json()),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payments"] });
      setDetailPayment(data);
      toast({ title: "Status berhasil diperbarui" });
    },
    onError: (err: any) => toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  });

  const saveNotes = useMutation({
    mutationFn: ({ id, notes }: { id: string; notes: string }) =>
      apiRequest("PUT", `/api/admin/payments/${id}/update-status`, {
        status: detailPayment!.status,
        adminNotes: notes,
      }).then(r => r.json()),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payments"] });
      setDetailPayment(data);
      toast({ title: "Catatan disimpan" });
    },
    onError: (err: any) => toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  });

  const filtered = payments.filter(p => {
    const statusMatch = filterStatus === "all" || p.status === filterStatus;
    const searchMatch = !search || [p.invoiceNumber, p.user?.email, p.user?.fullName, p.user?.username]
      .some(v => v?.toLowerCase().includes(search.toLowerCase()));
    return statusMatch && searchMatch;
  });

  const stats = {
    total: payments.length,
    pending: payments.filter(p => p.status === "PENDING" || p.status === "WAITING_CONFIRMATION").length,
    paid: payments.filter(p => p.status === "PAID").length,
    revenue: payments.filter(p => p.status === "PAID").reduce((s, p) => s + p.finalAmount, 0),
  };

  const filterTabs = [
    { value: "all", label: "Semua", count: payments.length },
    { value: "WAITING_CONFIRMATION", label: "Perlu Verifikasi", count: payments.filter(p => p.status === "WAITING_CONFIRMATION").length },
    { value: "PENDING", label: "Menunggu", count: payments.filter(p => p.status === "PENDING").length },
    { value: "PAID", label: "Lunas", count: payments.filter(p => p.status === "PAID").length },
    { value: "REJECTED", label: "Ditolak", count: payments.filter(p => p.status === "REJECTED").length },
    { value: "EXPIRED", label: "Kadaluarsa", count: payments.filter(p => p.status === "EXPIRED").length },
  ];

  function openDetail(p: Payment) {
    setDetailPayment(p);
    setAdminNotes(p.adminNotes || "");
    setRejectedReason(p.rejectedReason || "");
    setNewStatus(p.status);
  }

  return (
    <DashboardLayout isAdmin>
      <div className="p-6 max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Manajemen Pembayaran</h1>
          <p className="text-muted-foreground text-sm mt-1">Verifikasi dan kelola semua transaksi pengguna</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total Transaksi", value: stats.total, icon: CreditCard, color: "bg-blue-50 text-blue-600" },
            { label: "Perlu Tindakan", value: stats.pending, icon: Clock, color: "bg-amber-50 text-amber-600" },
            { label: "Transaksi Lunas", value: stats.paid, icon: CheckCircle2, color: "bg-green-50 text-green-600" },
            { label: "Total Revenue", value: formatRp(stats.revenue), icon: CreditCard, color: "bg-purple-50 text-purple-600" },
          ].map(s => (
            <Card key={s.label}>
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-md flex items-center justify-center ${s.color}`}>
                    <s.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                    <p className="text-xl font-bold text-foreground mt-0.5">{s.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filter Tabs + Search */}
        <Card>
          <CardHeader className="pb-3 border-b border-border">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <div className="flex items-center gap-1.5 flex-wrap">
                {filterTabs.map(tab => (
                  <button
                    key={tab.value}
                    onClick={() => setFilterStatus(tab.value)}
                    data-testid={`filter-${tab.value}`}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${filterStatus === tab.value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/70"}`}
                  >
                    {tab.label}
                    {tab.count > 0 && (
                      <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs ${filterStatus === tab.value ? "bg-white/20" : "bg-background"}`}>
                        {tab.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  placeholder="Cari email, invoice..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="pl-8 h-8 text-sm"
                  data-testid="input-payment-search"
                />
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">
                <CreditCard className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">Tidak ada transaksi ditemukan</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left p-3 font-medium text-xs text-muted-foreground">Invoice</th>
                      <th className="text-left p-3 font-medium text-xs text-muted-foreground">Pengguna</th>
                      <th className="text-left p-3 font-medium text-xs text-muted-foreground">Paket</th>
                      <th className="text-right p-3 font-medium text-xs text-muted-foreground">Jumlah</th>
                      <th className="text-left p-3 font-medium text-xs text-muted-foreground">Status</th>
                      <th className="text-left p-3 font-medium text-xs text-muted-foreground">Tanggal</th>
                      <th className="p-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(p => (
                      <tr key={p.id} className="border-b border-border hover:bg-muted/30 transition-colors" data-testid={`row-admin-payment-${p.id}`}>
                        <td className="p-3 font-mono text-xs text-muted-foreground">{p.invoiceNumber}</td>
                        <td className="p-3">
                          <p className="font-medium text-foreground text-xs">{p.user?.fullName || p.user?.username || "—"}</p>
                          <p className="text-xs text-muted-foreground">{p.user?.email}</p>
                        </td>
                        <td className="p-3 text-xs text-foreground">{p.plan?.name || "—"}</td>
                        <td className="p-3 text-right font-medium text-xs">
                          {p.finalAmount === 0 ? <span className="text-muted-foreground">Gratis</span> : formatRp(p.finalAmount)}
                        </td>
                        <td className="p-3"><StatusBadge status={p.status} /></td>
                        <td className="p-3 text-xs text-muted-foreground">{new Date(p.createdAt).toLocaleDateString("id-ID")}</td>
                        <td className="p-3">
                          <Button size="sm" variant="ghost" className="h-7 px-2" data-testid={`button-detail-${p.id}`} onClick={() => openDetail(p)}>
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Detail Modal */}
        <Dialog open={!!detailPayment} onOpenChange={v => { if (!v) setDetailPayment(null); }}>
          <DialogContent className="max-w-lg" data-testid="dialog-payment-detail">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-primary" />
                Detail Pembayaran
              </DialogTitle>
            </DialogHeader>

            {detailPayment && (
              <div className="space-y-4 text-sm max-h-[60vh] overflow-y-auto">
                {/* Status + Invoice */}
                <div className="flex items-center justify-between p-3 bg-muted rounded-md">
                  <div>
                    <p className="text-xs text-muted-foreground">Invoice</p>
                    <p className="font-mono font-medium text-foreground">{detailPayment.invoiceNumber}</p>
                  </div>
                  <StatusBadge status={detailPayment.status} />
                </div>

                {/* Payment Info */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Pengguna</p>
                    <p className="font-medium text-foreground">{detailPayment.user?.fullName || detailPayment.user?.username || "—"}</p>
                    <p className="text-xs text-muted-foreground">{detailPayment.user?.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Paket</p>
                    <p className="font-medium text-foreground">{detailPayment.plan?.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Harga Paket</p>
                    <p className="font-medium">{formatRp(detailPayment.amount)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Kode Unik</p>
                    <p className="font-medium">+Rp {detailPayment.uniqueCode}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total Bayar</p>
                    <p className="font-bold text-primary text-base">{formatRp(detailPayment.finalAmount)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Metode</p>
                    <p className="font-medium">{detailPayment.paymentMethod === "BANK_TRANSFER" ? "Transfer Bank" : detailPayment.paymentMethod}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Tanggal</p>
                    <p className="font-medium">{new Date(detailPayment.createdAt).toLocaleDateString("id-ID", { year: "numeric", month: "long", day: "numeric" })}</p>
                  </div>
                  {detailPayment.paidAt && (
                    <div>
                      <p className="text-xs text-muted-foreground">Tanggal Lunas</p>
                      <p className="font-medium text-green-600">{new Date(detailPayment.paidAt).toLocaleDateString("id-ID")}</p>
                    </div>
                  )}
                </div>

                {/* Transfer Proof */}
                {detailPayment.transferProofUrl && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Bukti Transfer</p>
                      <a href={detailPayment.transferProofUrl} target="_blank" rel="noopener noreferrer"
                        className="text-primary underline text-xs break-all hover:text-primary/80">
                        {detailPayment.transferProofUrl}
                      </a>
                    </div>
                  </>
                )}

                {/* Rejected reason */}
                {detailPayment.rejectedReason && (
                  <div className="p-3 bg-destructive/10 rounded-md">
                    <p className="text-xs font-medium text-destructive">Alasan Penolakan</p>
                    <p className="text-xs text-destructive mt-1">{detailPayment.rejectedReason}</p>
                  </div>
                )}

                <Separator />

                {/* Update Status */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-foreground uppercase tracking-wide">Ubah Status</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs">Status Baru</Label>
                      <Select value={newStatus} onValueChange={setNewStatus}>
                        <SelectTrigger className="mt-1 h-8 text-xs" data-testid="select-payment-new-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ALL_STATUSES.map(s => (
                            <SelectItem key={s} value={s}>{STATUS_CONFIG[s]?.label || s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {(newStatus === "REJECTED" || newStatus === "FAILED") && (
                      <div>
                        <Label className="text-xs">Alasan</Label>
                        <Input value={rejectedReason} onChange={e => setRejectedReason(e.target.value)} placeholder="Alasan penolakan..." className="mt-1 h-8 text-xs" data-testid="input-reject-reason" />
                      </div>
                    )}
                  </div>
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => updateStatus.mutate({ id: detailPayment.id, status: newStatus, notes: adminNotes, reason: rejectedReason })}
                    disabled={updateStatus.isPending || newStatus === detailPayment.status}
                    data-testid="button-update-payment-status"
                  >
                    {updateStatus.isPending ? "Memperbarui..." : `Perbarui ke ${STATUS_CONFIG[newStatus]?.label || newStatus}`}
                  </Button>
                </div>

                {/* Admin Notes */}
                <div>
                  <Label className="text-xs">Catatan Admin (internal)</Label>
                  <Textarea
                    value={adminNotes}
                    onChange={e => setAdminNotes(e.target.value)}
                    placeholder="Catatan internal tentang transaksi ini..."
                    className="mt-1 text-xs resize-none"
                    rows={3}
                    data-testid="textarea-admin-notes"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-2"
                    onClick={() => saveNotes.mutate({ id: detailPayment.id, notes: adminNotes })}
                    disabled={saveNotes.isPending}
                    data-testid="button-save-admin-notes"
                  >
                    {saveNotes.isPending ? "Menyimpan..." : "Simpan Catatan"}
                  </Button>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" size="sm" onClick={() => setDetailPayment(null)}>Tutup</Button>
              {detailPayment?.status === "WAITING_CONFIRMATION" && (
                <div className="flex gap-2">
                  <Button
                    variant="destructive"
                    size="sm"
                    data-testid="button-quick-reject"
                    onClick={() => updateStatus.mutate({ id: detailPayment.id, status: "REJECTED", notes: adminNotes })}
                    disabled={updateStatus.isPending}
                  >
                    <XCircle className="w-3.5 h-3.5 mr-1" /> Tolak
                  </Button>
                  <Button
                    size="sm"
                    data-testid="button-quick-approve"
                    onClick={() => updateStatus.mutate({ id: detailPayment.id, status: "PAID", notes: adminNotes })}
                    disabled={updateStatus.isPending}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Setujui Lunas
                  </Button>
                </div>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
