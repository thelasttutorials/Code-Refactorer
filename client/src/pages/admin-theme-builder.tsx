import { useState, useEffect, useRef, useCallback } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor,
  useSensor, useSensors, DragEndEvent, DragOverlay, DragStartEvent,
} from "@dnd-kit/core";
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates,
  verticalListSortingStrategy, useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft, Save, Globe, Lock, Plus, Trash2, GripVertical, Settings2,
  Eye, EyeOff, Copy, Heart, Clock, Image, Gift, Users, MessageSquare, MapPin,
  Music, Minus, Palette, Search, Monitor, Tablet, Smartphone,
  CheckCircle2, Loader2, AlertCircle, Columns2, LayoutGrid, Type, Zap, Quote,
  CalendarCheck, Layers, Star, X,
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { WeddingTheme, ThemeBlock } from "@shared/schema";

// ─── TYPES ──────────────────────────────────────────────────────────────────

type FieldType = "text" | "textarea" | "color" | "select" | "url" | "number";

type FieldSpec = {
  key: string;
  label: string;
  group: "content" | "style";
  type: FieldType;
  placeholder?: string;
  options?: { value: string; label: string }[];
};

type BlockDef = {
  type: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  desc: string;
  accentClass: string;
};

type BlockCategory = { label: string; items: BlockDef[] };

type DeviceView = "desktop" | "tablet" | "mobile";
type SaveState = "saved" | "saving" | "unsaved";

// ─── BLOCK CATALOG ───────────────────────────────────────────────────────────

const BLOCK_CATALOG: BlockCategory[] = [
  {
    label: "Halaman",
    items: [
      { type: "cover", label: "Opening Cover", icon: Star, desc: "Halaman pembuka animasi", accentClass: "bg-rose-500/15 text-rose-600 dark:text-rose-400" },
      { type: "closing", label: "Penutup", icon: Heart, desc: "Halaman akhir undangan", accentClass: "bg-rose-500/15 text-rose-600 dark:text-rose-400" },
      { type: "divider", label: "Separator Dekoratif", icon: Minus, desc: "Garis/ornamen pemisah section", accentClass: "bg-slate-500/15 text-slate-500" },
    ],
  },
  {
    label: "Konten",
    items: [
      { type: "text", label: "Blok Teks", icon: Type, desc: "Judul & paragraf bebas", accentClass: "bg-blue-500/15 text-blue-600 dark:text-blue-400" },
      { type: "image", label: "Gambar", icon: Image, desc: "Gambar tunggal full-width", accentClass: "bg-violet-500/15 text-violet-600 dark:text-violet-400" },
      { type: "two-column", label: "Dua Kolom", icon: Columns2, desc: "Teks & gambar berdampingan", accentClass: "bg-violet-500/15 text-violet-600 dark:text-violet-400" },
      { type: "gallery", label: "Galeri Grid", icon: LayoutGrid, desc: "Grid foto-foto kenangan", accentClass: "bg-violet-500/15 text-violet-600 dark:text-violet-400" },
      { type: "quote", label: "Quote / Ayat", icon: Quote, desc: "Kutipan atau ayat suci", accentClass: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
      { type: "cta", label: "Call to Action", icon: Zap, desc: "Tombol ajakan bertindak", accentClass: "bg-green-500/15 text-green-600 dark:text-green-400" },
    ],
  },
  {
    label: "Interaktif",
    items: [
      { type: "couple", label: "Pasangan", icon: Users, desc: "Profil & foto mempelai", accentClass: "bg-pink-500/15 text-pink-600 dark:text-pink-400" },
      { type: "events", label: "Detail Acara", icon: MapPin, desc: "Jadwal akad & resepsi", accentClass: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400" },
      { type: "countdown", label: "Countdown", icon: Clock, desc: "Timer menuju hari H", accentClass: "bg-orange-500/15 text-orange-600 dark:text-orange-400" },
      { type: "rsvp", label: "Form RSVP", icon: CalendarCheck, desc: "Konfirmasi kehadiran tamu", accentClass: "bg-green-500/15 text-green-600 dark:text-green-400" },
      { type: "messages", label: "Ucapan Tamu", icon: MessageSquare, desc: "Buku ucapan & doa", accentClass: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400" },
      { type: "gifts", label: "Hadiah Digital", icon: Gift, desc: "Rekening & e-wallet", accentClass: "bg-yellow-500/15 text-yellow-600 dark:text-yellow-400" },
      { type: "music", label: "Musik Latar", icon: Music, desc: "Audio player tersembunyi", accentClass: "bg-teal-500/15 text-teal-600 dark:text-teal-400" },
    ],
  },
];

// ─── BLOCK FIELDS ────────────────────────────────────────────────────────────

const ALIGN_OPTIONS = [
  { value: "left", label: "Kiri" },
  { value: "center", label: "Tengah" },
  { value: "right", label: "Kanan" },
];
const FIT_OPTIONS = [
  { value: "cover", label: "Cover" },
  { value: "contain", label: "Contain" },
  { value: "fill", label: "Fill" },
];

const BLOCK_FIELDS: Record<string, FieldSpec[]> = {
  text: [
    { key: "heading", label: "Judul", group: "content", type: "text", placeholder: "Judul section..." },
    { key: "subheading", label: "Sub-judul", group: "content", type: "text", placeholder: "Sub-judul..." },
    { key: "body", label: "Paragraf", group: "content", type: "textarea", placeholder: "Tulis teks di sini..." },
    { key: "textAlign", label: "Rata Teks", group: "style", type: "select", options: ALIGN_OPTIONS },
    { key: "backgroundColor", label: "Warna Latar", group: "style", type: "color" },
    { key: "backgroundImage", label: "Gambar Latar (URL)", group: "style", type: "url", placeholder: "https://..." },
    { key: "textColor", label: "Warna Teks", group: "style", type: "color" },
    { key: "padding", label: "Padding", group: "style", type: "text", placeholder: "4rem 1.5rem" },
  ],
  image: [
    { key: "imageUrl", label: "URL Gambar", group: "content", type: "url", placeholder: "https://..." },
    { key: "altText", label: "Alt Text", group: "content", type: "text", placeholder: "Deskripsi gambar" },
    { key: "caption", label: "Caption", group: "content", type: "text", placeholder: "Keterangan foto..." },
    { key: "height", label: "Tinggi", group: "style", type: "text", placeholder: "400px / 50vh" },
    { key: "objectFit", label: "Object Fit", group: "style", type: "select", options: FIT_OPTIONS },
    { key: "borderRadius", label: "Border Radius", group: "style", type: "text", placeholder: "0 / 1rem" },
    { key: "backgroundColor", label: "Warna Latar", group: "style", type: "color" },
    { key: "padding", label: "Padding", group: "style", type: "text", placeholder: "0 / 2rem" },
  ],
  "two-column": [
    { key: "heading", label: "Judul", group: "content", type: "text", placeholder: "Judul section..." },
    { key: "body", label: "Teks Kolom Kiri", group: "content", type: "textarea", placeholder: "Konten teks..." },
    { key: "imageUrl", label: "URL Gambar (Kanan)", group: "content", type: "url", placeholder: "https://..." },
    { key: "imageAlt", label: "Alt Gambar", group: "content", type: "text" },
    { key: "reversed", label: "Balik Posisi", group: "style", type: "select", options: [{ value: "false", label: "Teks Kiri, Gambar Kanan" }, { value: "true", label: "Gambar Kiri, Teks Kanan" }] },
    { key: "backgroundColor", label: "Warna Latar", group: "style", type: "color" },
    { key: "textColor", label: "Warna Teks", group: "style", type: "color" },
    { key: "gap", label: "Jarak Kolom", group: "style", type: "text", placeholder: "2rem" },
    { key: "padding", label: "Padding Section", group: "style", type: "text", placeholder: "4rem 1.5rem" },
  ],
  gallery: [
    { key: "heading", label: "Judul Section", group: "content", type: "text", placeholder: "Galeri Kenangan" },
    { key: "subheading", label: "Sub-judul", group: "content", type: "text" },
    { key: "columns", label: "Jumlah Kolom", group: "style", type: "select", options: [{ value: "2", label: "2 Kolom" }, { value: "3", label: "3 Kolom" }, { value: "4", label: "4 Kolom" }] },
    { key: "gap", label: "Jarak Foto", group: "style", type: "text", placeholder: "0.5rem" },
    { key: "borderRadius", label: "Radius Foto", group: "style", type: "text", placeholder: "0 / 0.5rem" },
    { key: "backgroundColor", label: "Warna Latar", group: "style", type: "color" },
    { key: "padding", label: "Padding", group: "style", type: "text", placeholder: "4rem 1.5rem" },
  ],
  quote: [
    { key: "heading", label: "Teks Quote", group: "content", type: "textarea", placeholder: "Dan di antara tanda-tanda kekuasaan-Nya..." },
    { key: "subheading", label: "Sumber / Referensi", group: "content", type: "text", placeholder: "QS. Ar-Rum: 21" },
    { key: "textAlign", label: "Rata Teks", group: "style", type: "select", options: ALIGN_OPTIONS },
    { key: "backgroundColor", label: "Warna Latar", group: "style", type: "color" },
    { key: "backgroundImage", label: "Gambar Latar (URL)", group: "style", type: "url", placeholder: "https://..." },
    { key: "textColor", label: "Warna Teks", group: "style", type: "color" },
    { key: "accentColor", label: "Warna Aksen (garis)", group: "style", type: "color" },
    { key: "padding", label: "Padding", group: "style", type: "text", placeholder: "5rem 2rem" },
  ],
  divider: [
    { key: "style", label: "Gaya Separator", group: "content", type: "select", options: [{ value: "line", label: "Garis Tipis" }, { value: "double", label: "Garis Ganda" }, { value: "dots", label: "Titik-titik" }, { value: "ornament", label: "Ornamen (❧)" }, { value: "wave", label: "Gelombang (~)" }] },
    { key: "color", label: "Warna Garis", group: "style", type: "color" },
    { key: "backgroundColor", label: "Warna Latar", group: "style", type: "color" },
    { key: "height", label: "Tinggi Area", group: "style", type: "text", placeholder: "3rem" },
  ],
  cta: [
    { key: "heading", label: "Judul", group: "content", type: "text", placeholder: "Harap Konfirmasi Kehadiranmu" },
    { key: "body", label: "Deskripsi", group: "content", type: "textarea", placeholder: "Kehadiran Anda sangat berarti bagi kami..." },
    { key: "buttonText", label: "Teks Tombol", group: "content", type: "text", placeholder: "Konfirmasi Sekarang" },
    { key: "buttonLink", label: "Link Tombol", group: "content", type: "text", placeholder: "#rsvp" },
    { key: "textAlign", label: "Rata Teks", group: "style", type: "select", options: ALIGN_OPTIONS },
    { key: "backgroundColor", label: "Warna Latar", group: "style", type: "color" },
    { key: "backgroundImage", label: "Gambar Latar (URL)", group: "style", type: "url", placeholder: "https://..." },
    { key: "textColor", label: "Warna Teks", group: "style", type: "color" },
    { key: "buttonColor", label: "Warna Tombol", group: "style", type: "color" },
    { key: "buttonTextColor", label: "Warna Teks Tombol", group: "style", type: "color" },
    { key: "padding", label: "Padding", group: "style", type: "text", placeholder: "5rem 1.5rem" },
  ],
  cover: [
    { key: "heading", label: "Baris Atas (Bismillah)", group: "content", type: "text", placeholder: "Bismillahirrahmanirrahim" },
    { key: "subheading", label: "Nama Pengantin", group: "content", type: "text", placeholder: "Reza & Alya" },
    { key: "body", label: "Teks Undangan", group: "content", type: "textarea", placeholder: "Mengundang kehadiran Bapak/Ibu/Sdr/i..." },
    { key: "buttonText", label: "Teks Tombol Buka", group: "content", type: "text", placeholder: "Buka Undangan" },
    { key: "imageUrl", label: "URL Foto Cover", group: "content", type: "url", placeholder: "https://..." },
    { key: "backgroundImage", label: "URL Gambar Latar", group: "style", type: "url", placeholder: "https://..." },
    { key: "backgroundColor", label: "Warna Latar", group: "style", type: "color" },
    { key: "textColor", label: "Warna Teks", group: "style", type: "color" },
    { key: "overlayOpacity", label: "Opacity Overlay (0–1)", group: "style", type: "text", placeholder: "0.5" },
  ],
  countdown: [
    { key: "heading", label: "Judul Section", group: "content", type: "text", placeholder: "Menghitung Hari..." },
    { key: "targetDate", label: "Tanggal Target", group: "content", type: "text", placeholder: "12 Juni 2025" },
    { key: "labelDays", label: "Label Hari", group: "content", type: "text", placeholder: "Hari" },
    { key: "labelHours", label: "Label Jam", group: "content", type: "text", placeholder: "Jam" },
    { key: "labelMinutes", label: "Label Menit", group: "content", type: "text", placeholder: "Menit" },
    { key: "labelSeconds", label: "Label Detik", group: "content", type: "text", placeholder: "Detik" },
    { key: "backgroundColor", label: "Warna Latar", group: "style", type: "color" },
    { key: "backgroundImage", label: "Gambar Latar (URL)", group: "style", type: "url" },
    { key: "textColor", label: "Warna Teks", group: "style", type: "color" },
    { key: "accentColor", label: "Warna Angka", group: "style", type: "color" },
    { key: "padding", label: "Padding", group: "style", type: "text", placeholder: "5rem 1.5rem" },
  ],
  couple: [
    { key: "heading", label: "Judul Section", group: "content", type: "text", placeholder: "Mempelai" },
    { key: "brideLabel", label: "Label Pengantin Wanita", group: "content", type: "text", placeholder: "Pengantin Wanita" },
    { key: "groomLabel", label: "Label Pengantin Pria", group: "content", type: "text", placeholder: "Pengantin Pria" },
    { key: "bodyBride", label: "Bio Pengantin Wanita", group: "content", type: "textarea" },
    { key: "bodyGroom", label: "Bio Pengantin Pria", group: "content", type: "textarea" },
    { key: "backgroundColor", label: "Warna Latar", group: "style", type: "color" },
    { key: "backgroundImage", label: "Gambar Latar (URL)", group: "style", type: "url" },
    { key: "textColor", label: "Warna Teks", group: "style", type: "color" },
    { key: "padding", label: "Padding", group: "style", type: "text", placeholder: "5rem 1.5rem" },
  ],
  events: [
    { key: "heading", label: "Judul Section", group: "content", type: "text", placeholder: "Waktu & Tempat" },
    { key: "akadLabel", label: "Label Akad", group: "content", type: "text", placeholder: "Akad Nikah" },
    { key: "receptionLabel", label: "Label Resepsi", group: "content", type: "text", placeholder: "Resepsi Pernikahan" },
    { key: "showMapsButton", label: "Tampilkan Tombol Maps", group: "content", type: "select", options: [{ value: "true", label: "Ya" }, { value: "false", label: "Tidak" }] },
    { key: "backgroundColor", label: "Warna Latar", group: "style", type: "color" },
    { key: "backgroundImage", label: "Gambar Latar (URL)", group: "style", type: "url" },
    { key: "textColor", label: "Warna Teks", group: "style", type: "color" },
    { key: "cardBackground", label: "Warna Kartu", group: "style", type: "color" },
    { key: "padding", label: "Padding", group: "style", type: "text", placeholder: "5rem 1.5rem" },
  ],
  rsvp: [
    { key: "heading", label: "Judul Section", group: "content", type: "text", placeholder: "Konfirmasi Kehadiran" },
    { key: "subheading", label: "Sub-judul / Instruksi", group: "content", type: "textarea" },
    { key: "maxGuests", label: "Maks. Jumlah Tamu", group: "content", type: "number" },
    { key: "labelName", label: "Label Nama", group: "content", type: "text", placeholder: "Nama Anda" },
    { key: "labelAttend", label: "Label Kehadiran", group: "content", type: "text", placeholder: "Apakah Anda hadir?" },
    { key: "backgroundColor", label: "Warna Latar", group: "style", type: "color" },
    { key: "backgroundImage", label: "Gambar Latar (URL)", group: "style", type: "url" },
    { key: "textColor", label: "Warna Teks", group: "style", type: "color" },
    { key: "formBackground", label: "Warna Latar Form", group: "style", type: "color" },
    { key: "padding", label: "Padding", group: "style", type: "text", placeholder: "5rem 1.5rem" },
  ],
  messages: [
    { key: "heading", label: "Judul Section", group: "content", type: "text", placeholder: "Ucapan & Doa" },
    { key: "subheading", label: "Sub-judul", group: "content", type: "text" },
    { key: "placeholderText", label: "Placeholder Input Pesan", group: "content", type: "text", placeholder: "Tulis ucapan & doa tulus..." },
    { key: "backgroundColor", label: "Warna Latar", group: "style", type: "color" },
    { key: "backgroundImage", label: "Gambar Latar (URL)", group: "style", type: "url" },
    { key: "textColor", label: "Warna Teks", group: "style", type: "color" },
    { key: "cardBackground", label: "Warna Kartu Pesan", group: "style", type: "color" },
    { key: "padding", label: "Padding", group: "style", type: "text", placeholder: "5rem 1.5rem" },
  ],
  gifts: [
    { key: "heading", label: "Judul Section", group: "content", type: "text", placeholder: "Hadiah Pernikahan" },
    { key: "subheading", label: "Sub-judul / Instruksi", group: "content", type: "textarea", placeholder: "Doa restu Anda adalah hadiah terbesar..." },
    { key: "backgroundColor", label: "Warna Latar", group: "style", type: "color" },
    { key: "backgroundImage", label: "Gambar Latar (URL)", group: "style", type: "url" },
    { key: "textColor", label: "Warna Teks", group: "style", type: "color" },
    { key: "cardBackground", label: "Warna Kartu Bank", group: "style", type: "color" },
    { key: "padding", label: "Padding", group: "style", type: "text", placeholder: "5rem 1.5rem" },
  ],
  closing: [
    { key: "heading", label: "Judul Penutup", group: "content", type: "text", placeholder: "Terima Kasih" },
    { key: "body", label: "Teks Penutup", group: "content", type: "textarea", placeholder: "Merupakan suatu kehormatan dan kebahagiaan..." },
    { key: "signature", label: "Nama Pengirim", group: "content", type: "text", placeholder: "Reza & Alya" },
    { key: "imageUrl", label: "URL Foto Penutup", group: "content", type: "url", placeholder: "https://..." },
    { key: "backgroundColor", label: "Warna Latar", group: "style", type: "color" },
    { key: "backgroundImage", label: "Gambar Latar (URL)", group: "style", type: "url" },
    { key: "textColor", label: "Warna Teks", group: "style", type: "color" },
    { key: "padding", label: "Padding", group: "style", type: "text", placeholder: "5rem 1.5rem" },
  ],
  music: [
    { key: "musicUrl", label: "URL Musik (MP3/OGG)", group: "content", type: "url", placeholder: "https://..." },
    { key: "autoplay", label: "Autoplay", group: "content", type: "select", options: [{ value: "true", label: "Ya (setelah interaksi)" }, { value: "false", label: "Manual" }] },
    { key: "loop", label: "Loop", group: "content", type: "select", options: [{ value: "true", label: "Ya" }, { value: "false", label: "Tidak" }] },
    { key: "buttonPosition", label: "Posisi Tombol", group: "style", type: "select", options: [{ value: "bottom-right", label: "Kanan Bawah" }, { value: "bottom-left", label: "Kiri Bawah" }, { value: "top-right", label: "Kanan Atas" }] },
    { key: "buttonColor", label: "Warna Tombol", group: "style", type: "color" },
  ],
};

const DEFAULT_FIELDS: FieldSpec[] = [
  { key: "heading", label: "Judul", group: "content", type: "text" },
  { key: "subheading", label: "Sub-judul", group: "content", type: "text" },
  { key: "body", label: "Teks", group: "content", type: "textarea" },
  { key: "imageUrl", label: "URL Gambar", group: "content", type: "url" },
  { key: "backgroundColor", label: "Warna Latar", group: "style", type: "color" },
  { key: "textColor", label: "Warna Teks", group: "style", type: "color" },
  { key: "padding", label: "Padding", group: "style", type: "text", placeholder: "4rem 1rem" },
];

function getBlockDef(type: string): BlockDef | undefined {
  for (const cat of BLOCK_CATALOG) {
    const found = cat.items.find(i => i.type === type);
    if (found) return found;
  }
  return undefined;
}

function getBlockFields(type: string): FieldSpec[] {
  return BLOCK_FIELDS[type] || DEFAULT_FIELDS;
}

// ─── FIELD COMPONENTS ────────────────────────────────────────────────────────

function ColorField({ value, onChange, testId }: { value: string; onChange: (v: string) => void; testId?: string }) {
  const colorVal = value?.startsWith("#") ? value : "#888888";
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={colorVal}
        onChange={e => onChange(e.target.value)}
        className="w-8 h-8 rounded-md border border-border cursor-pointer flex-shrink-0 p-0.5 bg-transparent"
        data-testid={testId ? `${testId}-picker` : undefined}
      />
      <Input
        value={value || ""}
        onChange={e => onChange(e.target.value)}
        placeholder="#rrggbb"
        className="text-xs h-8 flex-1 font-mono"
        data-testid={testId}
      />
    </div>
  );
}

function FieldRenderer({ spec, source, onChange }: {
  spec: FieldSpec;
  source: Record<string, any>;
  onChange: (key: string, val: string) => void;
}) {
  const value = source[spec.key] ?? "";
  const tid = `inspector-${spec.group}-${spec.key}`;

  if (spec.type === "color") {
    return <ColorField value={value} onChange={v => onChange(spec.key, v)} testId={tid} />;
  }
  if (spec.type === "textarea") {
    return (
      <Textarea
        value={value}
        onChange={e => onChange(spec.key, e.target.value)}
        placeholder={spec.placeholder}
        rows={3}
        className="text-xs resize-none"
        data-testid={tid}
      />
    );
  }
  if (spec.type === "select" && spec.options) {
    return (
      <Select value={value || ""} onValueChange={v => onChange(spec.key, v)}>
        <SelectTrigger className="h-8 text-xs" data-testid={tid}>
          <SelectValue placeholder="Pilih..." />
        </SelectTrigger>
        <SelectContent>
          {spec.options.map(opt => (
            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }
  return (
    <Input
      value={value}
      onChange={e => onChange(spec.key, e.target.value)}
      placeholder={spec.placeholder}
      type={spec.type === "number" ? "number" : "text"}
      className="text-xs h-8"
      data-testid={tid}
    />
  );
}

// ─── BLOCK LIBRARY PANEL ─────────────────────────────────────────────────────

function BlockLibraryPanel({ onAdd, disabled }: { onAdd: (type: string) => void; disabled: boolean }) {
  const [search, setSearch] = useState("");

  const filtered = search.trim()
    ? BLOCK_CATALOG.map(cat => ({
        ...cat,
        items: cat.items.filter(item =>
          item.label.toLowerCase().includes(search.toLowerCase()) ||
          item.desc.toLowerCase().includes(search.toLowerCase())
        ),
      })).filter(cat => cat.items.length > 0)
    : BLOCK_CATALOG;

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 pt-3 pb-2 flex-shrink-0">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari blok..."
            className="pl-8 h-8 text-xs"
            data-testid="input-block-search"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2">
              <X className="w-3 h-3 text-muted-foreground" />
            </button>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="px-3 pb-4 space-y-4">
          {filtered.map(cat => (
            <div key={cat.label}>
              <p className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest mb-2 px-0.5">
                {cat.label}
              </p>
              <div className="space-y-1">
                {cat.items.map(item => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.type}
                      onClick={() => !disabled && onAdd(item.type)}
                      disabled={disabled}
                      className="w-full flex items-center gap-2.5 p-2.5 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 text-left transition-all disabled:opacity-40 disabled:cursor-not-allowed group"
                      data-testid={`block-type-${item.type}`}
                    >
                      <div className={`w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0 ${item.accentClass}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold text-foreground leading-none">{item.label}</p>
                        <p className="text-[10px] text-muted-foreground truncate mt-0.5 leading-none">{item.desc}</p>
                      </div>
                      <Plus className="w-3 h-3 text-primary opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-6">Blok tidak ditemukan</p>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

// ─── SORTABLE BLOCK CARD ─────────────────────────────────────────────────────

function SortableBlockCard({ block, isSelected, onSelect, onDuplicate, onDelete, onToggle }: {
  block: ThemeBlock;
  isSelected: boolean;
  onSelect: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
    transition: { duration: 200, easing: "ease" },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
    zIndex: isDragging ? 50 : undefined,
  };

  const def = getBlockDef(block.blockType);
  const Icon = def?.icon || Layers;
  const content = (block.content as Record<string, any>) || {};
  const preview = content.heading || content.body || content.subheading || content.signature || "";

  const accentColorMap: Record<string, string> = {
    "text-rose": "border-rose-400/60",
    "text-blue": "border-blue-400/60",
    "text-violet": "border-violet-400/60",
    "text-amber": "border-amber-400/60",
    "text-green": "border-green-400/60",
    "text-pink": "border-pink-400/60",
    "text-cyan": "border-cyan-400/60",
    "text-orange": "border-orange-400/60",
    "text-indigo": "border-indigo-400/60",
    "text-yellow": "border-yellow-400/60",
    "text-teal": "border-teal-400/60",
    "text-slate": "border-slate-400/60",
  };
  const colorKey = Object.keys(accentColorMap).find(k => def?.accentClass?.includes(k)) || "text-slate";
  const accentBorder = isSelected ? "border-primary ring-1 ring-primary/30" : accentColorMap[colorKey];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative rounded-xl border-2 transition-all cursor-pointer bg-card
        ${isSelected ? "border-primary ring-2 ring-primary/20 shadow-md" : `border-border hover:${accentBorder} hover:shadow-sm`}
        ${!block.isVisible ? "opacity-50" : ""}
      `}
      onClick={onSelect}
      data-testid={`canvas-block-${block.id}`}
    >
      <div className="flex items-center gap-2 px-2 py-2.5">
        {/* Drag handle */}
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-muted/80 flex-shrink-0 opacity-30 group-hover:opacity-70 transition-opacity touch-none"
          onClick={e => e.stopPropagation()}
          data-testid={`button-drag-${block.id}`}
          title="Drag untuk memindah"
        >
          <GripVertical className="w-3.5 h-3.5 text-muted-foreground" />
        </button>

        {/* Icon */}
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${def?.accentClass || "bg-primary/10 text-primary"}`}>
          <Icon className="w-3.5 h-3.5" />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-semibold text-foreground leading-none">{def?.label || block.blockType}</p>
          {preview ? (
            <p className="text-[10px] text-muted-foreground truncate mt-0.5 leading-none max-w-[120px]">
              {preview.slice(0, 28)}{preview.length > 28 ? "…" : ""}
            </p>
          ) : (
            <p className="text-[10px] text-muted-foreground/50 italic mt-0.5 leading-none">kosong</p>
          )}
        </div>

        {/* Action buttons - revealed on hover */}
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={e => { e.stopPropagation(); onToggle(); }}
                className="p-1 rounded hover:bg-muted"
                data-testid={`button-toggle-block-${block.id}`}
              >
                {block.isVisible
                  ? <Eye className="w-3 h-3 text-muted-foreground" />
                  : <EyeOff className="w-3 h-3 text-muted-foreground" />}
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">{block.isVisible ? "Sembunyikan" : "Tampilkan"}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={e => { e.stopPropagation(); onDuplicate(); }}
                className="p-1 rounded hover:bg-muted"
                data-testid={`button-duplicate-block-${block.id}`}
              >
                <Copy className="w-3 h-3 text-muted-foreground" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">Duplikasi</TooltipContent>
          </Tooltip>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                onClick={e => e.stopPropagation()}
                className="p-1 rounded hover:bg-destructive/10"
                data-testid={`button-delete-block-${block.id}`}
              >
                <Trash2 className="w-3 h-3 text-muted-foreground" />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Hapus blok ini?</AlertDialogTitle>
                <AlertDialogDescription>Blok "{def?.label || block.blockType}" akan dihapus permanen dari tema.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Batal</AlertDialogCancel>
                <AlertDialogAction onClick={onDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Hapus</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Selected indicator dot */}
      {isSelected && (
        <div className="absolute right-1 top-1 w-1.5 h-1.5 rounded-full bg-primary" />
      )}
    </div>
  );
}

// ─── INSPECTOR PANEL ─────────────────────────────────────────────────────────

function InspectorPanel({ block, onUpdate }: {
  block: ThemeBlock;
  onUpdate: (data: Partial<ThemeBlock>) => void;
}) {
  const fields = getBlockFields(block.blockType);
  const contentFields = fields.filter(f => f.group === "content");
  const styleFields = fields.filter(f => f.group === "style");

  const content = (block.content as Record<string, any>) || {};
  const style = (block.style as Record<string, any>) || {};

  function updateContent(key: string, val: string) {
    onUpdate({ content: { ...content, [key]: val } });
  }
  function updateStyle(key: string, val: string) {
    onUpdate({ style: { ...style, [key]: val } });
  }

  return (
    <Tabs defaultValue="content" className="h-full flex flex-col">
      <TabsList className="w-full h-8 grid grid-cols-2 mx-0 rounded-none border-b border-border bg-transparent flex-shrink-0">
        <TabsTrigger value="content" className="text-xs rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none">
          Konten
        </TabsTrigger>
        <TabsTrigger value="style" className="text-xs rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none">
          Gaya
        </TabsTrigger>
      </TabsList>

      <ScrollArea className="flex-1">
        <TabsContent value="content" className="p-3 space-y-3 mt-0">
          {contentFields.length === 0 ? (
            <p className="text-xs text-muted-foreground italic text-center py-4">Tidak ada field konten</p>
          ) : (
            contentFields.map(spec => (
              <div key={spec.key}>
                <label className="text-[11px] font-medium text-muted-foreground block mb-1.5">{spec.label}</label>
                <FieldRenderer spec={spec} source={content} onChange={updateContent} />
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="style" className="p-3 space-y-3 mt-0">
          {styleFields.length === 0 ? (
            <p className="text-xs text-muted-foreground italic text-center py-4">Tidak ada field gaya</p>
          ) : (
            styleFields.map(spec => (
              <div key={spec.key}>
                <label className="text-[11px] font-medium text-muted-foreground block mb-1.5">{spec.label}</label>
                <FieldRenderer spec={spec} source={style} onChange={updateStyle} />
              </div>
            ))
          )}
        </TabsContent>
      </ScrollArea>
    </Tabs>
  );
}

// ─── GLOBAL SETTINGS PANEL ───────────────────────────────────────────────────

function GlobalSettingsPanel({
  themeName, themeDesc, themeThumbnail, themeSlug, settings,
  onNameChange, onDescChange, onThumbnailChange, onSettingChange,
}: {
  themeName: string;
  themeDesc: string;
  themeThumbnail: string;
  themeSlug: string;
  settings: Record<string, any>;
  onNameChange: (v: string) => void;
  onDescChange: (v: string) => void;
  onThumbnailChange: (v: string) => void;
  onSettingChange: (key: string, val: string) => void;
}) {
  const colorFields = [
    { key: "primaryColor", label: "Warna Utama" },
    { key: "secondaryColor", label: "Warna Sekunder" },
    { key: "accentColor", label: "Warna Aksen" },
    { key: "backgroundColor", label: "Warna Latar" },
    { key: "textColor", label: "Warna Teks Utama" },
  ];
  const textFields = [
    { key: "fontHeading", label: "Font Heading", placeholder: "'Playfair Display', serif" },
    { key: "fontBody", label: "Font Body", placeholder: "Poppins, sans-serif" },
    { key: "borderRadius", label: "Border Radius Global", placeholder: "0.5rem" },
    { key: "sectionSpacing", label: "Jarak Antar Section", placeholder: "5rem" },
  ];

  return (
    <ScrollArea className="h-full">
      <div className="p-3 space-y-5">
        {/* Theme meta */}
        <div className="space-y-3">
          <p className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest">Info Tema</p>
          <div>
            <label className="text-[11px] font-medium text-muted-foreground block mb-1.5">Nama Tema</label>
            <Input
              value={themeName}
              onChange={e => onNameChange(e.target.value)}
              placeholder="Nama tema..."
              className="text-xs h-8"
              data-testid="input-theme-name-sidebar"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-muted-foreground block mb-1.5">Deskripsi</label>
            <Textarea
              value={themeDesc}
              onChange={e => onDescChange(e.target.value)}
              placeholder="Deskripsi singkat tema..."
              rows={2}
              className="text-xs resize-none"
              data-testid="input-theme-desc"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-muted-foreground block mb-1.5">Thumbnail URL</label>
            <Input
              value={themeThumbnail}
              onChange={e => onThumbnailChange(e.target.value)}
              placeholder="https://..."
              className="text-xs h-8"
              data-testid="input-theme-thumbnail"
            />
            {themeThumbnail && (
              <img src={themeThumbnail} alt="preview" className="mt-2 w-full h-20 object-cover rounded-md border border-border" onError={e => (e.currentTarget.style.display = "none")} />
            )}
          </div>
          {themeSlug && (
            <p className="text-[10px] text-muted-foreground font-mono bg-muted/50 px-2 py-1 rounded">/{themeSlug}</p>
          )}
        </div>

        <Separator />

        {/* Color palette */}
        <div className="space-y-3">
          <p className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest">Palet Warna</p>
          {/* Color preview strip */}
          <div className="flex rounded-md overflow-hidden h-6 border border-border">
            {colorFields.map(f => (
              <div key={f.key} className="flex-1" style={{ backgroundColor: settings[f.key] || "transparent" }} title={f.label} />
            ))}
          </div>
          {colorFields.map(({ key, label }) => (
            <div key={key}>
              <label className="text-[11px] font-medium text-muted-foreground block mb-1.5">{label}</label>
              <ColorField
                value={settings[key] || ""}
                onChange={v => onSettingChange(key, v)}
                testId={`global-setting-${key}`}
              />
            </div>
          ))}
        </div>

        <Separator />

        {/* Typography + spacing */}
        <div className="space-y-3">
          <p className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest">Tipografi & Spasi</p>
          {textFields.map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="text-[11px] font-medium text-muted-foreground block mb-1.5">{label}</label>
              <Input
                value={settings[key] || ""}
                onChange={e => onSettingChange(key, e.target.value)}
                placeholder={placeholder}
                className="text-xs h-8"
                data-testid={`global-setting-${key}`}
              />
            </div>
          ))}
        </div>
      </div>
    </ScrollArea>
  );
}

// ─── SAVE STATE INDICATOR ────────────────────────────────────────────────────

function SaveIndicator({ state }: { state: SaveState }) {
  if (state === "saving") return (
    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <Loader2 className="w-3 h-3 animate-spin" /> Menyimpan...
    </span>
  );
  if (state === "saved") return (
    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <CheckCircle2 className="w-3 h-3 text-green-500" /> Tersimpan
    </span>
  );
  return (
    <span className="flex items-center gap-1.5 text-xs text-amber-500">
      <AlertCircle className="w-3 h-3" /> Belum disimpan
    </span>
  );
}

// ─── DEVICE TOGGLE ───────────────────────────────────────────────────────────

const DEVICE_CONFIG: Record<DeviceView, { icon: React.ComponentType<{ className?: string }>; label: string; maxWidth: string }> = {
  desktop: { icon: Monitor, label: "Desktop", maxWidth: "100%" },
  tablet: { icon: Tablet, label: "Tablet (768px)", maxWidth: "768px" },
  mobile: { icon: Smartphone, label: "Mobile (390px)", maxWidth: "390px" },
};

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────

export default function AdminThemeBuilder() {
  const [, paramsEdit] = useRoute("/admin/themes/:id");
  const themeId = paramsEdit?.id !== "new" ? paramsEdit?.id : undefined;
  const isNew = !themeId;
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [localBlocks, setLocalBlocks] = useState<ThemeBlock[]>([]);
  const [leftTab, setLeftTab] = useState<"blocks" | "global">("blocks");
  const [deviceView, setDeviceView] = useState<DeviceView>("desktop");
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [activeId, setActiveId] = useState<string | null>(null);

  // Theme meta state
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

  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isInitialLoad = useRef(true);

  // ─── Queries ───────────────────────────────────────────────────────────────

  const { data: theme } = useQuery<WeddingTheme>({
    queryKey: ["/api/themes", themeId],
    queryFn: () => fetch(`/api/themes/${themeId}`).then(r => r.json()),
    enabled: !!themeId,
  });

  const { data: serverBlocks = [] } = useQuery<ThemeBlock[]>({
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
      setTimeout(() => { isInitialLoad.current = false; }, 100);
    }
  }, [theme]);

  useEffect(() => {
    setLocalBlocks(serverBlocks);
  }, [serverBlocks]);

  // ─── Auto-save debounce ────────────────────────────────────────────────────

  const scheduleAutosave = useCallback(() => {
    if (isInitialLoad.current || isNew) return;
    setSaveState("unsaved");
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      setSaveState("saving");
      updateTheme.mutate();
    }, 1500);
  }, [isNew]);

  function setThemeNameTracked(v: string) { setThemeName(v); scheduleAutosave(); }
  function setThemeDescTracked(v: string) { setThemeDesc(v); scheduleAutosave(); }
  function setThemeThumbnailTracked(v: string) { setThemeThumbnail(v); scheduleAutosave(); }
  function setGlobalSettingTracked(key: string, val: string) {
    setGlobalSettings(prev => ({ ...prev, [key]: val }));
    scheduleAutosave();
  }

  // ─── Mutations ─────────────────────────────────────────────────────────────

  const createTheme = useMutation({
    mutationFn: () => apiRequest("POST", "/api/themes", {
      name: themeName, slug: themeName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      description: themeDesc, thumbnailUrl: themeThumbnail, status: themeStatus, globalSettings,
    }).then(r => r.json()),
    onSuccess: (newTheme) => {
      qc.invalidateQueries({ queryKey: ["/api/themes"] });
      setSaveState("saved");
      toast({ title: "Tema dibuat!", description: `"${newTheme.name}" berhasil dibuat.` });
      navigate(`/admin/themes/${newTheme.id}`);
    },
    onError: (err: Error) => toast({ title: "Gagal membuat tema", description: err.message, variant: "destructive" }),
  });

  const updateTheme = useMutation({
    mutationFn: () => apiRequest("PUT", `/api/themes/${themeId}`, {
      name: themeName, description: themeDesc, thumbnailUrl: themeThumbnail,
      status: themeStatus, globalSettings,
    }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/themes", themeId] });
      setSaveState("saved");
    },
    onError: (err: Error) => {
      setSaveState("unsaved");
      toast({ title: "Gagal menyimpan", description: err.message, variant: "destructive" });
    },
  });

  const addBlock = useMutation({
    mutationFn: (data: { blockType: string; content?: any; style?: any }) =>
      apiRequest("POST", `/api/themes/${themeId}/blocks`, {
        blockType: data.blockType,
        content: data.content || {},
        style: data.style || {},
        isVisible: true,
      }).then(r => r.json()),
    onSuccess: (block) => {
      qc.invalidateQueries({ queryKey: ["/api/themes", themeId, "blocks"] });
      setSelectedBlockId(block.id);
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
    mutationFn: (blockId: string) =>
      apiRequest("DELETE", `/api/themes/${themeId}/blocks/${blockId}`).then(r => r.json()),
    onSuccess: (_, blockId) => {
      qc.invalidateQueries({ queryKey: ["/api/themes", themeId, "blocks"] });
      if (selectedBlockId === blockId) setSelectedBlockId(null);
      toast({ title: "Blok dihapus" });
    },
  });

  const reorderBlocks = useMutation({
    mutationFn: (blockIds: string[]) =>
      apiRequest("POST", `/api/themes/${themeId}/blocks/reorder`, { blockIds }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/themes", themeId, "blocks"] });
    },
  });

  // ─── Handlers ──────────────────────────────────────────────────────────────

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = localBlocks.findIndex(b => b.id === active.id);
      const newIndex = localBlocks.findIndex(b => b.id === over.id);
      const reordered = arrayMove(localBlocks, oldIndex, newIndex);
      setLocalBlocks(reordered);
      reorderBlocks.mutate(reordered.map(b => b.id));
    }
  }

  function handleUpdateBlock(blockId: string, data: Partial<ThemeBlock>) {
    setLocalBlocks(prev => prev.map(b => b.id === blockId ? { ...b, ...data } : b));
    updateBlock.mutate({ blockId, data });
  }

  function handleDuplicate(block: ThemeBlock) {
    addBlock.mutate({
      blockType: block.blockType,
      content: { ...(block.content as object) },
      style: { ...(block.style as object) },
    });
    toast({ title: "Blok diduplikasi" });
  }

  function handleToggleStatus() {
    const next = themeStatus === "published" ? "draft" : "published";
    setThemeStatus(next);
    if (!isNew) {
      apiRequest("PUT", `/api/themes/${themeId}`, { status: next }).then(() => {
        qc.invalidateQueries({ queryKey: ["/api/themes", themeId] });
        toast({ title: next === "published" ? "Tema dipublikasikan" : "Tema dinonaktifkan" });
      });
    }
  }

  const selectedBlock = localBlocks.find(b => b.id === selectedBlockId) || null;
  const selectedBlockDef = selectedBlock ? getBlockDef(selectedBlock.blockType) : null;
  const activeBlock = activeId ? localBlocks.find(b => b.id === activeId) : null;
  const deviceConfig = DEVICE_CONFIG[deviceView];

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">

      {/* ── Top Bar ── */}
      <header className="flex items-center gap-2 px-3 h-13 border-b border-border flex-shrink-0 bg-background/95 backdrop-blur-sm z-10" style={{ minHeight: "52px" }}>
        <Link href="/admin/themes">
          <Button variant="ghost" size="sm" className="gap-1 h-8 text-xs">
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali
          </Button>
        </Link>

        <div className="w-px h-5 bg-border mx-1" />

        {/* Theme name - compact */}
        <Input
          value={themeName}
          onChange={e => setThemeNameTracked(e.target.value)}
          placeholder="Nama tema..."
          className="h-8 w-44 text-sm font-medium border-dashed"
          data-testid="input-theme-name"
        />

        {!isNew && (
          <Badge
            variant={themeStatus === "published" ? "default" : "secondary"}
            className="text-xs cursor-pointer"
            onClick={handleToggleStatus}
            data-testid="badge-theme-status"
          >
            {themeStatus === "published" ? "● Aktif" : "○ Draft"}
          </Badge>
        )}

        {/* Device toggles - centered */}
        <div className="flex-1 flex items-center justify-center gap-0.5">
          {(Object.keys(DEVICE_CONFIG) as DeviceView[]).map(view => {
            const cfg = DEVICE_CONFIG[view];
            const Icon = cfg.icon;
            return (
              <Tooltip key={view}>
                <TooltipTrigger asChild>
                  <Button
                    variant={deviceView === view ? "default" : "ghost"}
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setDeviceView(view)}
                    data-testid={`button-device-${view}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="text-xs">{cfg.label}</TooltipContent>
              </Tooltip>
            );
          })}
        </div>

        {/* Save state + actions */}
        <div className="flex items-center gap-2">
          {!isNew && <SaveIndicator state={saveState} />}

          {!isNew && (
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-xs gap-1"
              onClick={handleToggleStatus}
              data-testid="button-toggle-theme-status"
            >
              {themeStatus === "published"
                ? <><Lock className="w-3 h-3" /> Nonaktifkan</>
                : <><Globe className="w-3 h-3" /> Publish</>}
            </Button>
          )}

          <Button
            size="sm"
            className="h-8 text-xs gap-1"
            onClick={() => isNew ? createTheme.mutate() : updateTheme.mutate()}
            disabled={createTheme.isPending || updateTheme.isPending || !themeName}
            data-testid="button-save-theme"
          >
            {(createTheme.isPending || updateTheme.isPending)
              ? <Loader2 className="w-3 h-3 animate-spin" />
              : <Save className="w-3 h-3" />}
            {isNew ? "Buat Tema" : "Simpan"}
          </Button>
        </div>
      </header>

      {/* ── Main area ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── Left Panel ── */}
        <div className="w-[220px] flex-shrink-0 border-r border-border flex flex-col bg-sidebar overflow-hidden">
          <div className="flex border-b border-border flex-shrink-0">
            <button
              onClick={() => setLeftTab("blocks")}
              className={`flex-1 py-2.5 text-xs font-medium transition-colors ${leftTab === "blocks" ? "text-foreground border-b-2 border-primary" : "text-muted-foreground hover:text-foreground"}`}
              data-testid="tab-block-library"
            >
              Blok
            </button>
            <button
              onClick={() => setLeftTab("global")}
              className={`flex-1 py-2.5 text-xs font-medium transition-colors ${leftTab === "global" ? "text-foreground border-b-2 border-primary" : "text-muted-foreground hover:text-foreground"}`}
              data-testid="tab-global-settings"
            >
              Tema
            </button>
          </div>

          <div className="flex-1 overflow-hidden">
            {leftTab === "blocks" ? (
              <BlockLibraryPanel
                disabled={isNew || addBlock.isPending}
                onAdd={type => {
                  if (isNew) {
                    toast({ title: "Simpan tema dulu", description: "Buat tema terlebih dahulu sebelum menambah blok." });
                    return;
                  }
                  addBlock.mutate({ blockType: type });
                }}
              />
            ) : (
              <GlobalSettingsPanel
                themeName={themeName}
                themeDesc={themeDesc}
                themeThumbnail={themeThumbnail}
                themeSlug={themeSlug}
                settings={globalSettings}
                onNameChange={setThemeNameTracked}
                onDescChange={setThemeDescTracked}
                onThumbnailChange={setThemeThumbnailTracked}
                onSettingChange={setGlobalSettingTracked}
              />
            )}
          </div>
        </div>

        {/* ── Canvas ── */}
        <div className="flex-1 overflow-hidden bg-muted/30 flex flex-col">
          {/* Canvas toolbar */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-background/60 backdrop-blur-sm flex-shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-foreground">
                {localBlocks.length} blok
              </span>
              {localBlocks.filter(b => !b.isVisible).length > 0 && (
                <Badge variant="secondary" className="text-[10px] h-4 px-1.5">
                  {localBlocks.filter(b => !b.isVisible).length} tersembunyi
                </Badge>
              )}
              {addBlock.isPending && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Loader2 className="w-3 h-3 animate-spin" /> Menambah...
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <deviceConfig.icon className="w-3 h-3" />
              <span>{deviceConfig.label}</span>
              {deviceView !== "desktop" && (
                <span className="text-muted-foreground/50">· {deviceConfig.maxWidth}</span>
              )}
            </div>
          </div>

          {/* Canvas scroll area */}
          <div className="flex-1 overflow-auto">
            <div
              className="min-h-full mx-auto transition-all duration-300 p-4"
              style={{ maxWidth: deviceConfig.maxWidth }}
            >
              {isNew ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                    <Palette className="w-7 h-7 text-muted-foreground/50" />
                  </div>
                  <p className="text-sm font-medium text-foreground mb-1">Buat tema terlebih dahulu</p>
                  <p className="text-xs text-muted-foreground max-w-56">Isi nama tema di atas, lalu klik "Buat Tema" untuk mulai menambah blok</p>
                </div>
              ) : localBlocks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-border flex items-center justify-center mb-4">
                    <Plus className="w-7 h-7 text-muted-foreground/40" />
                  </div>
                  <p className="text-sm font-medium text-foreground mb-1">Canvas kosong</p>
                  <p className="text-xs text-muted-foreground">Klik blok di panel kiri untuk menambahkan</p>
                </div>
              ) : (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={localBlocks.map(b => b.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-2">
                      {localBlocks.map(block => (
                        <SortableBlockCard
                          key={block.id}
                          block={block}
                          isSelected={selectedBlockId === block.id}
                          onSelect={() => setSelectedBlockId(selectedBlockId === block.id ? null : block.id)}
                          onDuplicate={() => handleDuplicate(block)}
                          onDelete={() => deleteBlock.mutate(block.id)}
                          onToggle={() => handleUpdateBlock(block.id, { isVisible: !block.isVisible })}
                        />
                      ))}
                    </div>
                  </SortableContext>

                  {/* Drag overlay for smooth dragging */}
                  <DragOverlay dropAnimation={{ duration: 200, easing: "ease" }}>
                    {activeBlock ? (
                      <div className="rounded-xl border-2 border-primary bg-card shadow-2xl opacity-95 px-3 py-2.5 flex items-center gap-2">
                        <GripVertical className="w-3.5 h-3.5 text-muted-foreground" />
                        {(() => {
                          const def = getBlockDef(activeBlock.blockType);
                          const Icon = def?.icon || Layers;
                          return <div className={`w-6 h-6 rounded-md flex items-center justify-center ${def?.accentClass || "bg-primary/10 text-primary"}`}><Icon className="w-3 h-3" /></div>;
                        })()}
                        <span className="text-xs font-medium">{getBlockDef(activeBlock.blockType)?.label || activeBlock.blockType}</span>
                      </div>
                    ) : null}
                  </DragOverlay>
                </DndContext>
              )}
            </div>
          </div>
        </div>

        {/* ── Right Inspector ── */}
        <div className="w-[220px] flex-shrink-0 border-l border-border bg-sidebar flex flex-col overflow-hidden">
          {/* Inspector header */}
          <div className="flex items-center gap-2 px-3 py-2.5 border-b border-border flex-shrink-0 min-h-[44px]">
            {selectedBlockDef ? (
              <>
                <div className={`w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 ${selectedBlockDef.accentClass}`}>
                  {(() => { const Icon = selectedBlockDef.icon; return <Icon className="w-3 h-3" />; })()}
                </div>
                <p className="text-xs font-semibold text-foreground truncate">{selectedBlockDef.label}</p>
              </>
            ) : (
              <>
                <Settings2 className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <p className="text-xs font-semibold text-muted-foreground">Inspector</p>
              </>
            )}
          </div>

          {/* Inspector body */}
          <div className="flex-1 overflow-hidden">
            {selectedBlock ? (
              <InspectorPanel
                block={selectedBlock}
                onUpdate={(data) => handleUpdateBlock(selectedBlock.id, data)}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center px-4 py-8">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-3">
                  <Settings2 className="w-4 h-4 text-muted-foreground/50" />
                </div>
                <p className="text-xs font-medium text-foreground mb-1">Pilih blok</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Klik blok di canvas untuk mengedit konten & gayanya
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
