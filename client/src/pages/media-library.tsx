import { useRef, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Upload, Image as ImageIcon, Music, Copy, Trash2, File, Loader2,
  CheckCircle, MoreHorizontal
} from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import type { MediaAsset } from "@shared/schema";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

export default function MediaLibrary() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [filter, setFilter] = useState("all");
  const [uploading, setUploading] = useState(false);

  const { data: media, isLoading } = useQuery<MediaAsset[]>({
    queryKey: ["/api/media"],
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/media/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Upload failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/media"] });
      toast({ title: "Berhasil", description: "Media berhasil diunggah" });
      setUploading(false);
    },
    onError: (error: Error) => {
      toast({ title: "Gagal", description: error.message, variant: "destructive" });
      setUploading(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/media/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Delete failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/media"] });
      toast({ title: "Berhasil", description: "Media berhasil dihapus" });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploading(true);
      uploadMutation.mutate(file);
    }
  };

  const copyUrl = (url: string) => {
    const fullUrl = window.location.origin + url;
    navigator.clipboard.writeText(fullUrl);
    toast({ title: "Disalin!", description: "URL media berhasil disalin ke clipboard" });
  };

  const filteredMedia = media?.filter(m => {
    if (filter === "image") return m.fileType === "image";
    if (filter === "audio") return m.fileType === "audio";
    return true;
  });

  return (
    <DashboardLayout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Media Library</h1>
            <p className="text-muted-foreground mt-1">Kelola semua aset gambar dan audio Anda</p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*, audio/*"
              onChange={handleFileChange}
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              data-testid="button-upload-media"
              className="gap-2"
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              Upload Media
            </Button>
          </div>
        </div>

        <Tabs defaultValue="all" onValueChange={setFilter} className="mb-8">
          <TabsList>
            <TabsTrigger value="all" data-testid="tab-all">Semua</TabsTrigger>
            <TabsTrigger value="image" data-testid="tab-image">Gambar</TabsTrigger>
            <TabsTrigger value="audio" data-testid="tab-audio">Audio</TabsTrigger>
          </TabsList>
        </Tabs>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <Card key={i} className="animate-pulse">
                <div className="aspect-video bg-muted" />
                <CardContent className="p-4 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredMedia && filteredMedia.length > 0 ? (
          <div className="grid grid-cols-1 xs:grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredMedia.map(item => (
              <Card key={item.id} className="overflow-hidden flex flex-col hover-elevate" data-testid={`card-media-${item.id}`}>
                <div className="relative aspect-video bg-muted flex items-center justify-center overflow-hidden border-b border-border">
                  {item.fileType === "image" ? (
                    <img
                      src={item.fileUrl}
                      alt={item.originalName || item.filename}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Music className="w-10 h-10" />
                      <Badge variant="secondary" className="text-[10px]">Audio</Badge>
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <Badge variant="outline" className="bg-background/80 backdrop-blur-sm text-[10px] py-0">
                      {item.fileType === "image" ? "IMG" : "MP3"}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-3 flex-1">
                  <p className="font-medium text-sm truncate mb-1" title={item.originalName || item.filename}>
                    {item.originalName || item.filename}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                    <span>{formatFileSize(item.fileSize || 0)}</span>
                    <span>•</span>
                    <span>{format(new Date(item.createdAt), "d MMM yyyy", { locale: idLocale })}</span>
                  </div>
                </CardContent>
                <CardFooter className="p-2 pt-0 grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-[11px] gap-1 px-2"
                    onClick={() => copyUrl(item.fileUrl)}
                    data-testid={`button-copy-url-${item.id}`}
                  >
                    <Copy className="w-3 h-3" /> Copy URL
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 text-[11px] gap-1 px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                        data-testid={`button-delete-media-${item.id}`}
                      >
                        <Trash2 className="w-3 h-3" /> Hapus
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Media?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Apakah Anda yakin ingin menghapus file ini? File yang dihapus mungkin akan merusak tampilan undangan jika masih digunakan.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteMutation.mutate(item.id)}
                          className="bg-destructive text-destructive-foreground"
                        >
                          Hapus
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                <File className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Media Library Kosong</h3>
              <p className="text-muted-foreground mb-6">Mulai unggah foto atau musik untuk undangan pernikahan Anda</p>
              <Button onClick={() => fileInputRef.current?.click()} disabled={uploading} className="gap-2">
                <Upload className="w-4 h-4" /> Upload Media Pertama
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
