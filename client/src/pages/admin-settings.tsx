import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Save, CheckCircle, Globe, Search, Code } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function AdminSettings() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [saved, setSaved] = useState(false);

  const { data: rawSettings } = useQuery<Record<string, any>>({
    queryKey: ["/api/settings"],
  });

  const [settings, setSettings] = useState<Record<string, any>>({});

  useEffect(() => {
    if (rawSettings) setSettings(rawSettings);
  }, [rawSettings]);

  const saveSettings = useMutation({
    mutationFn: (data: Record<string, any>) => apiRequest("PUT", "/api/settings", data).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/settings"] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      toast({ title: "Pengaturan disimpan!" });
    },
    onError: (err: Error) => toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  });

  function update(key: string, val: string) {
    setSettings(prev => ({ ...prev, [key]: val }));
  }

  return (
    <DashboardLayout isAdmin>
      <div className="p-6 max-w-3xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Pengaturan</h1>
            <p className="text-muted-foreground text-sm mt-1">Kelola konten dan konfigurasi platform</p>
          </div>
          <Button
            onClick={() => saveSettings.mutate(settings)}
            disabled={saveSettings.isPending}
            data-testid="button-save-settings"
            className="gap-1"
          >
            {saved ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? "Tersimpan" : "Simpan"}
          </Button>
        </div>

        <Tabs defaultValue="seo">
          <TabsList className="mb-6">
            <TabsTrigger value="seo" className="gap-2"><Globe className="w-4 h-4" /> SEO</TabsTrigger>
            <TabsTrigger value="webmaster" className="gap-2"><Code className="w-4 h-4" /> Webmaster</TabsTrigger>
            <TabsTrigger value="content" className="gap-2"><Search className="w-4 h-4" /> Konten</TabsTrigger>
          </TabsList>

          <TabsContent value="seo">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">SEO Settings</CardTitle>
                <CardDescription>Pengaturan meta tag dan SEO</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { key: "seo_title", label: "Site Title", placeholder: "WedSaas — Undangan Pernikahan Digital" },
                  { key: "seo_description", label: "Meta Description", placeholder: "Buat undangan pernikahan digital yang elegan..." },
                  { key: "seo_keywords", label: "Keywords", placeholder: "undangan digital, wedding invitation, undangan online" },
                  { key: "seo_og_image", label: "OG Image URL", placeholder: "https://..." },
                  { key: "seo_canonical", label: "Canonical URL", placeholder: "https://wedsaas.com" },
                ].map(({ key, label, placeholder }) => (
                  <div key={key}>
                    <label className="text-sm font-medium text-foreground block mb-1.5">{label}</label>
                    {key === "seo_description" || key === "seo_keywords" ? (
                      <Textarea
                        value={settings[key] || ""}
                        onChange={e => update(key, e.target.value)}
                        placeholder={placeholder}
                        rows={2}
                        data-testid={`input-${key}`}
                      />
                    ) : (
                      <Input
                        value={settings[key] || ""}
                        onChange={e => update(key, e.target.value)}
                        placeholder={placeholder}
                        data-testid={`input-${key}`}
                      />
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="webmaster">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Webmaster Tools</CardTitle>
                <CardDescription>Kode verifikasi search engine dan analytics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { key: "webmaster_google", label: "Google Search Console", placeholder: "google-site-verification=xxxx" },
                  { key: "webmaster_bing", label: "Bing Webmaster", placeholder: "msvalidate.01=xxxx" },
                  { key: "analytics_ga", label: "Google Analytics ID", placeholder: "G-XXXXXXXXXX" },
                  { key: "analytics_gtm", label: "Google Tag Manager ID", placeholder: "GTM-XXXXXXX" },
                  { key: "analytics_fb", label: "Facebook Pixel ID", placeholder: "XXXXXXXXXXXXXXXX" },
                ].map(({ key, label, placeholder }) => (
                  <div key={key}>
                    <label className="text-sm font-medium text-foreground block mb-1.5">{label}</label>
                    <Input
                      value={settings[key] || ""}
                      onChange={e => update(key, e.target.value)}
                      placeholder={placeholder}
                      data-testid={`input-${key}`}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Konten Landing Page</CardTitle>
                <CardDescription>Atur teks utama halaman marketing</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { key: "hero_title", label: "Judul Hero", placeholder: "Undangan Pernikahan Digital..." },
                  { key: "hero_subtitle", label: "Subtitle Hero", placeholder: "Buat undangan..." },
                  { key: "contact_email", label: "Email Kontak", placeholder: "hello@wedsaas.com" },
                  { key: "contact_wa", label: "WhatsApp", placeholder: "+6281234567890" },
                  { key: "announcement", label: "Pengumuman / Banner", placeholder: "Fitur baru telah hadir!" },
                ].map(({ key, label, placeholder }) => (
                  <div key={key}>
                    <label className="text-sm font-medium text-foreground block mb-1.5">{label}</label>
                    <Input
                      value={settings[key] || ""}
                      onChange={e => update(key, e.target.value)}
                      placeholder={placeholder}
                      data-testid={`input-${key}`}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
