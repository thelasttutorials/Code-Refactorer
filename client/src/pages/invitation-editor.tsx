import { useState, useEffect } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { QRCodeSVG } from "qrcode.react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft, Save, Globe, Lock, ExternalLink, Plus, Trash2, Copy, CheckCircle, Heart, Music2, LayoutTemplate, Wand2, Edit2
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { AICopyAssistant } from "@/components/ai-copy-assistant";
import type { Invitation, WeddingTheme, DigitalGift, GalleryImage, UserTemplate, MusicTrack, LoveStoryItem } from "@shared/schema";

const invSchema = z.object({
  brideName: z.string().min(2, "Nama mempelai wanita wajib diisi"),
  groomName: z.string().min(2, "Nama mempelai pria wajib diisi"),
  bridePhoto: z.string().url("URL tidak valid").optional().or(z.literal("")),
  groomPhoto: z.string().url("URL tidak valid").optional().or(z.literal("")),
  coverImage: z.string().url("URL tidak valid").optional().or(z.literal("")),
  quote: z.string().optional(),
  quoteAuthor: z.string().optional(),
  akadDate: z.string().optional(),
  akadTime: z.string().optional(),
  akadVenue: z.string().optional(),
  akadAddress: z.string().optional(),
  akadMapsUrl: z.string().url("URL tidak valid").optional().or(z.literal("")),
  receptionDate: z.string().optional(),
  receptionTime: z.string().optional(),
  receptionVenue: z.string().optional(),
  receptionAddress: z.string().optional(),
  receptionMapsUrl: z.string().url("URL tidak valid").optional().or(z.literal("")),
  mapsUrl: z.string().url("URL tidak valid").optional().or(z.literal("")),
  musicUrl: z.string().url("URL tidak valid").optional().or(z.literal("")),
  musicLabel: z.string().optional(),
  saveTheDateEnabled: z.boolean().default(false),
  themeId: z.string().optional(),
  slug: z.string().optional(),
});

type FormValues = z.infer<typeof invSchema>;

function GiftManager({ invitationId }: { invitationId: string }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ type: "bank", provider: "", accountNumber: "", accountName: "" });

  const { data: gifts = [], isLoading } = useQuery<DigitalGift[]>({
    queryKey: ["/api/invitations", invitationId, "gifts"],
    queryFn: () => fetch(`/api/invitations/${invitationId}/gifts`, { credentials: "include" }).then(r => r.json()),
  });

  const addGift = useMutation({
    mutationFn: () => apiRequest("POST", `/api/invitations/${invitationId}/gifts`, form).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/invitations", invitationId, "gifts"] });
      setShowAdd(false);
      setForm({ type: "bank", provider: "", accountNumber: "", accountName: "" });
      toast({ title: "Rekening ditambahkan" });
    },
  });

  const deleteGift = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/invitations/${invitationId}/gifts/${id}`).then(r => r.json()),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/invitations", invitationId, "gifts"] }),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-medium text-foreground">Hadiah Digital</h3>
          <p className="text-sm text-muted-foreground">Tambah rekening bank atau e-wallet</p>
        </div>
        <Button size="sm" variant="outline" onClick={() => setShowAdd(!showAdd)} data-testid="button-add-gift">
          <Plus className="w-4 h-4 mr-1" /> Tambah
        </Button>
      </div>

      {showAdd && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Tipe</label>
                <Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v }))}>
                  <SelectTrigger data-testid="select-gift-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bank">Bank Transfer</SelectItem>
                    <SelectItem value="ewallet">E-Wallet</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Provider</label>
                <Input
                  placeholder={form.type === "bank" ? "BCA, BNI, dll" : "GoPay, OVO, dll"}
                  value={form.provider}
                  onChange={e => setForm(f => ({ ...f, provider: e.target.value }))}
                  data-testid="input-gift-provider"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Nomor Rekening</label>
                <Input
                  placeholder="1234567890"
                  value={form.accountNumber}
                  onChange={e => setForm(f => ({ ...f, accountNumber: e.target.value }))}
                  data-testid="input-gift-account-number"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Nama Pemilik</label>
                <Input
                  placeholder="Nama di rekening"
                  value={form.accountName}
                  onChange={e => setForm(f => ({ ...f, accountName: e.target.value }))}
                  data-testid="input-gift-account-name"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => addGift.mutate()} disabled={addGift.isPending || !form.provider || !form.accountNumber || !form.accountName} data-testid="button-save-gift">
                Simpan
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setShowAdd(false)}>Batal</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        {gifts.map(gift => (
          <div key={gift.id} className="flex items-center justify-between p-3 rounded-md border border-border bg-card" data-testid={`gift-item-${gift.id}`}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                {gift.provider.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{gift.provider}</p>
                <p className="text-xs text-muted-foreground">{gift.accountNumber} · {gift.accountName}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">{gift.type === "bank" ? "Bank" : "E-Wallet"}</Badge>
              <Button size="icon" variant="ghost" onClick={() => deleteGift.mutate(gift.id)} data-testid={`button-delete-gift-${gift.id}`}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
        {gifts.length === 0 && !isLoading && (
          <p className="text-sm text-muted-foreground text-center py-4">Belum ada rekening ditambahkan</p>
        )}
      </div>
    </div>
  );
}

function GalleryManager({ invitationId }: { invitationId: string }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [url, setUrl] = useState("");
  const [caption, setCaption] = useState("");

  const { data: gallery = [] } = useQuery<GalleryImage[]>({
    queryKey: ["/api/invitations", invitationId, "gallery"],
    queryFn: () => fetch(`/api/invitations/${invitationId}/gallery`, { credentials: "include" }).then(r => r.json()),
  });

  const addImg = useMutation({
    mutationFn: () => apiRequest("POST", `/api/invitations/${invitationId}/gallery`, { url, caption, sortOrder: gallery.length }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/invitations", invitationId, "gallery"] });
      setUrl("");
      setCaption("");
      toast({ title: "Foto ditambahkan" });
    },
  });

  const deleteImg = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/invitations/${invitationId}/gallery/${id}`).then(r => r.json()),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/invitations", invitationId, "gallery"] }),
  });

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-medium text-foreground mb-1">Galeri Foto</h3>
        <p className="text-sm text-muted-foreground mb-4">Tambah foto dengan URL gambar</p>
        <div className="flex gap-2">
          <Input
            placeholder="URL foto (https://...)"
            value={url}
            onChange={e => setUrl(e.target.value)}
            className="flex-1"
            data-testid="input-gallery-url"
          />
          <Input
            placeholder="Keterangan (opsional)"
            value={caption}
            onChange={e => setCaption(e.target.value)}
            className="w-40"
            data-testid="input-gallery-caption"
          />
          <Button onClick={() => addImg.mutate()} disabled={!url || addImg.isPending} data-testid="button-add-gallery">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {gallery.map(img => (
          <div key={img.id} className="relative group rounded-md overflow-hidden border border-border aspect-square bg-muted" data-testid={`gallery-img-${img.id}`}>
            <img src={img.url} alt={img.caption || ""} className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
            <button
              onClick={() => deleteImg.mutate(img.id)}
              className="absolute top-1 right-1 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              data-testid={`button-delete-gallery-${img.id}`}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function LoveStoryManager({ invitationId }: { invitationId: string }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<LoveStoryItem | null>(null);
  const [form, setForm] = useState({ title: "", dateLabel: "", description: "", imageUrl: "" });

  const { data: items = [], isLoading } = useQuery<LoveStoryItem[]>({
    queryKey: ["/api/invitations", invitationId, "love-story"],
    queryFn: () => fetch(`/api/invitations/${invitationId}/love-story`, { credentials: "include" }).then(r => r.json()),
    enabled: !!invitationId,
  });

  const saveMutation = useMutation({
    mutationFn: (data: typeof form) => {
      if (editingItem) {
        return apiRequest("PUT", `/api/invitations/${invitationId}/love-story/${editingItem.id}`, data).then(r => r.json());
      }
      return apiRequest("POST", `/api/invitations/${invitationId}/love-story`, { ...data, sortOrder: items.length }).then(r => r.json());
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/invitations", invitationId, "love-story"] });
      setOpen(false);
      setEditingItem(null);
      setForm({ title: "", dateLabel: "", description: "", imageUrl: "" });
      toast({ title: editingItem ? "Cerita diperbarui" : "Cerita ditambahkan" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (itemId: string) => apiRequest("DELETE", `/api/invitations/${invitationId}/love-story/${itemId}`).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/invitations", invitationId, "love-story"] });
      toast({ title: "Cerita dihapus" });
    },
  });

  const handleEdit = (item: LoveStoryItem) => {
    setEditingItem(item);
    setForm({
      title: item.title || "",
      dateLabel: item.dateLabel || "",
      description: item.description || "",
      imageUrl: item.imageUrl || "",
    });
    setOpen(true);
  };

  const handleAddNew = () => {
    setEditingItem(null);
    setForm({ title: "", dateLabel: "", description: "", imageUrl: "" });
    setOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-medium text-foreground">Cerita Cinta Kamu</h3>
          <p className="text-sm text-muted-foreground">Bagikan momen spesial perjalanan cinta kalian</p>
        </div>
        <Button size="sm" onClick={handleAddNew} data-testid="button-add-love-story">
          <Plus className="w-4 h-4 mr-1" /> Tambah Momen
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {items.map((item) => (
          <Card key={item.id} className="overflow-hidden" data-testid={`love-story-item-${item.id}`}>
            <div className="flex flex-col sm:flex-row">
              {item.imageUrl && (
                <div className="w-full sm:w-32 h-32 flex-shrink-0">
                  <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                </div>
              )}
              <CardContent className="p-4 flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-foreground">{item.title}</h4>
                    {item.dateLabel && <p className="text-xs text-primary font-medium mb-1">{item.dateLabel}</p>}
                    <p className="text-sm text-muted-foreground line-clamp-3">{item.description}</p>
                  </div>
                  <div className="flex gap-1 ml-2">
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleEdit(item)} data-testid={`button-edit-love-story-${item.id}`}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" data-testid={`button-delete-love-story-${item.id}`}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Hapus Momen?</AlertDialogTitle>
                          <AlertDialogDescription>Tindakan ini tidak dapat dibatalkan.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Batal</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteMutation.mutate(item.id)} className="bg-destructive text-destructive-foreground">Hapus</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </div>
          </Card>
        ))}

        {items.length === 0 && !isLoading && (
          <div className="text-center py-10 border-2 border-dashed rounded-lg">
            <Heart className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Belum ada momen. Tambahkan cerita cinta kalian!</p>
          </div>
        )}
      </div>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>{editingItem ? "Edit Momen" : "Tambah Momen"}</AlertDialogTitle>
          </AlertDialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Judul Momen</label>
              <Input
                placeholder="Contoh: Pertama Kali Bertemu"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                data-testid="input-love-story-title"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Tanggal / Tahun</label>
              <Input
                placeholder="Contoh: 2 Februari 2020"
                value={form.dateLabel}
                onChange={(e) => setForm({ ...form, dateLabel: e.target.value })}
                data-testid="input-love-story-date"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Cerita Singkat</label>
              <Textarea
                placeholder="Tuliskan cerita singkat momen ini..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                data-testid="input-love-story-description"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">URL Foto (opsional)</label>
              <Input
                placeholder="https://..."
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                data-testid="input-love-story-image"
              />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setOpen(false)}>Batal</AlertDialogCancel>
            <Button
              onClick={() => saveMutation.mutate(form)}
              disabled={!form.title || saveMutation.isPending}
              data-testid="button-save-love-story"
            >
              {saveMutation.isPending ? "Menyimpan..." : "Simpan"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function InvitationEditor() {
  const [, params] = useRoute("/dashboard/invitations/:id/edit");
  const invId = params?.id;
  const isNew = !invId;
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [saved, setSaved] = useState(false);
  const [currentInvId, setCurrentInvId] = useState<string | null>(invId || null);

  const { data: invitation, isLoading: invLoading } = useQuery<Invitation>({
    queryKey: ["/api/invitations", invId],
    queryFn: () => fetch(`/api/invitations/${invId}`, { credentials: "include" }).then(r => r.json()),
    enabled: !!invId,
  });

  const { data: themes = [] } = useQuery<WeddingTheme[]>({
    queryKey: ["/api/themes"],
  });

  const { data: musicTracks = [] } = useQuery<MusicTrack[]>({
    queryKey: ["/api/public/music-tracks"],
  });

  const { data: userTemplates = [] } = useQuery<UserTemplate[]>({
    queryKey: ["/api/user-templates"],
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(invSchema),
    defaultValues: {
      brideName: "", groomName: "", bridePhoto: "", groomPhoto: "", coverImage: "",
      quote: "", quoteAuthor: "", akadDate: "", akadTime: "", akadVenue: "", akadAddress: "", akadMapsUrl: "",
      receptionDate: "", receptionTime: "", receptionVenue: "", receptionAddress: "", receptionMapsUrl: "",
      mapsUrl: "", musicUrl: "", musicLabel: "", saveTheDateEnabled: false, themeId: "", slug: "",
    },
  });

  useEffect(() => {
    if (invitation) {
      form.reset({
        brideName: invitation.brideName || "",
        groomName: invitation.groomName || "",
        bridePhoto: invitation.bridePhoto || "",
        groomPhoto: invitation.groomPhoto || "",
        coverImage: invitation.coverImage || "",
        quote: invitation.quote || "",
        quoteAuthor: invitation.quoteAuthor || "",
        akadDate: invitation.akadDate || "",
        akadTime: invitation.akadTime || "",
        akadVenue: invitation.akadVenue || "",
        akadAddress: invitation.akadAddress || "",
        akadMapsUrl: invitation.akadMapsUrl || "",
        receptionDate: invitation.receptionDate || "",
        receptionTime: invitation.receptionTime || "",
        receptionVenue: invitation.receptionVenue || "",
        receptionAddress: invitation.receptionAddress || "",
        receptionMapsUrl: invitation.receptionMapsUrl || "",
        mapsUrl: invitation.mapsUrl || "",
        musicUrl: invitation.musicUrl || "",
        musicLabel: invitation.musicLabel || "",
        saveTheDateEnabled: !!invitation.saveTheDateEnabled,
        themeId: (invitation as any).userTemplateId
          ? `user:${(invitation as any).userTemplateId}`
          : (invitation.themeId || ""),
        slug: invitation.slug || "",
      });
    }
  }, [invitation]);

  const createInv = useMutation({
    mutationFn: (data: FormValues) => {
      const { themeId, ...rest } = data;
      const userTemplateId = themeId?.startsWith("user:") ? themeId.replace("user:", "") : null;
      const realThemeId = userTemplateId ? "" : (themeId || "");
      return apiRequest("POST", "/api/invitations", { ...rest, themeId: realThemeId, userTemplateId }).then(r => r.json());
    },
    onSuccess: (inv) => {
      qc.invalidateQueries({ queryKey: ["/api/invitations"] });
      setCurrentInvId(inv.id);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      toast({ title: "Undangan dibuat!" });
      navigate(`/dashboard/invitations/${inv.id}/edit`);
    },
    onError: (err: Error) => toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  });

  const updateInv = useMutation({
    mutationFn: (data: FormValues) => {
      const { themeId, ...rest } = data;
      const userTemplateId = themeId?.startsWith("user:") ? themeId.replace("user:", "") : null;
      const realThemeId = userTemplateId ? "" : (themeId || "");
      return apiRequest("PUT", `/api/invitations/${currentInvId}`, { ...rest, themeId: realThemeId, userTemplateId }).then(r => r.json());
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/invitations"] });
      qc.invalidateQueries({ queryKey: ["/api/invitations", currentInvId] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      toast({ title: "Tersimpan!" });
    },
    onError: (err: Error) => toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  });

  const toggleStatus = useMutation({
    mutationFn: (newStatus: string) => apiRequest("PUT", `/api/invitations/${currentInvId}`, { status: newStatus }).then(r => r.json()),
    onSuccess: (inv) => {
      qc.invalidateQueries({ queryKey: ["/api/invitations"] });
      qc.invalidateQueries({ queryKey: ["/api/invitations", currentInvId] });
      toast({ title: inv.status === "published" ? "Undangan dipublish!" : "Undangan disembunyikan" });
    },
  });

  function onSubmit(data: FormValues) {
    if (currentInvId) updateInv.mutate(data);
    else createInv.mutate(data);
  }

  const isPublished = invitation?.status === "published";

  return (
    <DashboardLayout>
      <div className="p-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6 flex-wrap">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="gap-1">
              <ArrowLeft className="w-4 h-4" /> Kembali
            </Button>
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-foreground">
              {isNew ? "Buat Undangan Baru" : "Edit Undangan"}
            </h1>
            {invitation && (
              <div className="flex items-center gap-2 mt-1">
                <Badge variant={isPublished ? "default" : "secondary"}>
                  {isPublished ? "Aktif" : "Draft"}
                </Badge>
                <span className="text-xs text-muted-foreground">/{invitation.slug}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {currentInvId && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleStatus.mutate(isPublished ? "draft" : "published")}
                  disabled={toggleStatus.isPending}
                  data-testid="button-toggle-publish"
                >
                  {isPublished ? <><Lock className="w-4 h-4 mr-1" />Sembunyikan</> : <><Globe className="w-4 h-4 mr-1" />Publish</>}
                </Button>
                {isPublished && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(`/invite/${invitation?.slug}`, "_blank")}
                    data-testid="button-preview"
                  >
                    <ExternalLink className="w-4 h-4 mr-1" /> Preview
                  </Button>
                )}
              </>
            )}
            <Button
              onClick={form.handleSubmit(onSubmit)}
              disabled={createInv.isPending || updateInv.isPending}
              size="sm"
              data-testid="button-save"
              className="gap-1"
            >
              {saved ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {saved ? "Tersimpan" : "Simpan"}
            </Button>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <Tabs defaultValue="basic">
              <TabsList className="mb-6 flex-wrap h-auto gap-1">
                <TabsTrigger value="basic" data-testid="tab-basic">Info Dasar</TabsTrigger>
                <TabsTrigger value="events" data-testid="tab-events">Acara</TabsTrigger>
                {currentInvId && (
                  <TabsTrigger value="love-story" data-testid="tab-love-story" className="gap-1">
                    <Heart className="w-4 h-4" /> Love Story
                  </TabsTrigger>
                )}
                <TabsTrigger value="media" data-testid="tab-media">Media</TabsTrigger>
                {currentInvId && <TabsTrigger value="gallery" data-testid="tab-gallery">Galeri</TabsTrigger>}
                {currentInvId && <TabsTrigger value="gifts" data-testid="tab-gifts">Hadiah</TabsTrigger>}
                {currentInvId && <TabsTrigger value="rsvp" data-testid="tab-rsvp">RSVP & QR</TabsTrigger>}
                <TabsTrigger value="theme" data-testid="tab-theme">Tema</TabsTrigger>
              </TabsList>

              {/* Basic Info */}
              <TabsContent value="basic">
                <div className="space-y-4">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
                      <div>
                        <CardTitle className="text-base">Informasi Pasangan</CardTitle>
                        <CardDescription>Masukkan nama dan foto pasangan</CardDescription>
                      </div>
                      <AICopyAssistant
                        brideName={form.watch("brideName")}
                        groomName={form.watch("groomName")}
                        onInsert={(field, text) => form.setValue(field as any, text)}
                      />
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField control={form.control} name="brideName" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nama Mempelai Wanita</FormLabel>
                            <FormControl><Input placeholder="Nama panggilan" data-testid="input-bride-name" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="groomName" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nama Mempelai Pria</FormLabel>
                            <FormControl><Input placeholder="Nama panggilan" data-testid="input-groom-name" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField control={form.control} name="bridePhoto" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Foto Mempelai Wanita (URL)</FormLabel>
                            <FormControl><Input placeholder="https://..." data-testid="input-bride-photo" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="groomPhoto" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Foto Mempelai Pria (URL)</FormLabel>
                            <FormControl><Input placeholder="https://..." data-testid="input-groom-photo" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                      </div>
                      <Separator />
                      <FormField control={form.control} name="quote" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Kutipan / Quote</FormLabel>
                          <FormControl><Textarea placeholder="Dan di antara tanda-tanda kekuasaan-Nya..." data-testid="input-quote" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="quoteAuthor" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sumber Quote</FormLabel>
                          <FormControl><Input placeholder="QS. Ar-Rum: 21" data-testid="input-quote-author" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <Separator />
                      <FormField control={form.control} name="slug" render={({ field }) => (
                        <FormItem>
                          <FormLabel>URL Undangan (slug)</FormLabel>
                          <FormControl><Input placeholder="nama-pasangan" data-testid="input-slug" {...field} /></FormControl>
                          <FormDescription>Dikosongkan = otomatis dari nama pasangan</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Save The Date</CardTitle>
                      <CardDescription>Aktifkan halaman pemberitahuan singkat sebelum undangan penuh dipublikasikan</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <FormField
                        control={form.control}
                        name="saveTheDateEnabled"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">
                                Aktifkan mode Save The Date
                              </FormLabel>
                              <FormDescription>
                                Tampilkan halaman singkat sebelum undangan penuh dipublikasikan
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="switch-save-the-date"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Events */}
              <TabsContent value="events">
                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Akad Nikah</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField control={form.control} name="akadDate" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tanggal</FormLabel>
                          <FormControl><Input placeholder="Sabtu, 12 Juni 2025" data-testid="input-akad-date" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="akadTime" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Waktu</FormLabel>
                          <FormControl><Input placeholder="08.00 - 10.00 WIB" data-testid="input-akad-time" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="akadVenue" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nama Tempat</FormLabel>
                          <FormControl><Input placeholder="Masjid Al-Ikhlas" data-testid="input-akad-venue" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="akadAddress" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Alamat</FormLabel>
                          <FormControl><Input placeholder="Jl. Kenangan No. 1" data-testid="input-akad-address" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="akadMapsUrl" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Link Google Maps Akad</FormLabel>
                          <FormControl><Input placeholder="https://maps.google.com/..." data-testid="input-akad-maps-url" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Resepsi</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField control={form.control} name="receptionDate" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tanggal</FormLabel>
                          <FormControl><Input placeholder="Sabtu, 12 Juni 2025" data-testid="input-reception-date" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="receptionTime" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Waktu</FormLabel>
                          <FormControl><Input placeholder="11.00 - 14.00 WIB" data-testid="input-reception-time" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="receptionVenue" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nama Gedung</FormLabel>
                          <FormControl><Input placeholder="The Grand Ballroom" data-testid="input-reception-venue" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="receptionAddress" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Alamat</FormLabel>
                          <FormControl><Input placeholder="Jl. Raya No. 100" data-testid="input-reception-address" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="receptionMapsUrl" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Link Google Maps Resepsi</FormLabel>
                          <FormControl><Input placeholder="https://maps.google.com/..." data-testid="input-reception-maps-url" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Peta & Lokasi</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <FormField control={form.control} name="mapsUrl" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Link Google Maps</FormLabel>
                          <FormControl><Input placeholder="https://maps.google.com/..." data-testid="input-maps-url" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Media */}
              <TabsContent value="media">
                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Foto Cover</CardTitle>
                      <CardDescription>Foto utama yang tampil di halaman pembuka undangan</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <FormField control={form.control} name="coverImage" render={({ field }) => (
                        <FormItem>
                          <FormLabel>URL Foto Cover</FormLabel>
                          <FormControl><Input placeholder="https://..." data-testid="input-cover-image" {...field} /></FormControl>
                          <FormMessage />
                          {field.value && (
                            <div className="mt-2 rounded-md overflow-hidden h-32 bg-muted">
                              <img src={field.value} alt="Cover preview" className="w-full h-full object-cover" onError={() => {}} />
                            </div>
                          )}
                        </FormItem>
                      )} />
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Music2 className="w-4 h-4 text-primary" /> Musik Latar
                      </CardTitle>
                      <CardDescription>Pilih dari perpustakaan atau masukkan URL MP3 sendiri</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {musicTracks.length > 0 && (
                        <div>
                          <p className="text-sm font-medium mb-3">Pilih dari Perpustakaan</p>
                          <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto pr-1">
                            {musicTracks.map((track) => {
                              const isSelected = form.watch("musicUrl") === track.audioUrl;
                              return (
                                <div
                                  key={track.id}
                                  onClick={() => form.setValue("musicUrl", isSelected ? "" : track.audioUrl)}
                                  className={`flex items-center gap-3 p-2.5 rounded-md border cursor-pointer transition-colors ${isSelected ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"}`}
                                  data-testid={`music-track-${track.id}`}
                                >
                                  <div className="w-10 h-10 rounded flex-shrink-0 bg-muted overflow-hidden">
                                    {track.thumbnailUrl ? (
                                      <img src={track.thumbnailUrl} alt={track.title} className="w-full h-full object-cover" />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center">
                                        <Music2 className="w-4 h-4 text-muted-foreground" />
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-foreground truncate">{track.title}</p>
                                    <p className="text-xs text-muted-foreground truncate">{track.artist}</p>
                                  </div>
                                  {isSelected && <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />}
                                </div>
                              );
                            })}
                          </div>
                          <Separator className="mt-4" />
                        </div>
                      )}
                      <FormField control={form.control} name="musicUrl" render={({ field }) => (
                        <FormItem>
                          <FormLabel>URL Musik Kustom (MP3 atau YouTube)</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="https://..."
                              data-testid="input-music-url"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            {field.value && musicTracks.find(t => t.audioUrl === field.value)
                              ? `✓ Dipilih dari perpustakaan: ${musicTracks.find(t => t.audioUrl === field.value)?.title}`
                              : "Tempel URL MP3 langsung atau YouTube"}
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="musicLabel" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Label Lagu (opsional)</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Contoh: Ed Sheeran - Perfect"
                              data-testid="input-music-label"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Love Story */}
              {currentInvId && (
                <TabsContent value="love-story">
                  <Card>
                    <CardContent className="p-6">
                      <LoveStoryManager invitationId={currentInvId} />
                    </CardContent>
                  </Card>
                </TabsContent>
              )}

              {/* Gallery */}
              {currentInvId && (
                <TabsContent value="gallery">
                  <Card>
                    <CardContent className="p-6">
                      <GalleryManager invitationId={currentInvId} />
                    </CardContent>
                  </Card>
                </TabsContent>
              )}

              {/* Gifts */}
              {currentInvId && (
                <TabsContent value="gifts">
                  <Card>
                    <CardContent className="p-6">
                      <GiftManager invitationId={currentInvId} />
                    </CardContent>
                  </Card>
                </TabsContent>
              )}

              {/* RSVP & QR Codes */}
              {currentInvId && (
                <TabsContent value="rsvp">
                  <RsvpQrTab invitationId={currentInvId} />
                </TabsContent>
              )}

              {/* Theme */}
              <TabsContent value="theme">
                <div className="space-y-4">
                  {userTemplates.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                          <LayoutTemplate className="w-4 h-4 text-primary" /> Template Saya
                        </CardTitle>
                        <CardDescription>Template yang Anda buat sendiri di Template Builder</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <FormField control={form.control} name="themeId" render={({ field }) => (
                          <FormItem>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {userTemplates.map(tpl => {
                                const selectedKey = `user:${tpl.id}`;
                                const isSelected = field.value === selectedKey;
                                return (
                                  <div
                                    key={tpl.id}
                                    className={`rounded-md border-2 p-4 cursor-pointer transition-colors ${isSelected ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
                                    onClick={() => field.onChange(isSelected ? "" : selectedKey)}
                                    data-testid={`theme-option-user-${tpl.id}`}
                                  >
                                    <div className="h-16 bg-gradient-to-br from-violet-100 to-purple-50 rounded flex items-center justify-center mb-2">
                                      <LayoutTemplate className="w-6 h-6 text-violet-400" />
                                    </div>
                                    <p className="text-sm font-medium text-foreground">{tpl.name}</p>
                                    <p className="text-xs text-muted-foreground">Template Kustom</p>
                                    {isSelected && <Badge className="mt-1 text-xs">Dipilih</Badge>}
                                  </div>
                                );
                              })}
                            </div>
                            <FormMessage />
                          </FormItem>
                        )} />
                      </CardContent>
                    </Card>
                  )}

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Tema Galeri</CardTitle>
                      <CardDescription>Tema siap pakai dari koleksi WedSaaS</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {themes.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-4 text-center">Belum ada tema tersedia.</p>
                      ) : (
                        <FormField control={form.control} name="themeId" render={({ field }) => (
                          <FormItem>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                              <div
                                className={`rounded-md border-2 p-4 cursor-pointer transition-colors ${!field.value || field.value.startsWith("user:") ? "border-border hover:border-primary/50" : ""} ${!field.value ? "border-primary bg-primary/5" : ""}`}
                                onClick={() => field.onChange("")}
                                data-testid="theme-option-default"
                              >
                                <div className="h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded flex items-center justify-center mb-2">
                                  <Heart className="w-6 h-6 text-slate-400" />
                                </div>
                                <p className="text-sm font-medium text-foreground">Default</p>
                                <p className="text-xs text-muted-foreground">Tema standar minimalis</p>
                              </div>
                              {themes.map(theme => (
                                <div
                                  key={theme.id}
                                  className={`rounded-md border-2 p-4 cursor-pointer transition-colors ${field.value === theme.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
                                  onClick={() => field.onChange(theme.id)}
                                  data-testid={`theme-option-${theme.id}`}
                                >
                                  {theme.thumbnailUrl ? (
                                    <div className="h-20 rounded overflow-hidden mb-2">
                                      <img src={theme.thumbnailUrl} alt={theme.name} className="w-full h-full object-cover" />
                                    </div>
                                  ) : (
                                    <div className="h-20 bg-gradient-to-br from-rose-100 to-pink-50 rounded flex items-center justify-center mb-2">
                                      <Heart className="w-6 h-6 text-rose-400" />
                                    </div>
                                  )}
                                  <p className="text-sm font-medium text-foreground">{theme.name}</p>
                                  {theme.description && <p className="text-xs text-muted-foreground truncate">{theme.description}</p>}
                                </div>
                              ))}
                            </div>
                            <FormMessage />
                          </FormItem>
                        )} />
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </form>
        </Form>
      </div>
    </DashboardLayout>
  );
}

function RsvpQrTab({ invitationId }: { invitationId: string }) {
  const { data: rsvps = [], isLoading } = useQuery({
    queryKey: ["/api/invitations", invitationId, "rsvp"],
    queryFn: async () => {
      const res = await fetch(`/api/invitations/${invitationId}/rsvp`);
      return res.json();
    },
  });

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";

  const getQrUrl = (rsvpId: string) =>
    `${baseUrl}/checkin/${invitationId}/${rsvpId}`;

  const attendingRsvps = rsvps.filter((r: any) => r.attendance === "attending" || r.attendance === "hadir");
  const notAttending = rsvps.filter((r: any) => r.attendance === "not_attending" || r.attendance === "tidak_hadir");

  if (isLoading) return <div className="py-10 text-center text-muted-foreground">Memuat data RSVP...</div>;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ringkasan RSVP</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-2xl font-bold">{rsvps.length}</p>
              <p className="text-xs text-muted-foreground">Total RSVP</p>
            </div>
            <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
              <p className="text-2xl font-bold text-green-600">{attendingRsvps.length}</p>
              <p className="text-xs text-muted-foreground">Akan Hadir</p>
            </div>
            <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg">
              <p className="text-2xl font-bold text-red-500">{notAttending.length}</p>
              <p className="text-xs text-muted-foreground">Tidak Hadir</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {rsvps.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            <p>Belum ada tamu yang mengisi RSVP</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">QR Code per Tamu</CardTitle>
            <CardDescription>QR code untuk check-in masing-masing tamu di hari H</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {rsvps.map((rsvp: any) => {
                const qrUrl = getQrUrl(rsvp.id);
                const isAttending = rsvp.attendance === "attending" || rsvp.attendance === "hadir";
                return (
                  <div key={rsvp.id} className="border rounded-lg p-4 text-center space-y-2" data-testid={`card-rsvp-${rsvp.id}`}>
                    <div className="flex items-center justify-center">
                      <QRCodeSVG value={qrUrl} size={100} />
                    </div>
                    <p className="font-medium text-sm">{rsvp.guestName}</p>
                    {rsvp.guestCount > 1 && <p className="text-xs text-muted-foreground">{rsvp.guestCount} tamu</p>}
                    <Badge variant={isAttending ? "default" : "secondary"} className="text-xs">
                      {isAttending ? "Hadir" : "Tidak Hadir"}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
