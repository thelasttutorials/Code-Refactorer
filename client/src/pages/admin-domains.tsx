import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Globe, CheckCircle, XCircle, Clock, AlertCircle, Search, Edit } from "lucide-react";

type CustomDomain = {
  id: string;
  userId: string;
  domain: string;
  status: string;
  verificationToken: string;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
  userEmail: string;
  userName?: string;
};

export default function AdminDomains() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDomain, setSelectedDomain] = useState<CustomDomain | null>(null);
  const [newStatus, setNewStatus] = useState<string>("");
  const [adminNotes, setAdminNotes] = useState<string>("");

  const { data: domains = [], isLoading } = useQuery<CustomDomain[]>({
    queryKey: ["/api/admin/domains"],
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status, adminNotes }: { id: string; status: string; adminNotes: string }) =>
      apiRequest("PUT", `/api/admin/domains/${id}/status`, { status, adminNotes }).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/domains"] });
      setSelectedDomain(null);
      toast({ title: "Berhasil", description: "Status domain telah diperbarui." });
    },
    onError: (err: any) => {
      toast({ title: "Gagal", description: err.message, variant: "destructive" });
    },
  });

  const filteredDomains = domains.filter((d) =>
    d.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (d.userName && d.userName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const stats = {
    total: domains.length,
    pending: domains.filter((d) => d.status === "pending").length,
    active: domains.filter((d) => d.status === "active").length,
    failed: domains.filter((d) => d.status === "failed").length,
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-500 hover:bg-green-600"><CheckCircle className="w-3 h-3 mr-1" /> Aktif</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500 hover:bg-yellow-600"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
      case "failed":
        return <Badge className="bg-red-500 hover:bg-red-600"><XCircle className="w-3 h-3 mr-1" /> Gagal</Badge>;
      default:
        return <Badge variant="secondary">Tidak Diketahui</Badge>;
    }
  };

  const openUpdateDialog = (domain: CustomDomain) => {
    setSelectedDomain(domain);
    setNewStatus(domain.status);
    setAdminNotes(domain.adminNotes || "");
  };

  return (
    <DashboardLayout isAdmin>
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Manajemen Domain</h1>
            <p className="text-muted-foreground">Kelola verifikasi dan status domain kustom pengguna.</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold" data-testid="stat-total">{stats.total}</div>
              <p className="text-xs text-muted-foreground">Total Domain</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-yellow-600" data-testid="stat-pending">{stats.pending}</div>
              <p className="text-xs text-muted-foreground">Menunggu Verifikasi</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-green-600" data-testid="stat-active">{stats.active}</div>
              <p className="text-xs text-muted-foreground">Aktif</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-red-600" data-testid="stat-failed">{stats.failed}</div>
              <p className="text-xs text-muted-foreground">Gagal</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari domain atau email pengguna..."
                className="pl-9 h-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="input-search-domain"
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-4 space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Email Pengguna</TableHead>
                      <TableHead>Domain</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Tanggal Submit</TableHead>
                      <TableHead>Catatan Admin</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDomains.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                          Tidak ada data domain.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredDomains.map((d) => (
                        <TableRow key={d.id} data-testid={`row-domain-${d.id}`}>
                          <TableCell>
                            <div className="font-medium text-xs">{d.userName || "—"}</div>
                            <div className="text-xs text-muted-foreground">{d.userEmail}</div>
                          </TableCell>
                          <TableCell className="font-mono text-xs">{d.domain}</TableCell>
                          <TableCell>{getStatusBadge(d.status)}</TableCell>
                          <TableCell className="text-xs">{new Date(d.createdAt).toLocaleDateString("id-ID")}</TableCell>
                          <TableCell className="max-w-[150px] truncate text-xs text-muted-foreground">
                            {d.adminNotes || "—"}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() => openUpdateDialog(d)}
                              data-testid={`button-edit-domain-${d.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={!!selectedDomain} onOpenChange={(open) => !open && setSelectedDomain(null)}>
          <DialogContent data-testid="dialog-update-domain">
            <DialogHeader>
              <DialogTitle>Update Status Domain</DialogTitle>
              <DialogDescription>
                Domain: <span className="font-mono font-bold">{selectedDomain?.domain}</span>
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger id="status" data-testid="select-status">
                    <SelectValue placeholder="Pilih status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Menunggu Verifikasi</SelectItem>
                    <SelectItem value="active">Aktif</SelectItem>
                    <SelectItem value="failed">Gagal</SelectItem>
                    <SelectItem value="not_configured">Belum Dikonfigurasi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Catatan Admin</Label>
                <Textarea
                  id="notes"
                  placeholder="Masukkan alasan penolakan atau instruksi tambahan..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  data-testid="textarea-admin-notes"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedDomain(null)}>Batal</Button>
              <Button
                onClick={() =>
                  updateStatus.mutate({
                    id: selectedDomain!.id,
                    status: newStatus,
                    adminNotes,
                  })
                }
                disabled={updateStatus.isPending}
                data-testid="button-save-status"
              >
                {updateStatus.isPending ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
