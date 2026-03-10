import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Users,
  UserCheck,
  Phone,
  Copy,
  Check,
  Plus,
  Pencil,
  Trash2,
  Search,
  Share2,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertGuestSchema, type Guest, type Invitation } from "@shared/schema";
import { z } from "zod";

const guestFormSchema = insertGuestSchema.extend({
  guestCount: z.coerce.number().min(1),
  phone: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

type GuestFormValues = z.infer<typeof guestFormSchema>;

const CATEGORIES = [
  { value: "keluarga", label: "Keluarga", color: "bg-blue-100 text-blue-700 border-blue-200" },
  { value: "teman", label: "Teman", color: "bg-green-100 text-green-700 border-green-200" },
  { value: "kantor", label: "Kantor", color: "bg-purple-100 text-purple-700 border-purple-200" },
  { value: "vip", label: "VIP", color: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  { value: "lainnya", label: "Lainnya", color: "bg-gray-100 text-gray-700 border-gray-200" },
];

export default function GuestManagement() {
  const { toast } = useToast();
  const [selectedInvitationId, setSelectedInvitationId] = useState<string>("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [guestToDelete, setGuestToDelete] = useState<Guest | null>(null);

  const { data: invitations } = useQuery<Invitation[]>({
    queryKey: ["/api/invitations"],
  });

  useEffect(() => {
    if (invitations && invitations.length > 0 && !selectedInvitationId) {
      setSelectedInvitationId(invitations[0].id);
    }
  }, [invitations, selectedInvitationId]);

  const selectedInvitation = invitations?.find((i) => i.id === selectedInvitationId);

  const { data: guests, isLoading: isLoadingGuests } = useQuery<Guest[]>({
    queryKey: ["/api/invitations", selectedInvitationId, "guests"],
    enabled: !!selectedInvitationId,
  });

  const { data: stats } = useQuery<{
    total: number;
    invited: number;
    rsvpConfirmed: number;
    rsvpDeclined: number;
    checkedIn: number;
  }>({
    queryKey: ["/api/invitations", selectedInvitationId, "guest-stats"],
    enabled: !!selectedInvitationId,
  });

  const form = useForm<GuestFormValues>({
    resolver: zodResolver(guestFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      category: "lainnya",
      guestCount: 1,
      notes: "",
      invitationId: selectedInvitationId,
      invitedStatus: "not_invited",
      rsvpStatus: "pending",
      checkedIn: false,
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (values: GuestFormValues) => {
      if (editingGuest) {
        return apiRequest("PUT", `/api/invitations/${selectedInvitationId}/guests/${editingGuest.id}`, values);
      } else {
        return apiRequest("POST", `/api/invitations/${selectedInvitationId}/guests`, values);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invitations", selectedInvitationId, "guests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/invitations", selectedInvitationId, "guest-stats"] });
      setIsDialogOpen(false);
      setEditingGuest(null);
      form.reset();
      toast({ title: editingGuest ? "Tamu diperbarui" : "Tamu ditambahkan" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (guestId: string) => {
      return apiRequest("DELETE", `/api/invitations/${selectedInvitationId}/guests/${guestId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invitations", selectedInvitationId, "guests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/invitations", selectedInvitationId, "guest-stats"] });
      setGuestToDelete(null);
      toast({ title: "Tamu dihapus" });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ guestId, data }: { guestId: string; data: Partial<Guest> }) => {
      return apiRequest("PUT", `/api/invitations/${selectedInvitationId}/guests/${guestId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invitations", selectedInvitationId, "guests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/invitations", selectedInvitationId, "guest-stats"] });
    },
  });

  const filteredGuests = useMemo(() => {
    if (!guests) return [];
    return guests.filter((g) => {
      const matchesSearch = g.name.toLowerCase().includes(search.toLowerCase()) || 
                           (g.phone && g.phone.includes(search));
      const matchesCategory = categoryFilter === "all" || g.category === categoryFilter;
      const matchesStatus = statusFilter === "all" || 
                           (statusFilter === "invited" && g.invitedStatus === "invited") ||
                           (statusFilter === "not_invited" && g.invitedStatus === "not_invited") ||
                           (statusFilter === "confirmed" && g.rsvpStatus === "confirmed") ||
                           (statusFilter === "checked_in" && g.checkedIn);
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [guests, search, categoryFilter, statusFilter]);

  const handleEdit = (guest: Guest) => {
    setEditingGuest(guest);
    form.reset({
      name: guest.name,
      phone: guest.phone || "",
      email: guest.email || "",
      category: guest.category as any,
      guestCount: guest.guestCount || 1,
      notes: guest.notes || "",
      invitationId: guest.invitationId,
      invitedStatus: guest.invitedStatus as any,
      rsvpStatus: guest.rsvpStatus as any,
      checkedIn: !!guest.checkedIn,
    });
    setIsDialogOpen(true);
  };

  const handleCopyLink = (guest: Guest) => {
    if (!selectedInvitation) return;
    const url = `${window.location.origin}/invite/${selectedInvitation.slug}?guest=${guest.guestToken}`;
    navigator.clipboard.writeText(url);
    toast({ title: "Link disalin!", description: url });
  };

  const handleShareWhatsApp = (guest: Guest) => {
    if (!selectedInvitation || !guest.phone) return;
    const url = `${window.location.origin}/invite/${selectedInvitation.slug}?guest=${guest.guestToken}`;
    const text = `Halo ${guest.name}, kami mengundang Anda ke acara pernikahan kami. Buka undangan digital Anda di sini: ${url}`;
    window.open(`https://wa.me/${guest.phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`, "_blank");
    
    if (guest.invitedStatus === "not_invited") {
      updateStatusMutation.mutate({ guestId: guest.id, data: { invitedStatus: "invited" } });
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Manajemen Tamu</h1>
            <p className="text-muted-foreground text-sm">Kelola daftar tamu dan monitor kehadiran</p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={selectedInvitationId} onValueChange={setSelectedInvitationId}>
              <SelectTrigger className="w-[200px]" data-testid="select-invitation">
                <SelectValue placeholder="Pilih Undangan" />
              </SelectTrigger>
              <SelectContent>
                {invitations?.map((inv) => (
                  <SelectItem key={inv.id} value={inv.id}>
                    {inv.brideName} & {inv.groomName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button 
              onClick={() => {
                setEditingGuest(null);
                form.reset({
                  name: "",
                  phone: "",
                  email: "",
                  category: "lainnya",
                  guestCount: 1,
                  notes: "",
                  invitationId: selectedInvitationId,
                  invitedStatus: "not_invited",
                  rsvpStatus: "pending",
                  checkedIn: false,
                });
                setIsDialogOpen(true);
              }}
              className="gap-2"
              data-testid="button-add-guest"
            >
              <Plus className="w-4 h-4" /> Tambah Tamu
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="hover-elevate">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="stat-total">{stats?.total || 0}</p>
                <p className="text-xs text-muted-foreground uppercase font-semibold">Total Tamu</p>
              </div>
            </CardContent>
          </Card>
          <Card className="hover-elevate">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <Share2 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="stat-invited">{stats?.invited || 0}</p>
                <p className="text-xs text-muted-foreground uppercase font-semibold">Diundang</p>
              </div>
            </CardContent>
          </Card>
          <Card className="hover-elevate">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                <Check className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="stat-rsvp">{stats?.rsvpConfirmed || 0}</p>
                <p className="text-xs text-muted-foreground uppercase font-semibold">RSVP Hadir</p>
              </div>
            </CardContent>
          </Card>
          <Card className="hover-elevate">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                <UserCheck className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="stat-checkin">{stats?.checkedIn || 0}</p>
                <p className="text-xs text-muted-foreground uppercase font-semibold">Check-in</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Cari nama atau telepon..." 
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="input-search-guest"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[180px]" data-testid="select-filter-category">
              <SelectValue placeholder="Kategori" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Kategori</SelectItem>
              {CATEGORIES.map(c => (
                <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]" data-testid="select-filter-status">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="not_invited">Belum Diundang</SelectItem>
              <SelectItem value="invited">Sudah Diundang</SelectItem>
              <SelectItem value="confirmed">RSVP Hadir</SelectItem>
              <SelectItem value="checked_in">Sudah Check-in</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Telepon</TableHead>
                <TableHead className="text-center">Jml</TableHead>
                <TableHead>Status Undangan</TableHead>
                <TableHead>RSVP</TableHead>
                <TableHead className="text-center">Check-in</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingGuests ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">Loading...</TableCell>
                </TableRow>
              ) : filteredGuests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">Tidak ada tamu ditemukan</TableCell>
                </TableRow>
              ) : (
                filteredGuests.map((guest) => (
                  <TableRow key={guest.id} data-testid={`row-guest-${guest.id}`}>
                    <TableCell className="font-medium">{guest.name}</TableCell>
                    <TableCell>
                      <Badge className={CATEGORIES.find(c => c.value === guest.category)?.color}>
                        {CATEGORIES.find(c => c.value === guest.category)?.label}
                      </Badge>
                    </TableCell>
                    <TableCell>{guest.phone || "-"}</TableCell>
                    <TableCell className="text-center">{guest.guestCount}</TableCell>
                    <TableCell>
                      {guest.invitedStatus === "invited" ? (
                        <Badge className="bg-green-100 text-green-700 border-green-200">Sudah Diundang</Badge>
                      ) : (
                        <Badge variant="secondary">Belum Diundang</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {guest.rsvpStatus === "confirmed" ? (
                        <Badge className="bg-green-100 text-green-700 border-green-200">Hadir</Badge>
                      ) : guest.rsvpStatus === "declined" ? (
                        <Badge variant="destructive">Tidak Hadir</Badge>
                      ) : (
                        <Badge variant="outline">Menunggu</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {guest.checkedIn ? (
                        <Check className="w-4 h-4 text-green-600 mx-auto" />
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          onClick={() => handleEdit(guest)}
                          data-testid={`button-edit-guest-${guest.id}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          onClick={() => handleCopyLink(guest)}
                          data-testid={`button-copy-guest-${guest.id}`}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          disabled={!guest.phone}
                          onClick={() => handleShareWhatsApp(guest)}
                          className="text-green-600 hover:text-green-700 hover:bg-green-50"
                          data-testid={`button-wa-guest-${guest.id}`}
                        >
                          <Phone className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="text-destructive"
                          onClick={() => setGuestToDelete(guest)}
                          data-testid={`button-delete-guest-${guest.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>

        {/* Guest Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingGuest ? "Edit Tamu" : "Tambah Tamu Baru"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((v) => saveMutation.mutate(v))} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nama Tamu</FormLabel>
                      <FormControl>
                        <Input placeholder="Contoh: Budi Santoso" {...field} data-testid="input-guest-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nomor WhatsApp</FormLabel>
                        <FormControl>
                          <Input placeholder="628123456789" {...field} value={field.value || ""} data-testid="input-guest-phone" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Kategori</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || "lainnya"}>
                          <FormControl>
                            <SelectTrigger data-testid="select-guest-category">
                              <SelectValue placeholder="Pilih kategori" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {CATEGORIES.map(c => (
                              <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email (Opsional)</FormLabel>
                        <FormControl>
                          <Input placeholder="email@contoh.com" {...field} value={field.value || ""} data-testid="input-guest-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="guestCount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Jumlah Tamu</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} data-testid="input-guest-count" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Catatan</FormLabel>
                      <FormControl>
                        <Input placeholder="Contoh: Teman SMP" {...field} value={field.value || ""} data-testid="input-guest-notes" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Batal</Button>
                  <Button type="submit" disabled={saveMutation.isPending} data-testid="button-save-guest">
                    {saveMutation.isPending ? "Menyimpan..." : "Simpan Tamu"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirm */}
        <AlertDialog open={!!guestToDelete} onOpenChange={(o) => !o && setGuestToDelete(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Tamu?</AlertDialogTitle>
              <AlertDialogDescription>
                Apakah Anda yakin ingin menghapus <strong>{guestToDelete?.name}</strong>? Data yang dihapus tidak dapat dikembalikan.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction 
                onClick={() => guestToDelete && deleteMutation.mutate(guestToDelete.id)}
                className="bg-destructive text-destructive-foreground"
                data-testid="button-confirm-delete-guest"
              >
                Hapus
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardLayout>
  );
}
