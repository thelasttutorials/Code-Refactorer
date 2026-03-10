import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CheckCircle2, CreditCard, Clock, XCircle, AlertCircle, Copy, Upload, Star, Tag, Users, Share2, X } from "lucide-react";

type Plan = { id: string; name: string; slug: string; price: number; maxInvitations: number; features: string[]; };
type BankAccount = { id: string; bankName: string; accountName: string; accountNumber: string; };
type Payment = { id: string; invoiceNumber: string; finalAmount: number; status: string; createdAt: string; plan?: Plan; pricingPlanId: string; uniqueCode: number; bankAccountId: string; };
type Subscription = { id: string; status: string; endDate: string | null; plan?: Plan; };

const STATUS_MAP: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: React.ElementType }> = {
  PENDING: { label: "Menunggu Pembayaran", variant: "secondary", icon: Clock },
  WAITING_CONFIRMATION: { label: "Menunggu Verifikasi", variant: "default", icon: AlertCircle },
  PAID: { label: "Lunas", variant: "default", icon: CheckCircle2 },
  REJECTED: { label: "Ditolak", variant: "destructive", icon: XCircle },
  EXPIRED: { label: "Kadaluarsa", variant: "outline", icon: XCircle },
  FREE: { label: "Gratis", variant: "secondary", icon: CheckCircle2 },
};

function formatRp(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

export default function DashboardBilling() {
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [selectedBank, setSelectedBank] = useState<BankAccount | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<"plans" | "payment" | "proof">("plans");
  const [proofUrl, setProofUrl] = useState("");
  const [pendingPaymentId, setPendingPaymentId] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountType: string; discountValue: number } | null>(null);
  const [couponError, setCouponError] = useState("");

  const { data: plans = [] } = useQuery<Plan[]>({ queryKey: ["/api/pricing-plans"] });
  const { data: banks = [] } = useQuery<BankAccount[]>({ queryKey: ["/api/bank-accounts"] });
  const { data: payments = [] } = useQuery<Payment[]>({ queryKey: ["/api/payments"] });
  const { data: subscription } = useQuery<Subscription | null>({ queryKey: ["/api/subscription"] });
  const { data: referral } = useQuery<{ code: string; totalReferrals: number } | null>({ queryKey: ["/api/referral"] });

  const createPayment = useMutation({
    mutationFn: (body: object) => apiRequest("POST", "/api/payments", body),
    onSuccess: async (res) => {
      const data = await res.json();
      if (data.status === "PAID") {
        toast({ title: "Paket Gratis Diaktifkan!", description: "Selamat menggunakan WedSaaS!" });
        queryClient.invalidateQueries({ queryKey: ["/api/subscription"] });
        queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
        setCheckoutStep("plans");
      } else {
        setPendingPaymentId(data.id);
        setCheckoutStep("proof");
        queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      }
    },
    onError: () => toast({ title: "Gagal membuat tagihan", variant: "destructive" }),
  });

  const uploadProof = useMutation({
    mutationFn: ({ id, url }: { id: string; url: string }) =>
      apiRequest("PUT", `/api/payments/${id}/upload-proof`, { transferProofUrl: url }),
    onSuccess: () => {
      toast({ title: "Bukti transfer dikirim!", description: "Admin akan memverifikasi pembayaran Anda." });
      queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      setCheckoutStep("plans");
      setPendingPaymentId(null);
    },
    onError: () => toast({ title: "Gagal mengirim bukti", variant: "destructive" }),
  });

  const pendingPayment = payments.find(p => p.id === pendingPaymentId) ||
    payments.find(p => p.status === "PENDING" || p.status === "WAITING_CONFIRMATION");

  const handleSelectPlan = (plan: Plan) => {
    if (plan.price === 0) {
      createPayment.mutate({ pricingPlanId: plan.id });
      return;
    }
    setSelectedPlan(plan);
    setSelectedBank(banks[0] || null);
    setCheckoutStep("payment");
  };

  const handleConfirmPayment = () => {
    if (!selectedPlan || !selectedBank) return;
    createPayment.mutate({ pricingPlanId: selectedPlan.id, bankAccountId: selectedBank.id });
  };

  const handleUploadProof = () => {
    if (!pendingPaymentId && pendingPayment) setPendingPaymentId(pendingPayment.id);
    const id = pendingPaymentId || pendingPayment?.id;
    if (!id || !proofUrl) return;
    uploadProof.mutate({ id, url: proofUrl });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Disalin!", description: text });
  };

  const validateCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponError("");
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.toUpperCase() }),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        setCouponError(data.message || "Kupon tidak valid");
      } else {
        setAppliedCoupon(data.coupon);
        toast({ title: "Kupon diterapkan!", description: `Diskon ${data.coupon.discountType === "percentage" ? data.coupon.discountValue + "%" : "Rp " + data.coupon.discountValue.toLocaleString("id-ID")} berhasil diterapkan` });
      }
    } catch {
      setCouponError("Gagal memvalidasi kupon");
    }
  };

  const currentPayment = payments.find(p => p.id === pendingPaymentId) || pendingPayment;

  return (
    <DashboardLayout>
      <div className="p-6 max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Berlangganan</h1>
          <p className="text-muted-foreground">Kelola paket dan pembayaran Anda</p>
        </div>

        {subscription && subscription.status === "active" && (
          <Card className="mb-6 border-green-200 bg-green-50 dark:bg-green-950/20">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <div>
                  <p className="font-semibold text-green-800 dark:text-green-400">
                    Paket {subscription.plan?.name} Aktif
                  </p>
                  <p className="text-sm text-green-700 dark:text-green-500">
                    {subscription.endDate
                      ? `Berlaku hingga ${new Date(subscription.endDate).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}`
                      : "Berlaku seumur hidup"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {checkoutStep === "plans" && (
          <>
            {/* Coupon Code Section */}
            <Card className="mb-6">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Tag className="w-4 h-4" /> Kode Kupon
                </CardTitle>
                <CardDescription>Masukkan kode kupon untuk mendapatkan diskon</CardDescription>
              </CardHeader>
              <CardContent>
                {appliedCoupon ? (
                  <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200">
                    <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="font-medium text-green-800 dark:text-green-400">Kupon <strong>{appliedCoupon.code}</strong> diterapkan!</p>
                      <p className="text-sm text-green-700 dark:text-green-500">
                        Diskon {appliedCoupon.discountType === "percentage"
                          ? `${appliedCoupon.discountValue}%`
                          : `Rp ${appliedCoupon.discountValue.toLocaleString("id-ID")}`}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => { setAppliedCoupon(null); setCouponInput(""); }} data-testid="button-remove-coupon">
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      placeholder="Masukkan kode kupon..."
                      value={couponInput}
                      onChange={e => { setCouponInput(e.target.value.toUpperCase()); setCouponError(""); }}
                      onKeyDown={e => e.key === "Enter" && validateCoupon()}
                      data-testid="input-coupon-code"
                      className="uppercase"
                    />
                    <Button onClick={validateCoupon} data-testid="button-apply-coupon" variant="outline">Terapkan</Button>
                  </div>
                )}
                {couponError && <p className="text-sm text-destructive mt-2">{couponError}</p>}
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {plans.map((plan, i) => (
                <Card key={plan.id} className={`relative ${i === 1 ? "border-primary shadow-lg" : ""}`} data-testid={`card-plan-${plan.slug}`}>
                  {i === 1 && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-primary text-primary-foreground px-3">
                        <Star className="w-3 h-3 mr-1" />Populer
                      </Badge>
                    </div>
                  )}
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">{plan.name}</CardTitle>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold">{plan.price === 0 ? "Gratis" : formatRp(plan.price)}</span>
                      {plan.price > 0 && <span className="text-muted-foreground text-sm">/tahun</span>}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 mb-4">
                      {(plan.features as string[]).map(f => (
                        <li key={f} className="flex items-center gap-2 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      className="w-full"
                      variant={i === 1 ? "default" : "outline"}
                      data-testid={`button-select-plan-${plan.slug}`}
                      onClick={() => handleSelectPlan(plan)}
                      disabled={createPayment.isPending || (subscription?.plan?.slug === plan.slug && subscription?.status === "active")}
                    >
                      {subscription?.plan?.slug === plan.slug && subscription?.status === "active"
                        ? "Paket Aktif"
                        : plan.price === 0 ? "Aktifkan Gratis" : "Pilih Paket"}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}

        {checkoutStep === "payment" && selectedPlan && (
          <Card className="max-w-xl mb-8">
            <CardHeader>
              <CardTitle>Konfirmasi Pembayaran</CardTitle>
              <CardDescription>Paket {selectedPlan.name} — {formatRp(selectedPlan.price)}/tahun</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium mb-2 block">Pilih Bank Tujuan</Label>
                <div className="grid gap-2">
                  {banks.map(bank => (
                    <button
                      key={bank.id}
                      data-testid={`button-bank-${bank.bankName}`}
                      className={`flex items-center justify-between p-3 rounded-lg border text-left transition-colors ${selectedBank?.id === bank.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
                      onClick={() => setSelectedBank(bank)}
                    >
                      <div>
                        <p className="font-semibold">{bank.bankName}</p>
                        <p className="text-sm text-muted-foreground">{bank.accountName}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-sm">{bank.accountNumber}</p>
                        {selectedBank?.id === bank.id && <CheckCircle2 className="w-4 h-4 text-primary ml-auto mt-1" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <Separator />
              <div className="space-y-1 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Harga paket</span><span>{formatRp(selectedPlan.price)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Kode unik</span><span className="text-amber-600">+Rp {(selectedPlan.price + 100).toString().slice(-3)}</span></div>
                <Separator className="my-2" />
                <div className="flex justify-between font-bold text-base">
                  <span>Total Transfer</span>
                  <span className="text-primary">{formatRp(selectedPlan.price + 100)}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  * Kode unik akan dikonfirmasi setelah invoice dibuat
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <Button variant="outline" className="flex-1" onClick={() => setCheckoutStep("plans")}>Batal</Button>
                <Button className="flex-1" data-testid="button-confirm-payment" onClick={handleConfirmPayment} disabled={!selectedBank || createPayment.isPending}>
                  {createPayment.isPending ? "Memproses..." : "Buat Invoice"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {checkoutStep === "proof" && (
          <Card className="max-w-xl mb-8">
            <CardHeader>
              <CardTitle>Upload Bukti Transfer</CardTitle>
              <CardDescription>Kirim bukti transfer untuk verifikasi pembayaran Anda</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {currentPayment && (
                <div className="bg-muted p-4 rounded-lg space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">No. Invoice</span>
                    <button className="flex items-center gap-1 font-mono font-medium" onClick={() => copyToClipboard(currentPayment.invoiceNumber)}>
                      {currentPayment.invoiceNumber} <Copy className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Jumlah Transfer</span>
                    <button className="flex items-center gap-1 font-bold text-primary" onClick={() => copyToClipboard(String(currentPayment.finalAmount))}>
                      {formatRp(currentPayment.finalAmount)} <Copy className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )}
              <div>
                <Label htmlFor="proof-url">Link Bukti Transfer</Label>
                <p className="text-xs text-muted-foreground mb-2">Upload ke Google Drive / Dropbox lalu paste link-nya di sini</p>
                <Input
                  id="proof-url"
                  data-testid="input-proof-url"
                  placeholder="https://drive.google.com/..."
                  value={proofUrl}
                  onChange={e => setProofUrl(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setCheckoutStep("plans")}>Nanti</Button>
                <Button className="flex-1" data-testid="button-upload-proof" onClick={handleUploadProof} disabled={!proofUrl || uploadProof.isPending}>
                  <Upload className="w-4 h-4 mr-2" />
                  {uploadProof.isPending ? "Mengirim..." : "Kirim Bukti"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div>
          <h2 className="text-lg font-semibold mb-3">Riwayat Pembayaran</h2>
          {payments.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-muted-foreground">
                <CreditCard className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>Belum ada riwayat pembayaran</p>
              </CardContent>
            </Card>
          ) : (
            <div className="rounded-lg border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-3 font-medium">No. Invoice</th>
                    <th className="text-left p-3 font-medium">Paket</th>
                    <th className="text-right p-3 font-medium">Jumlah</th>
                    <th className="text-left p-3 font-medium">Status</th>
                    <th className="text-left p-3 font-medium">Tanggal</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map(p => {
                    const s = STATUS_MAP[p.status] || STATUS_MAP["PENDING"];
                    const Icon = s.icon;
                    return (
                      <tr key={p.id} className="border-t" data-testid={`row-payment-${p.id}`}>
                        <td className="p-3 font-mono text-xs">{p.invoiceNumber}</td>
                        <td className="p-3">{p.plan?.name || "—"}</td>
                        <td className="p-3 text-right">{p.finalAmount === 0 ? "Gratis" : formatRp(p.finalAmount)}</td>
                        <td className="p-3">
                          <Badge variant={s.variant} className="flex items-center gap-1 w-fit text-xs">
                            <Icon className="w-3 h-3" />{s.label}
                          </Badge>
                        </td>
                        <td className="p-3 text-muted-foreground">{new Date(p.createdAt).toLocaleDateString("id-ID")}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Referral Code Section */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-4 h-4" /> Kode Referral Kamu
            </CardTitle>
            <CardDescription>Bagikan kode referralmu dan ajak teman bergabung ke WedSaaS</CardDescription>
          </CardHeader>
          <CardContent>
            {referral ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-muted rounded-lg p-3 font-mono text-lg font-bold tracking-widest text-center" data-testid="text-referral-code">
                    {referral.code}
                  </div>
                  <Button variant="outline" size="icon" onClick={() => copyToClipboard(referral.code)} data-testid="button-copy-referral">
                    <Copy className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`Daftar WedSaaS dengan kode referralku ${referral.code} dan dapatkan kemudahan membuat undangan digital! 🎉`)}`, "_blank")}
                    data-testid="button-share-referral-whatsapp"
                  >
                    <Share2 className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground text-center">
                  Total Referral: <strong>{referral.totalReferrals || 0} orang</strong>
                </p>
                <p className="text-xs text-muted-foreground">Bagikan kode referralmu dan bantu teman-temanmu membuat undangan digital yang indah!</p>
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">Memuat kode referral...</p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
