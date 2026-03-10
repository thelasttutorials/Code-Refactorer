import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Star, Settings, MessageSquare, HelpCircle, 
  CheckSquare, Eye, Plus, Trash2, Save, 
  Layout, Users, ListNumbers, BarChart 
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

type CMSHero = { title: string; subtitle: string; badge: string; ctaText: string };
type CMSFeature = { icon: string; title: string; description: string };
type CMSHowItWorks = { step: string; title: string; description: string };
type CMSTestimonial = { name: string; role: string; content: string };
type CMSFAQ = { question: string; answer: string };
type CMSStats = { couples: string; themes: string; satisfied: string };
type CMSVisibility = {
  hero: boolean;
  features: boolean;
  howItWorks: boolean;
  themes: boolean;
  pricing: boolean;
  testimonials: boolean;
  faq: boolean;
  cta: boolean;
};

export default function AdminCMS() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("hero");

  const { data: settingsData, isLoading } = useQuery<Record<string, any>>({
    queryKey: ["/api/settings"],
  });

  const [cmsHero, setCmsHero] = useState<CMSHero>({ title: "", subtitle: "", badge: "", ctaText: "" });
  const [cmsFeatures, setCmsFeatures] = useState<CMSFeature[]>([]);
  const [cmsHowItWorks, setCmsHowItWorks] = useState<CMSHowItWorks[]>([]);
  const [cmsTestimonials, setCmsTestimonials] = useState<CMSTestimonial[]>([]);
  const [cmsFaq, setCmsFaq] = useState<CMSFAQ[]>([]);
  const [cmsStats, setCmsStats] = useState<CMSStats>({ couples: "", themes: "", satisfied: "" });
  const [cmsVisibleSections, setCmsVisibleSections] = useState<CMSVisibility>({
    hero: true, features: true, howItWorks: true, themes: true,
    pricing: true, testimonials: true, faq: true, cta: true
  });

  useEffect(() => {
    if (settingsData) {
      if (settingsData.cms_hero) setCmsHero(typeof settingsData.cms_hero === 'string' ? JSON.parse(settingsData.cms_hero) : settingsData.cms_hero);
      if (settingsData.cms_features) setCmsFeatures(typeof settingsData.cms_features === 'string' ? JSON.parse(settingsData.cms_features) : settingsData.cms_features);
      if (settingsData.cms_how_it_works) setCmsHowItWorks(typeof settingsData.cms_how_it_works === 'string' ? JSON.parse(settingsData.cms_how_it_works) : settingsData.cms_how_it_works);
      if (settingsData.cms_testimonials) setCmsTestimonials(typeof settingsData.cms_testimonials === 'string' ? JSON.parse(settingsData.cms_testimonials) : settingsData.cms_testimonials);
      if (settingsData.cms_faq) setCmsFaq(typeof settingsData.cms_faq === 'string' ? JSON.parse(settingsData.cms_faq) : settingsData.cms_faq);
      if (settingsData.cms_stats) setCmsStats(typeof settingsData.cms_stats === 'string' ? JSON.parse(settingsData.cms_stats) : settingsData.cms_stats);
      if (settingsData.cms_visible_sections) setCmsVisibleSections(typeof settingsData.cms_visible_sections === 'string' ? JSON.parse(settingsData.cms_visible_sections) : settingsData.cms_visible_sections);
    }
  }, [settingsData]);

  const saveMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string, value: any }) => {
      return apiRequest("PUT", "/api/settings", { [key]: value }).then(r => r.json());
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ title: "Konten disimpan!", description: "Perubahan telah diterapkan ke landing page." });
    },
    onError: (err: Error) => {
      toast({ title: "Gagal menyimpan", description: err.message, variant: "destructive" });
    }
  });

  if (isLoading) return <DashboardLayout isAdmin><div className="p-8">Loading CMS...</div></DashboardLayout>;

  return (
    <DashboardLayout isAdmin>
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">CMS Editor</h1>
            <p className="text-muted-foreground">Kelola konten visual dan teks landing page</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => window.open('/', '_blank')} className="gap-2">
              <Eye className="w-4 h-4" /> Preview
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-4 md:grid-cols-7 h-auto p-1 bg-muted">
            <TabsTrigger value="hero" className="py-2">Hero</TabsTrigger>
            <TabsTrigger value="fitur" className="py-2">Fitur</TabsTrigger>
            <TabsTrigger value="cara-kerja" className="py-2">Cara Kerja</TabsTrigger>
            <TabsTrigger value="testimonial" className="py-2 text-xs md:text-sm">Testimonial</TabsTrigger>
            <TabsTrigger value="faq" className="py-2">FAQ</TabsTrigger>
            <TabsTrigger value="statistik" className="py-2">Statistik</TabsTrigger>
            <TabsTrigger value="visibilitas" className="py-2">Visibilitas</TabsTrigger>
          </TabsList>

          {/* Hero Tab */}
          <TabsContent value="hero">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Layout className="w-5 h-5" /> Konten Hero</CardTitle>
                <CardDescription>Bagian pertama yang dilihat pengunjung</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Badge Teks (Kecil di atas judul)</Label>
                  <Input value={cmsHero.badge} onChange={e => setCmsHero({...cmsHero, badge: e.target.value})} data-testid="input-hero-badge" />
                </div>
                <div className="space-y-2">
                  <Label>Judul Utama (Hero Title)</Label>
                  <Input value={cmsHero.title} onChange={e => setCmsHero({...cmsHero, title: e.target.value})} data-testid="input-hero-title" />
                </div>
                <div className="space-y-2">
                  <Label>Sub-judul (Hero Subtitle)</Label>
                  <Textarea value={cmsHero.subtitle} onChange={e => setCmsHero({...cmsHero, subtitle: e.target.value})} rows={3} data-testid="textarea-hero-subtitle" />
                </div>
                <div className="space-y-2">
                  <Label>Teks Tombol CTA</Label>
                  <Input value={cmsHero.ctaText} onChange={e => setCmsHero({...cmsHero, ctaText: e.target.value})} data-testid="input-hero-cta" />
                </div>
                <Button onClick={() => saveMutation.mutate({ key: "cms_hero", value: cmsHero })} disabled={saveMutation.isPending} className="w-full gap-2">
                  <Save className="w-4 h-4" /> Simpan Hero
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Fitur Tab */}
          <TabsContent value="fitur">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Daftar Fitur (Maks 6)</h3>
                <Button onClick={() => setCmsFeatures([...cmsFeatures, { icon: "Sparkles", title: "Fitur Baru", description: "Deskripsi fitur..." }])} variant="outline" size="sm" className="gap-2">
                  <Plus className="w-4 h-4" /> Tambah Fitur
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cmsFeatures.map((f, i) => (
                  <Card key={i} className="relative">
                    <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-destructive" onClick={() => setCmsFeatures(cmsFeatures.filter((_, idx) => idx !== i))}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    <CardContent className="pt-6 space-y-3">
                      <div className="space-y-1">
                        <Label>Icon (Nama Lucide Icon)</Label>
                        <Input value={f.icon} onChange={e => {
                          const newF = [...cmsFeatures];
                          newF[i].icon = e.target.value;
                          setCmsFeatures(newF);
                        }} />
                      </div>
                      <div className="space-y-1">
                        <Label>Judul</Label>
                        <Input value={f.title} onChange={e => {
                          const newF = [...cmsFeatures];
                          newF[i].title = e.target.value;
                          setCmsFeatures(newF);
                        }} />
                      </div>
                      <div className="space-y-1">
                        <Label>Deskripsi</Label>
                        <Textarea value={f.description} onChange={e => {
                          const newF = [...cmsFeatures];
                          newF[i].description = e.target.value;
                          setCmsFeatures(newF);
                        }} rows={2} />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <Button onClick={() => saveMutation.mutate({ key: "cms_features", value: cmsFeatures })} disabled={saveMutation.isPending} className="w-full gap-2 mt-4">
                <Save className="w-4 h-4" /> Simpan Semua Fitur
              </Button>
            </div>
          </TabsContent>

          {/* Cara Kerja Tab */}
          <TabsContent value="cara-kerja">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Langkah-langkah</h3>
                <Button onClick={() => setCmsHowItWorks([...cmsHowItWorks, { step: String(cmsHowItWorks.length + 1).padStart(2, '0'), title: "", description: "" }])} variant="outline" size="sm" className="gap-2">
                  <Plus className="w-4 h-4" /> Tambah Langkah
                </Button>
              </div>
              {cmsHowItWorks.map((s, i) => (
                <Card key={i} className="relative">
                  <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-destructive" onClick={() => setCmsHowItWorks(cmsHowItWorks.filter((_, idx) => idx !== i))}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <Label>Nomor Step</Label>
                      <Input value={s.step} onChange={e => {
                        const newS = [...cmsHowItWorks];
                        newS[i].step = e.target.value;
                        setCmsHowItWorks(newS);
                      }} />
                    </div>
                    <div className="space-y-1">
                      <Label>Judul</Label>
                      <Input value={s.title} onChange={e => {
                        const newS = [...cmsHowItWorks];
                        newS[i].title = e.target.value;
                        setCmsHowItWorks(newS);
                      }} />
                    </div>
                    <div className="space-y-1">
                      <Label>Deskripsi</Label>
                      <Input value={s.description} onChange={e => {
                        const newS = [...cmsHowItWorks];
                        newS[i].description = e.target.value;
                        setCmsHowItWorks(newS);
                      }} />
                    </div>
                  </CardContent>
                </Card>
              ))}
              <Button onClick={() => saveMutation.mutate({ key: "cms_how_it_works", value: cmsHowItWorks })} disabled={saveMutation.isPending} className="w-full gap-2">
                <Save className="w-4 h-4" /> Simpan Cara Kerja
              </Button>
            </div>
          </TabsContent>

          {/* Testimonial Tab */}
          <TabsContent value="testimonial">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Testimonial Pelanggan</h3>
                <Button onClick={() => setCmsTestimonials([...cmsTestimonials, { name: "", role: "", content: "" }])} variant="outline" size="sm" className="gap-2">
                  <Plus className="w-4 h-4" /> Tambah Testimonial
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cmsTestimonials.map((t, i) => (
                  <Card key={i} className="relative">
                    <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-destructive" onClick={() => setCmsTestimonials(cmsTestimonials.filter((_, idx) => idx !== i))}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    <CardContent className="pt-6 space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label>Nama</Label>
                          <Input value={t.name} onChange={e => {
                            const newT = [...cmsTestimonials];
                            newT[i].name = e.target.value;
                            setCmsTestimonials(newT);
                          }} />
                        </div>
                        <div className="space-y-1">
                          <Label>Role/Pasangan</Label>
                          <Input value={t.role} onChange={e => {
                            const newT = [...cmsTestimonials];
                            newT[i].role = e.target.value;
                            setCmsTestimonials(newT);
                          }} />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label>Konten Testimoni</Label>
                        <Textarea value={t.content} onChange={e => {
                          const newT = [...cmsTestimonials];
                          newT[i].content = e.target.value;
                          setCmsTestimonials(newT);
                        }} rows={3} />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <Button onClick={() => saveMutation.mutate({ key: "cms_testimonials", value: cmsTestimonials })} disabled={saveMutation.isPending} className="w-full gap-2">
                <Save className="w-4 h-4" /> Simpan Testimonial
              </Button>
            </div>
          </TabsContent>

          {/* FAQ Tab */}
          <TabsContent value="faq">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Pertanyaan Umum (FAQ)</h3>
                <Button onClick={() => setCmsFaq([...cmsFaq, { question: "", answer: "" }])} variant="outline" size="sm" className="gap-2">
                  <Plus className="w-4 h-4" /> Tambah FAQ
                </Button>
              </div>
              {cmsFaq.map((f, i) => (
                <Card key={i} className="relative">
                  <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-destructive" onClick={() => setCmsFaq(cmsFaq.filter((_, idx) => idx !== i))}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <CardContent className="pt-6 space-y-3">
                    <div className="space-y-1">
                      <Label>Pertanyaan</Label>
                      <Input value={f.question} onChange={e => {
                        const newF = [...cmsFaq];
                        newF[i].question = e.target.value;
                        setCmsFaq(newF);
                      }} />
                    </div>
                    <div className="space-y-1">
                      <Label>Jawaban</Label>
                      <Textarea value={f.answer} onChange={e => {
                        const newF = [...cmsFaq];
                        newF[i].answer = e.target.value;
                        setCmsFaq(newF);
                      }} rows={2} />
                    </div>
                  </CardContent>
                </Card>
              ))}
              <Button onClick={() => saveMutation.mutate({ key: "cms_faq", value: cmsFaq })} disabled={saveMutation.isPending} className="w-full gap-2">
                <Save className="w-4 h-4" /> Simpan FAQ
              </Button>
            </div>
          </TabsContent>

          {/* Statistik Tab */}
          <TabsContent value="statistik">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><BarChart className="w-5 h-5" /> Angka Statistik</CardTitle>
                <CardDescription>Ditampilkan di bagian bawah Hero</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Pasangan Terdaftar</Label>
                    <Input value={cmsStats.couples} onChange={e => setCmsStats({...cmsStats, couples: e.target.value})} placeholder="Contoh: 10.000+" />
                  </div>
                  <div className="space-y-2">
                    <Label>Tema Tersedia</Label>
                    <Input value={cmsStats.themes} onChange={e => setCmsStats({...cmsStats, themes: e.target.value})} placeholder="Contoh: 100+" />
                  </div>
                  <div className="space-y-2">
                    <Label>Rating/Kepuasan</Label>
                    <Input value={cmsStats.satisfied} onChange={e => setCmsStats({...cmsStats, satisfied: e.target.value})} placeholder="Contoh: 4.9/5" />
                  </div>
                </div>
                <Button onClick={() => saveMutation.mutate({ key: "cms_stats", value: cmsStats })} disabled={saveMutation.isPending} className="w-full gap-2 mt-4">
                  <Save className="w-4 h-4" /> Simpan Statistik
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Visibilitas Tab */}
          <TabsContent value="visibilitas">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><CheckSquare className="w-5 h-5" /> Visibilitas Section</CardTitle>
                <CardDescription>Pilih bagian mana yang ingin ditampilkan di landing page</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                {Object.entries(cmsVisibleSections).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between space-x-2 border-b pb-3">
                    <Label htmlFor={`visible-${key}`} className="capitalize font-medium">{key.replace(/([A-Z])/g, ' $1')}</Label>
                    <Switch 
                      id={`visible-${key}`} 
                      checked={value} 
                      onCheckedChange={(checked) => setCmsVisibleSections({ ...cmsVisibleSections, [key]: checked })} 
                    />
                  </div>
                ))}
                <div className="md:col-span-2 pt-4">
                  <Button onClick={() => saveMutation.mutate({ key: "cms_visible_sections", value: cmsVisibleSections })} disabled={saveMutation.isPending} className="w-full gap-2">
                    <Save className="w-4 h-4" /> Simpan Visibilitas
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
