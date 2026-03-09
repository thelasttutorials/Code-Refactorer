import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, Edit2, Trash2, Globe, Lock, MoreHorizontal, Palette, Heart, Eye } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { WeddingTheme } from "@shared/schema";

export default function AdminThemes() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: themes = [], isLoading } = useQuery<WeddingTheme[]>({
    queryKey: ["/api/themes"],
  });

  const toggleStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest("PUT", `/api/themes/${id}`, { status }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/themes"] });
      toast({ title: "Status tema diperbarui" });
    },
  });

  const deleteTheme = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/themes/${id}`).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/themes"] });
      toast({ title: "Tema dihapus" });
    },
  });

  return (
    <DashboardLayout isAdmin>
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Theme Library</h1>
            <p className="text-muted-foreground text-sm mt-1">{themes.length} tema tersedia</p>
          </div>
          <Link href="/admin/themes/new">
            <Button data-testid="button-new-theme" className="gap-2">
              <Plus className="w-4 h-4" /> Buat Tema Baru
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-52" />)}
          </div>
        ) : themes.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Palette className="w-6 h-6 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Belum ada tema</h3>
              <p className="text-sm text-muted-foreground mb-6">Buat tema wedding pertama untuk pengguna</p>
              <Link href="/admin/themes/new">
                <Button data-testid="button-empty-new-theme">
                  <Plus className="w-4 h-4 mr-2" /> Buat Tema Pertama
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {themes.map(theme => (
              <Card key={theme.id} className="hover-elevate" data-testid={`theme-card-${theme.id}`}>
                <div className="h-36 relative overflow-hidden rounded-t-lg">
                  {theme.thumbnailUrl ? (
                    <img src={theme.thumbnailUrl} alt={theme.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-rose-100 to-pink-50 flex items-center justify-center">
                      <div className="text-center">
                        <Heart className="w-8 h-8 text-rose-400 mx-auto mb-1" />
                        <p className="text-xs font-medium text-stone-600" style={{ fontFamily: "'Playfair Display', serif" }}>
                          {theme.name}
                        </p>
                      </div>
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <Badge variant={theme.status === "published" ? "default" : "secondary"} className="text-xs">
                      {theme.status === "published" ? "Aktif" : "Draft"}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm text-foreground truncate" data-testid={`theme-name-${theme.id}`}>{theme.name}</h3>
                      {theme.description && <p className="text-xs text-muted-foreground truncate mt-0.5">{theme.description}</p>}
                      <p className="text-xs text-muted-foreground mt-0.5">/{theme.slug}</p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="icon" variant="ghost" data-testid={`button-theme-menu-${theme.id}`}>
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/admin/themes/${theme.id}`}>
                            <Edit2 className="w-4 h-4 mr-2" /> Edit Builder
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toggleStatus.mutate({ id: theme.id, status: theme.status === "published" ? "draft" : "published" })}>
                          {theme.status === "published" ? <><Lock className="w-4 h-4 mr-2" /> Nonaktifkan</> : <><Globe className="w-4 h-4 mr-2" /> Publikasikan</>}
                        </DropdownMenuItem>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem onSelect={e => e.preventDefault()} className="text-destructive">
                              <Trash2 className="w-4 h-4 mr-2" /> Hapus
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Hapus Tema?</AlertDialogTitle>
                              <AlertDialogDescription>Semua blok dalam tema ini akan terhapus permanen.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteTheme.mutate(theme.id)} className="bg-destructive text-destructive-foreground">Hapus</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Link href={`/admin/themes/${theme.id}`} className="flex-1">
                      <Button size="sm" variant="outline" className="w-full gap-1" data-testid={`button-edit-theme-${theme.id}`}>
                        <Edit2 className="w-3 h-3" /> Builder
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
