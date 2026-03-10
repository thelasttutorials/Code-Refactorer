import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CheckCircle2, XCircle, Clock, AlertCircle, Eye, CreditCard } from "lucide-react";

type Payment = {
  id: string; invoiceNumber: string; finalAmount: number; status: string;
  createdAt: string; transferProofUrl?: string; uniqueCode: number; amount: number;
  user?: { email: string; fullName?: string };
  plan?: { name: string };
};

const STATUS_MAP: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  PENDING: { label: "Menunggu", variant: "secondary" },
  WAITING_CONFIRMATION: { label: "Menunggu Verifikasi", variant: "default" },
  PAID: { label: "Lunas", variant: "default" },
  FREE: { label: "Gratis", variant: "secondary" },
  REJECTED: { label: "Ditolak", variant: "destructive" },
  EXPIRED: { label: "Kadaluarsa", variant: "outline" },
};

function formatRp(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

export default function AdminPayments() {
  const { toast } = useToast();
  const [filterStatus, setFilterStatus] = useState("all");
  const [detailPayment, setDetailPayment] = useState<Payment | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectInput, setShowRejectInput] = useState(false);

  const { data: payments = [], isLoading } = useQuery<Payment[]>({ queryKey: ["/api/admin/payments"] });

  const approve = useMutation({
    mutationFn: (id: string) => apiRequest("PUT", `/api/admin/payments/${id}/approve`, {}),
    onSuccess: () => {
      toast({ title: "Pembayaran disetujui!", description: "Langganan pengguna telah diaktifkan." });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payments"] });
      setDetailPayment(null);
    },
    onError: () => toast({ title: "Gagal menyetujui", variant: "destructive" }),
  });

  const reject = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      apiRequest("PUT", `/api/admin/payments/${id}/reject`, { reason }),
    onSuccess: () => {
      toast({ title: "Pembayaran ditolak" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payments"] });
      setDetailPayment(null);
      setShowRejectInput(false);
      setRejectReason("");
    },
    onError: () => toast({ title: "Gagal menolak", variant: "destructive" }),
  });

  const filtered = filterStatus === "all" ? payments : payments.filter(p => p.status === filterStatus);

  const stats = {
    total: payments.length,
    pending: payments.filter(p => p.status === "PENDING" || p.status === "WAITING_CONFIRMATION").length,
    paid: payments.filter(p => p.status === "PAID").length,
    revenue: payments.filter(p => p.status === "PAID").reduce((s, p) => s + p.finalAmount, 0),
  };

  return (
    <DashboardLayout isAdmin>
      <div className="p-6 max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Manajemen Pembayaran</h1>
          <p className="text-muted-foreground">Verifikasi dan kelola semua transaksi</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total Transaksi", value: stats.total, icon: CreditCard },
            { label: "Menunggu Verifikasi", value: stats.pending, icon: Clock },
            { label: "Transaksi Lunas", value: stats.paid, icon: CheckCircle2 },
            { label: "Total Revenue", value: formatRp(stats.revenue), icon: CheckCircle2 },
          ].map(s => (
            <Card key={s.label}>
              <CardContent className="pt-4 pb-3">
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="text-2xl font-bold mt-1">{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle>Daftar Pembayaran</CardTitle>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-44" data-testid="select-payment-filter">
                  <SelectValue placeholder="Filter status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Status</SelectItem>
                  <SelectItem value="PENDING">Menunggu</SelectItem>
                  <SelectItem value="WAITING_CONFIRMATION">Menunggu Verifikasi</SelectItem>
                  <SelectItem value="PAID">Lunas</SelectItem>
                  <SelectItem value="REJECTED">Ditolak</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-10 text-center text-muted-foreground">Memuat...</div>
            ) : filtered.length === 0 ? (
              <div className="p-10 text-center text-muted-foreground">
                <CreditCard className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>Tidak ada transaksi</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-3 font-medium">Invoice</th>
                      <th className="text-left p-3 font-medium">Pengguna</th>
                      <th className="text-left p-3 font-medium">Paket</th>
                      <th className="text-right p-3 font-medium">Jumlah</th>
                      <th className="text-left p-3 font-medium">Status</th>
                      <th className="text-left p-3 font-medium">Tanggal</th>
                      <th className="p-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(p => {
                      const s = STATUS_MAP[p.status] || STATUS_MAP["PENDING"];
                      return (
                        <tr key={p.id} className="border-t hover:bg-muted/50" data-testid={`row-admin-payment-${p.id}`}>
                          <td className="p-3 font-mono text-xs">{p.invoiceNumber}</td>
                          <td className="p-3">
                            <p className="font-medium">{p.user?.fullName || "—"}</p>
                            <p className="text-xs text-muted-foreground">{p.user?.email}</p>
                          </td>
                          <td className="p-3">{p.plan?.name || "—"}</td>
                          <td className="p-3 text-right">{p.finalAmount === 0 ? "Gratis" : formatRp(p.finalAmount)}</td>
                          <td className="p-3">
                            <Badge variant={s.variant} className="text-xs">{s.label}</Badge>
                          </td>
                          <td className="p-3 text-muted-foreground text-xs">{new Date(p.createdAt).toLocaleDateString("id-ID")}</td>
                          <td className="p-3">
                            <Button size="sm" variant="ghost" data-testid={`button-detail-${p.id}`} onClick={() => setDetailPayment(p)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={!!detailPayment} onOpenChange={v => { if (!v) { setDetailPayment(null); setShowRejectInput(false); setRejectReason(""); } }}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Detail Pembayaran</DialogTitle>
            </DialogHeader>
            {detailPayment && (
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <div><p className="text-muted-foreground">Invoice</p><p className="font-mono font-medium">{detailPayment.invoiceNumber}</p></div>
                  <div><p className="text-muted-foreground">Status</p><Badge variant={STATUS_MAP[detailPayment.status]?.variant || "secondary"} className="mt-1">{STATUS_MAP[detailPayment.status]?.label}</Badge></div>
                  <div><p className="text-muted-foreground">Paket</p><p className="font-medium">{detailPayment.plan?.name}</p></div>
                  <div><p className="text-muted-foreground">Jumlah</p><p className="font-bold text-primary">{formatRp(detailPayment.finalAmount)}</p></div>
                  <div><p className="text-muted-foreground">Harga</p><p>{formatRp(detailPayment.amount)}</p></div>
                  <div><p className="text-muted-foreground">Kode Unik</p><p>+Rp {detailPayment.uniqueCode}</p></div>
                </div>
                <Separator />
                <div><p className="text-muted-foreground">Pengguna</p><p>{detailPayment.user?.fullName} ({detailPayment.user?.email})</p></div>
                {detailPayment.transferProofUrl && (
                  <div>
                    <p className="text-muted-foreground mb-1">Bukti Transfer</p>
                    <a href={detailPayment.transferProofUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline text-sm break-all">
                      {detailPayment.transferProofUrl}
                    </a>
                  </div>
                )}
                {showRejectInput && (
                  <div>
                    <Label htmlFor="reject-reason">Alasan Penolakan</Label>
                    <Input
                      id="reject-reason"
                      data-testid="input-reject-reason"
                      placeholder="Contoh: Nominal transfer tidak sesuai"
                      value={rejectReason}
                      onChange={e => setRejectReason(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                )}
              </div>
            )}
            <DialogFooter className="flex-col sm:flex-row gap-2">
              {detailPayment?.status === "WAITING_CONFIRMATION" && !showRejectInput && (
                <>
                  <Button variant="destructive" size="sm" data-testid="button-reject" onClick={() => setShowRejectInput(true)}>
                    <XCircle className="w-4 h-4 mr-2" />Tolak
                  </Button>
                  <Button size="sm" data-testid="button-approve" onClick={() => approve.mutate(detailPayment.id)} disabled={approve.isPending}>
                    <CheckCircle2 className="w-4 h-4 mr-2" />{approve.isPending ? "Memproses..." : "Setujui"}
                  </Button>
                </>
              )}
              {showRejectInput && (
                <>
                  <Button variant="outline" size="sm" onClick={() => setShowRejectInput(false)}>Batal</Button>
                  <Button variant="destructive" size="sm" data-testid="button-confirm-reject"
                    onClick={() => reject.mutate({ id: detailPayment!.id, reason: rejectReason })}
                    disabled={!rejectReason || reject.isPending}>
                    {reject.isPending ? "Menolak..." : "Konfirmasi Tolak"}
                  </Button>
                </>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
