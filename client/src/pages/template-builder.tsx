import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  ChevronUp, ChevronDown, Settings, Eye, Save, ArrowLeft, LayoutTemplate,
  GripVertical, ChevronRight, CheckCircle,
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { UserTemplate, UserTemplateSection, Invitation } from "@shared/schema";

const SECTION_TYPES = [
  { type: "opening", label: "Opening Cover", icon: "🌸", desc: "Halaman pembuka dengan nama dan tanggal" },
  { type: "couple", label: "Pasangan", icon: "💑", desc: "Profil mempelai pria dan wanita" },
  { type: "quote", label: "Kutipan", icon: "💬", desc: "Ayat atau kutipan pernikahan" },
  { type: "countdown", label: "Countdown", icon: "⏳", desc: "Hitung mundur menuju hari H" },
  { type: "events", label: "Acara", icon: "📅", desc: "Detail akad dan resepsi" },
  { type: "maps", label: "Lokasi / Maps", icon: "📍", desc: "Peta lokasi acara" },
  { type: "gallery", label: "Galeri Foto", icon: "🖼️", desc: "Foto-foto pre-wedding" },
  { type: "rsvp", label: "RSVP", icon: "✉️", desc: "Form konfirmasi kehadiran" },
  { type: "messages", label: "Ucapan Tamu", icon: "💌", desc: "Buku tamu digital" },
  { type: "gifts", label: "Hadiah Digital", icon: "🎁", desc: "Transfer gift dan e-wallet" },
  { type: "closing", label: "Penutup", icon: "🙏", desc: "Ucapan terima kasih" },
  { type: "music", label: "Musik", icon: "🎵", desc: "Kontrol pemutar musik" },
];

const FONT_HEADINGS = [
  { value: "Playfair Display", label: "Playfair Display" },
  { value: "Cormorant Garamond", label: "Cormorant Garamond" },
  { value: "Great Vibes", label: "Great Vibes" },
  { value: "Montserrat", label: "Montserrat" },
  { value: "Lato", label: "Lato" },
];

const FONT_BODIES = [
  { value: "Lato", label: "Lato" },
  { value: "Poppins", label: "Poppins" },
  { value: "Open Sans", label: "Open Sans" },
];

const BG_STYLES = [
  { value: "white", label: "Putih Bersih" },
  { value: "cream", label: "Krem Hangat" },
  { value: "blush", label: "Blush Pink" },
  { value: "sage", label: "Sage Green" },
  { value: "charcoal", label: "Abu Gelap" },
  { value: "navy", label: "Navy Elegan" },
];

const ALIGN_OPTIONS = [
  { value: "left", label: "Kiri" },
  { value: "center", label: "Tengah" },
  { value: "right", label: "Kanan" },
];

type SectionState = {
  id: string;
  sectionType: string;
  title: string;
  isVisible: boolean;
  sortOrder: number;
  content: Record<string, string>;
  style: Record<string, string>;
};

function buildDefaultSections(): SectionState[] {
  return SECTION_TYPES.map((s, i) => ({
    id: `new-${s.type}`,
    sectionType: s.type,
    title: s.label,
    isVisible: true,
    sortOrder: i,
    content: {
      heading: s.label,
      subheading: "",
      body: "",
      alignment: "center",
    },
    style: {
      backgroundStyle: "white",
      textColor: "#333333",
    },
  }));
}

export default function TemplateBuilder() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [templateName, setTemplateName] = useState("Template Baru");
  const [sections, setSections] = useState<SectionState[]>(buildDefaultSections());
  const [selectedSection, setSelectedSection] = useState<string | null>("opening");
  const [globalSettings, setGlobalSettings] = useState({
    primaryColor: "#d4b896",
    backgroundColor: "#ffffff",
    fontHeading: "Playfair Display",
    fontBody: "Lato",
    buttonStyle: "rounded",
  });
  const [useTemplateOpen, setUseTemplateOpen] = useState(false);
  const [selectedInvitationId, setSelectedInvitationId] = useState("");
  const [dirty, setDirty] = useState(false);

  const isNew = !id || id === "new";

  const { data: template } = useQuery<UserTemplate>({
    queryKey: ["/api/user-templates", id],
    enabled: !isNew,
  });

  const { data: templateSections } = useQuery<UserTemplateSection[]>({
    queryKey: ["/api/user-templates", id, "sections"],
    enabled: !isNew,
  });

  const { data: invitations } = useQuery<Invitation[]>({
    queryKey: ["/api/invitations"],
  });

  useEffect(() => {
    if (template) {
      setTemplateName(template.name);
      const gs = template.globalSettings as any;
      if (gs) setGlobalSettings(prev => ({ ...prev, ...gs }));
    }
  }, [template]);

  useEffect(() => {
    if (templateSections && templateSections.length > 0) {
      setSections(
        templateSections.map(s => ({
          id: s.id,
          sectionType: s.sectionType,
          title: s.title || s.sectionType,
          isVisible: s.isVisible !== false,
          sortOrder: s.sortOrder || 0,
          content: (s.content as any) || {},
          style: (s.style as any) || {},
        })).sort((a, b) => a.sortOrder - b.sortOrder)
      );
    }
  }, [templateSections]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      let templateId = id;
      if (isNew) {
        const res = await apiRequest("POST", "/api/user-templates", {
          name: templateName,
          globalSettings,
        });
        const created: UserTemplate = await res.json();
        templateId = created.id;
      } else {
        await apiRequest("PUT", `/api/user-templates/${id}`, {
          name: templateName,
          globalSettings,
        });
      }
      await apiRequest("PUT", `/api/user-templates/${templateId}/sections`, {
        sections: sections.map((s, i) => ({
          sectionType: s.sectionType,
          title: s.title,
          isVisible: s.isVisible,
          sortOrder: i,
          content: s.content,
          style: s.style,
        })),
      });
      return templateId;
    },
    onSuccess: (templateId) => {
      qc.invalidateQueries({ queryKey: ["/api/user-templates"] });
      setDirty(false);
      toast({ title: "Template disimpan!" });
      if (isNew) navigate(`/dashboard/templates/${templateId}/edit`);
    },
    onError: (err: any) => toast({ title: "Gagal simpan", description: err.message, variant: "destructive" }),
  });

  const applyToInvitationMutation = useMutation({
    mutationFn: (invId: string) => apiRequest("PUT", `/api/invitations/${invId}`, {
      userTemplateId: id,
      themeId: null,
    }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/invitations"] });
      setUseTemplateOpen(false);
      toast({ title: "Template diterapkan!", description: "Undangan sekarang menggunakan template ini." });
    },
    onError: (err: any) => toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  });

  function moveSection(idx: number, dir: "up" | "down") {
    const newSections = [...sections];
    const target = dir === "up" ? idx - 1 : idx + 1;
    if (target < 0 || target >= newSections.length) return;
    [newSections[idx], newSections[target]] = [newSections[target], newSections[idx]];
    setSections(newSections.map((s, i) => ({ ...s, sortOrder: i })));
    setDirty(true);
  }

  function toggleSection(type: string) {
    setSections(prev => prev.map(s =>
      s.sectionType === type ? { ...s, isVisible: !s.isVisible } : s
    ));
    setDirty(true);
  }

  function updateSectionContent(type: string, key: string, value: string) {
    setSections(prev => prev.map(s =>
      s.sectionType === type ? { ...s, content: { ...s.content, [key]: value } } : s
    ));
    setDirty(true);
  }

  function updateSectionStyle(type: string, key: string, value: string) {
    setSections(prev => prev.map(s =>
      s.sectionType === type ? { ...s, style: { ...s.style, [key]: value } } : s
    ));
    setDirty(true);
  }

  function updateSectionTitle(type: string, title: string) {
    setSections(prev => prev.map(s =>
      s.sectionType === type ? { ...s, title } : s
    ));
    setDirty(true);
  }

  const activeSection = sections.find(s => s.sectionType === selectedSection);
  const sectionMeta = SECTION_TYPES.find(s => s.type === selectedSection);

  return (
    <div className="min-h-screen bg-background">
      {/* Top Bar */}
      <div className="sticky top-0 z-10 bg-background border-b border-border px-4 h-14 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard/templates")} data-testid="button-back-templates">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex items-center gap-2">
          <LayoutTemplate className="w-4 h-4 text-primary" />
          <Input
            value={templateName}
            onChange={e => { setTemplateName(e.target.value); setDirty(true); }}
            className="h-8 text-sm font-semibold border-none bg-transparent p-0 focus-visible:ring-0 w-48"
            data-testid="input-template-name-topbar"
          />
          {dirty && <Badge variant="outline" className="text-xs text-amber-600 border-amber-300">Belum disimpan</Badge>}
        </div>
        <div className="flex-1" />
        {!isNew && (
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setUseTemplateOpen(true)} data-testid="button-use-template">
            <CheckCircle className="w-3.5 h-3.5" /> Gunakan Template
          </Button>
        )}
        <Button size="sm" className="gap-1.5" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} data-testid="button-save-template">
          <Save className="w-3.5 h-3.5" /> {saveMutation.isPending ? "Menyimpan..." : "Simpan"}
        </Button>
      </div>

      <div className="flex h-[calc(100vh-56px)]">
        {/* Left Panel — Section List */}
        <div className="w-64 border-r border-border bg-muted/30 overflow-y-auto flex-shrink-0">
          <div className="p-3 border-b border-border">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Urutan Section</p>
          </div>
          <div className="p-2 space-y-1">
            {sections.map((section, idx) => {
              const meta = SECTION_TYPES.find(s => s.type === section.sectionType);
              const isActive = selectedSection === section.sectionType;
              return (
                <div
                  key={section.sectionType}
                  className={`flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors ${isActive ? "bg-primary/10 border border-primary/20" : "hover:bg-muted"} ${!section.isVisible ? "opacity-40" : ""}`}
                  onClick={() => setSelectedSection(section.sectionType)}
                  data-testid={`section-row-${section.sectionType}`}
                >
                  <GripVertical className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                  <span className="text-base flex-shrink-0">{meta?.icon}</span>
                  <span className="text-xs font-medium text-foreground flex-1 truncate">{section.title}</span>
                  <div className="flex items-center gap-0.5 flex-shrink-0">
                    <button onClick={e => { e.stopPropagation(); moveSection(idx, "up"); }} className="p-0.5 hover:bg-muted-foreground/20 rounded" disabled={idx === 0} data-testid={`button-move-up-${section.sectionType}`}>
                      <ChevronUp className="w-3 h-3" />
                    </button>
                    <button onClick={e => { e.stopPropagation(); moveSection(idx, "down"); }} className="p-0.5 hover:bg-muted-foreground/20 rounded" disabled={idx === sections.length - 1} data-testid={`button-move-down-${section.sectionType}`}>
                      <ChevronDown className="w-3 h-3" />
                    </button>
                  </div>
                  <Switch
                    checked={section.isVisible}
                    onCheckedChange={() => { toggleSection(section.sectionType); }}
                    onClick={e => e.stopPropagation()}
                    className="scale-75 flex-shrink-0"
                    data-testid={`switch-visible-${section.sectionType}`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Panel — Settings */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-xl mx-auto space-y-4">
            {/* Global Settings */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Settings className="w-4 h-4 text-primary" /> Pengaturan Global
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Warna Utama</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="color"
                        value={globalSettings.primaryColor}
                        onChange={e => { setGlobalSettings(p => ({ ...p, primaryColor: e.target.value })); setDirty(true); }}
                        className="w-8 h-8 rounded border border-border cursor-pointer"
                        data-testid="input-primary-color"
                      />
                      <Input value={globalSettings.primaryColor} onChange={e => { setGlobalSettings(p => ({ ...p, primaryColor: e.target.value })); setDirty(true); }} className="h-8 text-xs font-mono" />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs">Warna Background</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="color"
                        value={globalSettings.backgroundColor}
                        onChange={e => { setGlobalSettings(p => ({ ...p, backgroundColor: e.target.value })); setDirty(true); }}
                        className="w-8 h-8 rounded border border-border cursor-pointer"
                        data-testid="input-bg-color"
                      />
                      <Input value={globalSettings.backgroundColor} onChange={e => { setGlobalSettings(p => ({ ...p, backgroundColor: e.target.value })); setDirty(true); }} className="h-8 text-xs font-mono" />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Font Heading</Label>
                    <Select value={globalSettings.fontHeading} onValueChange={v => { setGlobalSettings(p => ({ ...p, fontHeading: v })); setDirty(true); }}>
                      <SelectTrigger className="mt-1 h-8 text-xs" data-testid="select-font-heading">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {FONT_HEADINGS.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs">Font Body</Label>
                    <Select value={globalSettings.fontBody} onValueChange={v => { setGlobalSettings(p => ({ ...p, fontBody: v })); setDirty(true); }}>
                      <SelectTrigger className="mt-1 h-8 text-xs" data-testid="select-font-body">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {FONT_BODIES.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label className="text-xs">Gaya Tombol</Label>
                  <Select value={globalSettings.buttonStyle} onValueChange={v => { setGlobalSettings(p => ({ ...p, buttonStyle: v })); setDirty(true); }}>
                    <SelectTrigger className="mt-1 h-8 text-xs" data-testid="select-button-style">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rounded">Rounded (bulat)</SelectItem>
                      <SelectItem value="square">Square (kotak)</SelectItem>
                      <SelectItem value="pill">Pill (oval)</SelectItem>
                      <SelectItem value="outline">Outline (garis)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Section Settings */}
            {activeSection && sectionMeta && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <span className="text-lg">{sectionMeta.icon}</span>
                    {sectionMeta.label}
                    {!activeSection.isVisible && <Badge variant="secondary" className="text-xs">Tersembunyi</Badge>}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-xs">Judul Section</Label>
                    <Input
                      value={activeSection.title}
                      onChange={e => updateSectionTitle(activeSection.sectionType, e.target.value)}
                      className="mt-1 h-8 text-sm"
                      placeholder="Judul section..."
                      data-testid={`input-section-title-${activeSection.sectionType}`}
                    />
                  </div>

                  <Separator />

                  <div>
                    <Label className="text-xs">Heading</Label>
                    <Input
                      value={activeSection.content.heading || ""}
                      onChange={e => updateSectionContent(activeSection.sectionType, "heading", e.target.value)}
                      className="mt-1 h-8 text-sm"
                      placeholder="Teks heading..."
                      data-testid={`input-section-heading-${activeSection.sectionType}`}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Sub-heading</Label>
                    <Input
                      value={activeSection.content.subheading || ""}
                      onChange={e => updateSectionContent(activeSection.sectionType, "subheading", e.target.value)}
                      className="mt-1 h-8 text-sm"
                      placeholder="Teks sub-heading..."
                      data-testid={`input-section-subheading-${activeSection.sectionType}`}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Konten / Deskripsi</Label>
                    <Textarea
                      value={activeSection.content.body || ""}
                      onChange={e => updateSectionContent(activeSection.sectionType, "body", e.target.value)}
                      className="mt-1 text-sm resize-none"
                      rows={3}
                      placeholder="Teks konten..."
                      data-testid={`textarea-section-body-${activeSection.sectionType}`}
                    />
                  </div>

                  <Separator />

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Background Section</Label>
                      <Select value={activeSection.style.backgroundStyle || "white"} onValueChange={v => updateSectionStyle(activeSection.sectionType, "backgroundStyle", v)}>
                        <SelectTrigger className="mt-1 h-8 text-xs" data-testid={`select-bg-${activeSection.sectionType}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {BG_STYLES.map(b => <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Alignment Teks</Label>
                      <Select value={activeSection.content.alignment || "center"} onValueChange={v => updateSectionContent(activeSection.sectionType, "alignment", v)}>
                        <SelectTrigger className="mt-1 h-8 text-xs" data-testid={`select-align-${activeSection.sectionType}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ALIGN_OPTIONS.map(a => <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-muted rounded-md">
                    <div>
                      <p className="text-xs font-medium text-foreground">Tampilkan Section ini</p>
                      <p className="text-xs text-muted-foreground">Aktifkan agar muncul di undangan</p>
                    </div>
                    <Switch
                      checked={activeSection.isVisible}
                      onCheckedChange={() => toggleSection(activeSection.sectionType)}
                      data-testid={`switch-section-visible-panel-${activeSection.sectionType}`}
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {!selectedSection && (
              <div className="text-center py-12 text-muted-foreground">
                <Settings className="w-8 h-8 mx-auto mb-3 opacity-50" />
                <p className="text-sm">Pilih section di panel kiri untuk mengedit</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Use Template Dialog */}
      <Dialog open={useTemplateOpen} onOpenChange={setUseTemplateOpen}>
        <DialogContent className="max-w-md" data-testid="dialog-use-template">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-primary" /> Terapkan ke Undangan
            </DialogTitle>
          </DialogHeader>
          <div>
            <Label>Pilih Undangan</Label>
            <Select value={selectedInvitationId} onValueChange={setSelectedInvitationId}>
              <SelectTrigger className="mt-1" data-testid="select-invitation-for-template">
                <SelectValue placeholder="Pilih undangan..." />
              </SelectTrigger>
              <SelectContent>
                {invitations?.map(inv => (
                  <SelectItem key={inv.id} value={inv.id}>
                    {inv.brideName} & {inv.groomName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-2">Template ini akan menggantikan tema yang digunakan undangan tersebut.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUseTemplateOpen(false)}>Batal</Button>
            <Button
              onClick={() => selectedInvitationId && applyToInvitationMutation.mutate(selectedInvitationId)}
              disabled={!selectedInvitationId || applyToInvitationMutation.isPending}
              data-testid="button-confirm-use-template"
            >
              {applyToInvitationMutation.isPending ? "Menerapkan..." : "Terapkan Template"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
