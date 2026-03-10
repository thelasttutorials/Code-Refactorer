import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, Trash2, Edit2, Music, Play } from "lucide-react";

type MusicTrack = {
  id: string; title: string; artist: string; sourceType: string;
  audioUrl: string; thumbnailUrl?: string; duration?: number; isActive: boolean; createdAt: string;
};

function formatDuration(s?: number) {
  if (!s) return "—";
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

const EMPTY_FORM = { title: "", artist: "", sourceType: "youtube", audioUrl: "", thumbnailUrl: "", duration: "" };

export default function AdminMusic() {
  const { toast } = useToast();
  const [dialog, setDialog] = useState(false);
  const [editTrack, setEditTrack] = useState<MusicTrack | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });

  const { data: tracks = [], isLoading } = useQuery<MusicTrack[]>({ queryKey: ["/api/admin/music"] });

  const create = useMutation({
    mutationFn: (data: object) => apiRequest("POST", "/api/admin/music", data),
    onSuccess: () => {
      toast({ title: "Lagu ditambahkan!" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/music"] });
      setDialog(false);
      setForm({ ...EMPTY_FORM });
    },
    onError: () => toast({ title: "Gagal menambahkan lagu", variant: "destructive" }),
  });

  const update = useMutation({
    mutationFn: ({ id, data }: { id: string; data: object }) => apiRequest("PUT", `/api/admin/music/${id}`, data),
    onSuccess: () => {
      toast({ title: "Lagu diperbarui!" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/music"] });
      setDialog(false);
      setEditTrack(null);
    },
    onError: () => toast({ title: "Gagal memperbarui", variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/admin/music/${id}`),
    onSuccess: () => {
      toast({ title: "Lagu dihapus" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/music"] });
    },
    onError: () => toast({ title: "Gagal menghapus", variant: "destructive" }),
  });

  const toggleActive = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => apiRequest("PUT", `/api/admin/music/${id}`, { isActive }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/admin/music"] }),
  });

  const handleOpenEdit = (track: MusicTrack) => {
    setEditTrack(track);
    setForm({ title: track.title, artist: track.artist, sourceType: track.sourceType, audioUrl: track.audioUrl, thumbnailUrl: track.thumbnailUrl || "", duration: track.duration ? String(track.duration) : "" });
    setDialog(true);
  };

  const handleSave = () => {
    const data = { ...form, duration: form.duration ? Number(form.duration) : undefined };
    if (editTrack) {
      update.mutate({ id: editTrack.id, data });
    } else {
      create.mutate(data);
    }
  };

  const openNew = () => {
    setEditTrack(null);
    setForm({ ...EMPTY_FORM });
    setDialog(true);
  };

  return (
    <DashboardLayout isAdmin>
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Perpustakaan Musik</h1>
            <p className="text-muted-foreground">Kelola lagu latar undangan</p>
          </div>
          <Button data-testid="button-add-music" onClick={openNew}>
            <Plus className="w-4 h-4 mr-2" />Tambah Lagu
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          <Card><CardContent className="pt-4 pb-3">
            <p className="text-sm text-muted-foreground">Total Lagu</p>
            <p className="text-2xl font-bold">{tracks.length}</p>
          </CardContent></Card>
          <Card><CardContent className="pt-4 pb-3">
            <p className="text-sm text-muted-foreground">Aktif</p>
            <p className="text-2xl font-bold text-green-600">{tracks.filter(t => t.isActive).length}</p>
          </CardContent></Card>
          <Card><CardContent className="pt-4 pb-3">
            <p className="text-sm text-muted-foreground">Nonaktif</p>
            <p className="text-2xl font-bold text-muted-foreground">{tracks.filter(t => !t.isActive).length}</p>
          </CardContent></Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Daftar Lagu</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-10 text-center text-muted-foreground">Memuat...</div>
            ) : tracks.length === 0 ? (
              <div className="p-10 text-center text-muted-foreground">
                <Music className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>Belum ada lagu. Tambahkan yang pertama!</p>
              </div>
            ) : (
              <div className="divide-y">
                {tracks.map(track => (
                  <div key={track.id} className="flex items-center gap-4 px-4 py-3 hover:bg-muted/50" data-testid={`row-music-${track.id}`}>
                    <div className="w-10 h-10 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                      {track.thumbnailUrl ? (
                        <img src={track.thumbnailUrl} alt={track.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Music className="w-4 h-4 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{track.title}</p>
                      <p className="text-xs text-muted-foreground">{track.artist}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge variant="outline" className="text-xs">{track.sourceType}</Badge>
                      <span className="text-xs text-muted-foreground w-10 text-right">{formatDuration(track.duration)}</span>
                      <Switch
                        checked={!!track.isActive}
                        data-testid={`switch-active-${track.id}`}
                        onCheckedChange={v => toggleActive.mutate({ id: track.id, isActive: v })}
                      />
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0" data-testid={`button-edit-music-${track.id}`} onClick={() => handleOpenEdit(track)}>
                        <Edit2 className="w-3 h-3" />
                      </Button>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" data-testid={`button-delete-music-${track.id}`} onClick={() => remove.mutate(track.id)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={dialog} onOpenChange={v => { setDialog(v); if (!v) { setEditTrack(null); setForm({ ...EMPTY_FORM }); } }}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editTrack ? "Edit Lagu" : "Tambah Lagu Baru"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Judul Lagu</Label>
                <Input data-testid="input-music-title" className="mt-1" placeholder="A Thousand Years" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>
              <div>
                <Label>Artis</Label>
                <Input data-testid="input-music-artist" className="mt-1" placeholder="Christina Perri" value={form.artist} onChange={e => setForm(f => ({ ...f, artist: e.target.value }))} />
              </div>
              <div>
                <Label>Tipe Sumber</Label>
                <Select value={form.sourceType} onValueChange={v => setForm(f => ({ ...f, sourceType: v }))}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="youtube">YouTube</SelectItem>
                    <SelectItem value="mp3">MP3 (Direct URL)</SelectItem>
                    <SelectItem value="spotify">Spotify</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>URL Audio</Label>
                <Input data-testid="input-music-url" className="mt-1" placeholder="https://youtube.com/watch?v=..." value={form.audioUrl} onChange={e => setForm(f => ({ ...f, audioUrl: e.target.value }))} />
              </div>
              <div>
                <Label>URL Thumbnail</Label>
                <Input data-testid="input-music-thumbnail" className="mt-1" placeholder="https://..." value={form.thumbnailUrl} onChange={e => setForm(f => ({ ...f, thumbnailUrl: e.target.value }))} />
              </div>
              <div>
                <Label>Durasi (detik)</Label>
                <Input data-testid="input-music-duration" className="mt-1" type="number" placeholder="240" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setDialog(false); setEditTrack(null); }}>Batal</Button>
              <Button data-testid="button-save-music" onClick={handleSave} disabled={!form.title || !form.artist || !form.audioUrl || create.isPending || update.isPending}>
                {create.isPending || update.isPending ? "Menyimpan..." : "Simpan"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
