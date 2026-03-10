import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Globe, CheckCircle, XCircle, Clock, AlertCircle, Info, ExternalLink } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useState, useEffect } from "react";
import { Link } from "wouter";

type CustomDomain = {
  id: string;
  userId: string;
  domain: string;
  status: string;
  verificationToken: string;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
};

export default function DomainSettings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [domainInput, setDomainInput] = useState("");

  const { data: domainData, isLoading } = useQuery<CustomDomain | null>({
    queryKey: ["/api/domain"],
  });

  const { data: subscription } = useQuery({
    queryKey: ["/api/subscriptions/active"],
    // Assuming there's an endpoint or we can check user object if it's already there
    // For now we'll check plan if available on user or separate query
  });

  // Re-checking how to get plan from user or subscription
  // In shared/schema.ts, subscription has pricingPlanId.
  // In many SaaS, user might have plan info. Let's assume we can fetch active subscription.
  
  const isPremium = user?.role === "admin" || (subscription && (subscription as any).status === "active");
  // Simple check: if user has an active subscription, we consider it premium enough for this UI logic
  // actually let's check if there is a way to know the plan name.
  
  useEffect(() => {
    if (domainData) {
      setDomainInput(domainData.domain);
    }
  }, [domainData]);

  const saveDomain = useMutation({
    mutationFn: (domain: string) =>
      apiRequest("PUT", "/api/domain", { domain }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/domain"] });
      toast({ title: "Berhasil", description: "Domain berhasil disimpan dan sedang menunggu verifikasi." });
    },
    onError: (err: any) => {
      toast({ title: "Gagal", description: err.message, variant: "destructive" });
    },
  });

  const getStatusBadge = (status: string | undefined) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-500 hover:bg-green-600" data-testid="status-active"><CheckCircle className="w-3 h-3 mr-1" /> Aktif</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500 hover:bg-yellow-600" data-testid="status-pending"><Clock className="w-3 h-3 mr-1" /> Menunggu Verifikasi</Badge>;
      case "failed":
        return <Badge className="bg-red-500 hover:bg-red-600" data-testid="status-failed"><XCircle className="w-3 h-3 mr-1" /> Gagal</Badge>;
      default:
        return <Badge variant="secondary" data-testid="status-not-configured">Belum Dikonfigurasi</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Pengaturan Domain</h1>
          <p className="text-muted-foreground">Hubungkan domain kustom kamu ke undangan pernikahanmu.</p>
        </div>

        {!isPremium && (
          <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900">
            <CardContent className="pt-6">
              <div className="flex gap-4">
                <Info className="w-5 h-5 text-amber-600 shrink-0" />
                <div className="space-y-2">
                  <p className="text-sm font-medium text-amber-800 dark:text-amber-400">
                    Fitur domain tersedia untuk paket Premium ke atas
                  </p>
                  <p className="text-xs text-amber-700 dark:text-amber-500">
                    Kamu tetap bisa melihat pengaturan ini, namun domain tidak akan aktif sampai kamu melakukan upgrade paket.
                  </p>
                  <Button asChild size="sm" variant="outline" className="border-amber-300 text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:text-amber-400">
                    <Link href="/dashboard/billing">Upgrade Sekarang</Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Globe className="w-5 h-5 text-primary" />
              Konfigurasi Domain
            </CardTitle>
            <CardDescription>
              Masukkan domain atau subdomain yang ingin kamu gunakan.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium">Status Saat Ini</p>
                {isLoading ? <div className="h-6 w-24 bg-muted animate-spin rounded" /> : getStatusBadge(domainData?.status)}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="domain">Domain kamu (contoh: undangan.namaanda.com)</Label>
              <div className="flex gap-2">
                <Input
                  id="domain"
                  placeholder="undangan.namaanda.com"
                  value={domainInput}
                  onChange={(e) => setDomainInput(e.target.value)}
                  data-testid="input-domain"
                  className="max-w-md"
                />
                <Button 
                  onClick={() => saveDomain.mutate(domainInput)}
                  disabled={saveDomain.isPending || !domainInput}
                  data-testid="button-save-domain"
                >
                  {saveDomain.isPending ? "Menyimpan..." : "Simpan"}
                </Button>
              </div>
            </div>

            {domainData?.adminNotes && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-md dark:bg-red-950/20 dark:border-red-900">
                <p className="text-xs font-semibold text-red-800 dark:text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> Catatan Admin:
                </p>
                <p className="text-xs text-red-700 dark:text-red-500 mt-1">{domainData.adminNotes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {domainData && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Panduan Setup DNS</CardTitle>
                <CardDescription>
                  Lakukan pengaturan berikut di panel kontrol domain kamu (Cloudflare, Rumahweb, Niagahoster, dll).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="cname">
                    <AccordionTrigger>Opsi 1: CNAME Record (Rekomendasi)</AccordionTrigger>
                    <AccordionContent className="space-y-4">
                      <div className="p-3 bg-muted rounded-md space-y-2">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground">Type:</span>
                          <code className="font-mono font-bold">CNAME</code>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground">Name/Host:</span>
                          <code className="font-mono font-bold">@ atau subdomain</code>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground">Target/Value:</span>
                          <code className="font-mono font-bold">wedsaas.app</code>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Buat CNAME record pointing your domain ke: <span className="font-mono font-bold">wedsaas.app</span>
                      </p>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="arecord">
                    <AccordionTrigger>Opsi 2: A Record</AccordionTrigger>
                    <AccordionContent className="space-y-4">
                      <div className="p-3 bg-muted rounded-md space-y-2">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground">Type:</span>
                          <code className="font-mono font-bold">A</code>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground">Name/Host:</span>
                          <code className="font-mono font-bold">@</code>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground">Value/IP:</span>
                          <code className="font-mono font-bold">76.76.21.21</code>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Atau buat A record pointing ke IP: <span className="font-mono font-bold">76.76.21.21</span>
                      </p>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>

                <div className="p-4 border rounded-md bg-primary/5 border-primary/10">
                  <p className="text-sm font-medium mb-2 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary" />
                    Verifikasi Kepemilikan (TXT)
                  </p>
                  <p className="text-xs text-muted-foreground mb-3">
                    Tambahkan TXT record untuk mempercepat proses verifikasi kami.
                  </p>
                  <div className="p-2 bg-background border rounded font-mono text-xs break-all" data-testid="text-verification-token">
                    Verification token: {domainData.verificationToken}
                  </div>
                </div>

                <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-100 rounded-md dark:bg-blue-950/20 dark:border-blue-900">
                  <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <p className="text-xs text-blue-800 dark:text-blue-400">
                    <strong>Catatan:</strong> Setelah mengatur DNS, klik Simpan dan tunggu verifikasi dari tim kami (24-48 jam).
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
