import { useState, useEffect } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft, Save, Globe, Plus, Trash2, GripVertical, ChevronRight, Settings2,
  Eye, EyeOff, Copy, Heart, Clock, Image, Gift, Users, MessageSquare, MapPin,
  Music, Minus, Palette,
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { WeddingTheme, ThemeBlock } from "@shared/schema";

const BLOCK_TYPES = [
  { type: "cover", label: "Opening Cover", icon: Heart, desc: "Halaman pembuka undangan" },
  { type: "couple", label: "Pasangan", icon: Users, desc: "Foto & info mempelai" },
  { type: "quote", label: "Quote / Ayat", icon: MessageSquare, desc: "Kutipan pembuka" },
  { type: "countdown", label: "Countdown", icon: Clock, desc: "Timer menuju hari H" },
  { type: "events", label: "Detail Acara", icon: MapPin, desc: "Akad & resepsi" },
  { type: "gallery", label: "Galeri", icon: Image, desc: "Foto-foto kenangan" },
  { type: "rsvp", label: "RSVP", icon: Users, desc: "Form konfirmasi kehadiran" },
  { type: "messages", label: "Ucapan", icon: MessageSquare, desc: "Buku ucapan tamu" },
  { type: "gifts", label: "Hadiah Digital", icon: Gift, desc: "Transfer bank & e-wallet" },
  { type: "closing", label: "Penutup", icon: Heart, desc: "Halaman akhir undangan" },
  { type: "music", label: "Musik", icon: Music, desc: "Kontrol musik latar" },
  { type: "divider", label: "Divider", icon: Minus, desc: "Pemisah section" },
];

function BlockLibraryItem({ type, label, icon: Icon, desc, onAdd }: { type: string; label: string; icon: any; desc: string; onAdd: () => void }) {
  return (
    <div
      className="flex items-center gap-3 p-3 rounded-md border border-border hover-elevate cursor-pointer bg-card"
      onClick={onAdd}
      data-testid={`block-type-${type}`}
    >
      <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-primary" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground truncate">{desc}</p>
      </div>
      <Plus className="w-3 h-3 text-muted-foreground flex-shrink-0" />
    </div>
  );
}

function SortableBlock({ block, isSelected, onSelect, onDelete, onToggle }: {
  block: ThemeBlock;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
  const typeInfo = BLOCK_TYPES.find(t => t.type === block.blockType);
  const Icon = typeInfo?.icon || Heart;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-2 p-3 rounded-md border cursor-pointer transition-colors ${isSelected ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/40"}`}
      onClick={onSelect}
      data-testid={`canvas-block-${block.id}`}
    >
      <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded" onClick={e => e.stopPropagation()}>
        <GripVertical className="w-4 h-4 text-muted-foreground" />
      </button>
      <div className="w-6 h-6 rounded bg-primary/10 flex items-center justify-center flex-shrink-0">
        <Icon className="w-3 h-3 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-foreground truncate">{typeInfo?.label || block.blockType}</p>
      </div>
      <button
        onClick={e => { e.stopPropagation(); onToggle(); }}
        className="p-1 hover:bg-muted rounded"
        data-testid={`button-toggle-block-${block.id}`}
      >
        {block.isVisible ? <Eye className="w-3.5 h-3.5 text-muted-foreground" /> : <EyeOff className="w-3.5 h-3.5 text-muted-foreground" />}
      </button>
      <button
        onClick={e => { e.stopPropagation(); onDelete(); }}
        className="p-1 hover:bg-destructive/10 rounded"
        data-testid={`button-delete-block-${block.id}`}
      >
        <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
      </button>
    </div>
  );
}

function BlockInspector({ block, onUpdate }: { block: ThemeBlock; onUpdate: (data: Partial<ThemeBlock>) => void }) {
  const content = (block.content as any) || {};
  const style = (block.style as any) || {};

  function updateContent(key: string, val: string) {
    onUpdate({ content: { ...content, [key]: val } });
  }
  function updateStyle(key: string, val: string) {
    onUpdate({ style: { ...style, [key]: val } });
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Konten</p>
        {["heading", "subheading", "body", "buttonText", "buttonLink"].map(key => (
          <div key={key} className="mb-3">
            <label className="text-xs text-muted-foreground capitalize block mb-1">{key}</label>
            {key === "body" ? (
              <Textarea
                value={content[key] || ""}
                onChange={e => updateContent(key, e.target.value)}
                rows={2}
                placeholder={`${key}...`}
                className="text-xs"
                data-testid={`inspector-${key}`}
              />
            ) : (
              <Input
                value={content[key] || ""}
                onChange={e => updateContent(key, e.target.value)}
                placeholder={`${key}...`}
                className="text-xs h-8"
                data-testid={`inspector-${key}`}
              />
            )}
          </div>
        ))}
        <div className="mb-3">
          <label className="text-xs text-muted-foreground block mb-1">imageUrl</label>
          <Input
            value={content.imageUrl || ""}
            onChange={e => updateContent("imageUrl", e.target.value)}
            placeholder="https://..."
            className="text-xs h-8"
            data-testid="inspector-imageUrl"
          />
        </div>
      </div>

      <Separator />

      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Gaya</p>
        {[
          { key: "backgroundColor", placeholder: "#ffffff atau rgba(0,0,0,0.5)" },
          { key: "backgroundImage", placeholder: "https://..." },
          { key: "textColor", placeholder: "#333333" },
          { key: "padding", placeholder: "4rem 1rem" },
          { key: "textAlign", placeholder: "center / left / right" },
        ].map(({ key, placeholder }) => (
          <div key={key} className="mb-3">
            <label className="text-xs text-muted-foreground block mb-1">{key}</label>
            <Input
              value={style[key] || ""}
              onChange={e => updateStyle(key, e.target.value)}
              placeholder={placeholder}
              className="text-xs h-8"
              data-testid={`inspector-style-${key}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function GlobalSettingsPanel({ settings, onChange }: { settings: Record<string, any>; onChange: (key: string, val: string) => void }) {
  const fields = [
    { key: "fontHeading", label: "Font Heading", placeholder: "'Playfair Display', serif" },
    { key: "fontBody", label: "Font Body", placeholder: "Poppins, sans-serif" },
    { key: "primaryColor", label: "Warna Utama", placeholder: "#be9b7b" },
    { key: "secondaryColor", label: "Warna Sekunder", placeholder: "#d4b896" },
    { key: "accentColor", label: "Warna Aksen", placeholder: "#e8d5b7" },
    { key: "backgroundColor", label: "Warna Latar", placeholder: "#1a1008" },
    { key: "textColor", label: "Warna Teks", placeholder: "#f5f0e8" },
    { key: "borderRadius", label: "Border Radius", placeholder: "0.5rem" },
    { key: "sectionSpacing", label: "Jarak Section", placeholder: "5rem" },
  ];

  return (
    <div className="space-y-3">
      {fields.map(({ key, label, placeholder }) => (
        <div key={key}>
          <label className="text-xs text-muted-foreground block mb-1">{label}</label>
          <div className="relative">
            {(key.includes("Color") || key === "primaryColor") && settings[key] && (
              <div
                className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded border border-border"
                style={{ backgroundColor: settings[key] }}
              />
            )}
            <Input
              value={settings[key] || ""}
              onChange={e => onChange(key, e.target.value)}
              placeholder={placeholder}
              className={`text-xs h-8 ${key.includes("Color") && settings[key] ? "pl-8" : ""}`}
              data-testid={`global-setting-${key}`}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminThemeBuilder() {
  const [, paramsNew] = useRoute("/admin/themes/new");
  const [, paramsEdit] = useRoute("/admin/themes/:id");
  const themeId = paramsEdit?.id !== "new" ? paramsEdit?.id : undefined;
  const isNew = !themeId;
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [localBlocks, setLocalBlocks] = useState<ThemeBlock[]>([]);
  const [leftTab, setLeftTab] = useState<"blocks" | "global">("blocks");

  const [themeName, setThemeName] = useState("");
  const [themeSlug, setThemeSlug] = useState("");
  const [themeDesc, setThemeDesc] = useState("");
  const [themeThumbnail, setThemeThumbnail] = useState("");
  const [themeStatus, setThemeStatus] = useState("draft");
  const [globalSettings, setGlobalSettings] = useState<Record<string, any>>({
    fontHeading: "'Playfair Display', serif",
    fontBody: "Poppins, sans-serif",
    primaryColor: "#be9b7b",
    secondaryColor: "#d4b896",
    accentColor: "#e8d5b7",
    backgroundColor: "#1a1008",
    textColor: "#f5f0e8",
    borderRadius: "0.5rem",
    sectionSpacing: "5rem",
  });

  const { data: theme } = useQuery<WeddingTheme>({
    queryKey: ["/api/themes", themeId],
    queryFn: () => fetch(`/api/themes/${themeId}`).then(r => r.json()),
    enabled: !!themeId,
  });

  const { data: blocks = [] } = useQuery<ThemeBlock[]>({
    queryKey: ["/api/themes", themeId, "blocks"],
    queryFn: () => fetch(`/api/themes/${themeId}/blocks`).then(r => r.json()),
    enabled: !!themeId,
  });

  useEffect(() => {
    if (theme) {
      setThemeName(theme.name);
      setThemeSlug(theme.slug);
      setThemeDesc(theme.description || "");
      setThemeThumbnail(theme.thumbnailUrl || "");
      setThemeStatus(theme.status);
      const gs = theme.globalSettings as any;
      if (gs && Object.keys(gs).length > 0) setGlobalSettings(gs);
    }
  }, [theme]);

  useEffect(() => {
    setLocalBlocks(blocks);
  }, [blocks]);

  const createTheme = useMutation({
    mutationFn: () => apiRequest("POST", "/api/themes", {
      name: themeName, slug: themeSlug, description: themeDesc,
      thumbnailUrl: themeThumbnail, status: themeStatus, globalSettings,
    }).then(r => r.json()),
    onSuccess: (newTheme) => {
      qc.invalidateQueries({ queryKey: ["/api/themes"] });
      toast({ title: "Tema dibuat!" });
      navigate(`/admin/themes/${newTheme.id}`);
    },
    onError: (err: Error) => toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  });

  const updateTheme = useMutation({
    mutationFn: () => apiRequest("PUT", `/api/themes/${themeId}`, {
      name: themeName, description: themeDesc,
      thumbnailUrl: themeThumbnail, status: themeStatus, globalSettings,
    }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/themes"] });
      qc.invalidateQueries({ queryKey: ["/api/themes", themeId] });
      toast({ title: "Tema disimpan!" });
    },
    onError: (err: Error) => toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  });

  const addBlock = useMutation({
    mutationFn: (blockType: string) => apiRequest("POST", `/api/themes/${themeId}/blocks`, {
      blockType,
      content: {},
      style: {},
      isVisible: true,
    }).then(r => r.json()),
    onSuccess: (block) => {
      qc.invalidateQueries({ queryKey: ["/api/themes", themeId, "blocks"] });
      setSelectedBlockId(block.id);
      toast({ title: "Blok ditambahkan" });
    },
  });

  const updateBlock = useMutation({
    mutationFn: ({ blockId, data }: { blockId: string; data: Partial<ThemeBlock> }) =>
      apiRequest("PUT", `/api/themes/${themeId}/blocks/${blockId}`, data).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/themes", themeId, "blocks"] });
    },
  });

  const deleteBlock = useMutation({
    mutationFn: (blockId: string) => apiRequest("DELETE", `/api/themes/${themeId}/blocks/${blockId}`).then(r => r.json()),
    onSuccess: (_, blockId) => {
      qc.invalidateQueries({ queryKey: ["/api/themes", themeId, "blocks"] });
      if (selectedBlockId === blockId) setSelectedBlockId(null);
      toast({ title: "Blok dihapus" });
    },
  });

  const reorderBlocks = useMutation({
    mutationFn: (blockIds: string[]) => apiRequest("POST", `/api/themes/${themeId}/blocks/reorder`, { blockIds }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/themes", themeId, "blocks"] });
    },
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = localBlocks.findIndex(b => b.id === active.id);
      const newIndex = localBlocks.findIndex(b => b.id === over.id);
      const newOrder = arrayMove(localBlocks, oldIndex, newIndex);
      setLocalBlocks(newOrder);
      reorderBlocks.mutate(newOrder.map(b => b.id));
    }
  }

  function handleUpdateBlock(blockId: string, data: Partial<ThemeBlock>) {
    setLocalBlocks(prev => prev.map(b => b.id === blockId ? { ...b, ...data } : b));
    updateBlock.mutate({ blockId, data });
  }

  function handleGlobalSettingChange(key: string, val: string) {
    setGlobalSettings(prev => ({ ...prev, [key]: val }));
  }

  const selectedBlock = localBlocks.find(b => b.id === selectedBlockId) || null;

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Top Bar */}
      <header className="flex items-center gap-3 px-4 h-14 border-b border-border flex-shrink-0 bg-background">
        <Link href="/admin/themes">
          <Button variant="ghost" size="sm" className="gap-1">
            <ArrowLeft className="w-4 h-4" /> Kembali
          </Button>
        </Link>
        <div className="w-px h-5 bg-border" />
        <div className="flex-1 flex items-center gap-3">
          <Input
            value={themeName}
            onChange={e => setThemeName(e.target.value)}
            placeholder="Nama tema..."
            className="h-8 w-48 text-sm"
            data-testid="input-theme-name"
          />
          {!isNew && (
            <Badge variant={themeStatus === "published" ? "default" : "secondary"}>
              {themeStatus === "published" ? "Aktif" : "Draft"}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!isNew && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setThemeStatus(prev => prev === "published" ? "draft" : "published");
                updateTheme.mutate();
              }}
              data-testid="button-toggle-theme-status"
            >
              {themeStatus === "published" ? <><Lock className="w-3.5 h-3.5 mr-1" />Nonaktifkan</> : <><Globe className="w-3.5 h-3.5 mr-1" />Publish</>}
            </Button>
          )}
          <Button
            size="sm"
            onClick={() => isNew ? createTheme.mutate() : updateTheme.mutate()}
            disabled={createTheme.isPending || updateTheme.isPending || !themeName}
            data-testid="button-save-theme"
            className="gap-1"
          >
            <Save className="w-3.5 h-3.5" />
            {isNew ? "Buat Tema" : "Simpan"}
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel */}
        <div className="w-64 flex-shrink-0 border-r border-border flex flex-col bg-sidebar">
          <Tabs value={leftTab} onValueChange={v => setLeftTab(v as any)} className="flex flex-col h-full">
            <TabsList className="w-full rounded-none border-b border-border h-10 bg-transparent">
              <TabsTrigger value="blocks" className="flex-1 text-xs" data-testid="tab-block-library">Blok</TabsTrigger>
              <TabsTrigger value="global" className="flex-1 text-xs" data-testid="tab-global-settings">Global</TabsTrigger>
            </TabsList>

            <TabsContent value="blocks" className="flex-1 overflow-hidden m-0">
              <ScrollArea className="h-full">
                <div className="p-3 space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Library Blok</p>
                  {isNew ? (
                    <p className="text-xs text-muted-foreground p-2">Simpan tema terlebih dahulu untuk menambah blok.</p>
                  ) : (
                    BLOCK_TYPES.map(bt => (
                      <BlockLibraryItem
                        key={bt.type}
                        {...bt}
                        onAdd={() => addBlock.mutate(bt.type)}
                      />
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="global" className="flex-1 overflow-hidden m-0">
              <ScrollArea className="h-full">
                <div className="p-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">Pengaturan Global</p>

                  <div className="space-y-3 mb-4">
                    <div>
                      <label className="text-xs text-muted-foreground block mb-1">Deskripsi Tema</label>
                      <Textarea
                        value={themeDesc}
                        onChange={e => setThemeDesc(e.target.value)}
                        placeholder="Deskripsi tema..."
                        rows={2}
                        className="text-xs resize-none"
                        data-testid="input-theme-desc"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground block mb-1">Thumbnail URL</label>
                      <Input
                        value={themeThumbnail}
                        onChange={e => setThemeThumbnail(e.target.value)}
                        placeholder="https://..."
                        className="text-xs h-8"
                        data-testid="input-theme-thumbnail"
                      />
                    </div>
                  </div>

                  <Separator className="mb-4" />

                  <GlobalSettingsPanel settings={globalSettings} onChange={handleGlobalSettingChange} />
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>

        {/* Canvas */}
        <div className="flex-1 overflow-hidden bg-muted/20 flex flex-col">
          <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-background/80 backdrop-blur-sm flex-shrink-0">
            <p className="text-xs text-muted-foreground font-medium">
              Canvas · {localBlocks.length} blok
            </p>
            <p className="text-xs text-muted-foreground">Drag untuk mengatur urutan</p>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4">
              {isNew ? (
                <div className="text-center py-20">
                  <Palette className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                  <p className="text-muted-foreground text-sm mb-2">Simpan tema terlebih dahulu</p>
                  <p className="text-xs text-muted-foreground">Lalu tambahkan blok dari panel kiri</p>
                </div>
              ) : localBlocks.length === 0 ? (
                <div className="text-center py-20">
                  <Plus className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                  <p className="text-muted-foreground text-sm mb-2">Canvas kosong</p>
                  <p className="text-xs text-muted-foreground">Klik blok di panel kiri untuk menambahkan</p>
                </div>
              ) : (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                  <SortableContext items={localBlocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
                    <div className="space-y-2">
                      {localBlocks.map(block => (
                        <SortableBlock
                          key={block.id}
                          block={block}
                          isSelected={selectedBlockId === block.id}
                          onSelect={() => setSelectedBlockId(selectedBlockId === block.id ? null : block.id)}
                          onDelete={() => deleteBlock.mutate(block.id)}
                          onToggle={() => handleUpdateBlock(block.id, { isVisible: !block.isVisible })}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Right Inspector */}
        <div className="w-64 flex-shrink-0 border-l border-border bg-sidebar flex flex-col">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-border flex-shrink-0">
            <Settings2 className="w-4 h-4 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">
              {selectedBlock ? BLOCK_TYPES.find(t => t.type === selectedBlock.blockType)?.label || selectedBlock.blockType : "Inspector"}
            </p>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-3">
              {selectedBlock ? (
                <BlockInspector
                  block={selectedBlock}
                  onUpdate={(data) => handleUpdateBlock(selectedBlock.id, data)}
                />
              ) : (
                <div className="text-center py-12">
                  <Settings2 className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-xs text-muted-foreground">Pilih blok di canvas</p>
                  <p className="text-xs text-muted-foreground mt-1">untuk mengedit konten & gaya</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
