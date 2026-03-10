import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LayoutTemplate, Plus, Edit2, Trash2, Eye, Palette, CopyPlus } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { UserTemplate, WeddingTheme } from "@shared/schema";

export default function MyTemplates() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [baseThemeId, setBaseThemeId] = useState("none");

  const { data: templates, isLoading } = useQuery<UserTemplate[]>({
    queryKey: ["/api/user-templates"],
  });

  const { data: themes } = useQuery<WeddingTheme[]>({
    queryKey: ["/api/public/themes"],
  });

  const createMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/user-templates", {
      name: name.trim(),
      baseThemeId: baseThemeId === "none" ? null : baseThemeId,
    }).then(r => r.json()),
    onSuccess: (data: UserTemplate) => {
      qc.invalidateQueries({ queryKey: ["/api/user-templates"] });
      setCreateOpen(false);
      setName("");
      setBaseThemeId("none");
      navigate(`/dashboard/templates/${data.id}/edit`);
    },
    onError: (err: any) => toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/user-templates/${id}`).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/user-templates"] });
      toast({ title: "Template dihapus" });
    },
    onError: (err: any) => toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => apiRequest("POST", `/api/user-templates/${id}/duplicate`).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/user-templates"] });
      toast({ title: "Template berhasil diduplikat!" });
    },
    onError: (err: any) => toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  });

  return (
    <DashboardLayout>
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Template Saya</h1>
            <p className="text-muted-foreground text-sm mt-1">Buat dan kelola template undangan custom Anda</p>
          </div>
          <Button onClick={() => setCreateOpen(true)} data-testid="button-new-template" className="gap-2">
            <Plus className="w-4 h-4" /> Buat Template Baru
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-40" />)}
          </div>
        ) : templates && templates.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map(tpl => (
              <Card key={tpl.id} className="hover-elevate" data-testid={`card-template-${tpl.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <LayoutTemplate className="w-5 h-5 text-primary" />
                    </div>
                    <Badge variant="outline" className="text-xs">Custom</Badge>
                  </div>
                  <h3 className="font-semibold text-foreground mb-1 truncate" data-testid={`text-template-name-${tpl.id}`}>
                    {tpl.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mb-4">
                    Dibuat {new Date(tpl.createdAt).toLocaleDateString("id-ID")}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="default" className="flex-1 gap-1.5 h-7 text-xs" asChild data-testid={`button-edit-template-${tpl.id}`}>
                      <Link href={`/dashboard/templates/${tpl.id}/edit`}>
                        <Edit2 className="w-3 h-3" /> Edit
                      </Link>
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-7 w-7"
                      onClick={() => duplicateMutation.mutate(tpl.id)}
                      disabled={duplicateMutation.isPending}
                      data-testid={`button-duplicate-template-${tpl.id}`}
                    >
                      <CopyPlus className="w-3 h-3" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="icon" variant="ghost" className="h-7 w-7" data-testid={`button-delete-template-${tpl.id}`}>
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Hapus Template?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Template "{tpl.name}" akan dihapus permanen. Undangan yang menggunakan template ini akan beralih ke tema default.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Batal</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteMutation.mutate(tpl.id)}
                            className="bg-destructive text-destructive-foreground"
                            data-testid={`button-confirm-delete-template-${tpl.id}`}
                          >
                            Hapus
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <LayoutTemplate className="w-6 h-6 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Belum ada template</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Buat template custom Anda sendiri untuk undangan yang lebih personal
              </p>
              <Button onClick={() => setCreateOpen(true)} data-testid="button-empty-new-template">
                <Plus className="w-4 h-4 mr-2" /> Buat Template Pertama
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Create Dialog */}
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className="max-w-md" data-testid="dialog-create-template">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-primary" /> Buat Template Baru
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="template-name">Nama Template</Label>
                <Input
                  id="template-name"
                  placeholder="contoh: Elegan Modern"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  data-testid="input-template-name"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="base-theme">Mulai dari Tema (opsional)</Label>
                <Select value={baseThemeId} onValueChange={setBaseThemeId}>
                  <SelectTrigger id="base-theme" className="mt-1" data-testid="select-base-theme">
                    <SelectValue placeholder="Pilih tema dasar..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Mulai dari awal</SelectItem>
                    {themes?.filter(t => t.status === "published").map(t => (
                      <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">Pilih tema sebagai titik awal konfigurasi warna dan font</p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)}>Batal</Button>
              <Button
                onClick={() => createMutation.mutate()}
                disabled={!name.trim() || createMutation.isPending}
                data-testid="button-confirm-create-template"
              >
                {createMutation.isPending ? "Membuat..." : "Buat & Edit Template"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
