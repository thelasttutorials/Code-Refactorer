import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, Trash2, CheckCircle2, PiggyBank } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

type ChecklistItem = { id: string; title: string; category: string; isDone: boolean; dueDate?: string; };
type BudgetItem = { id: string; category: string; itemName: string; plannedAmount: number; actualAmount: number; isPaid: boolean; notes?: string; };

const CHECKLIST_CATEGORIES = ["Venue", "Catering", "Dokumentasi", "Dekorasi", "Baju", "Undangan", "Hiburan", "Lainnya"];
const BUDGET_CATEGORIES = ["Venue", "Catering", "Dekorasi", "Dokumentasi", "Makeup", "Hiburan", "Undangan", "Lainnya"];

const DEFAULT_CHECKLIST = [
  { title: "Tentukan tanggal pernikahan", category: "Lainnya", isDone: false, dueDate: "", sortOrder: 0 },
  { title: "Booking venue & gedung", category: "Venue", isDone: false, dueDate: "", sortOrder: 1 },
  { title: "Tentukan konsep & tema dekorasi", category: "Dekorasi", isDone: false, dueDate: "", sortOrder: 2 },
  { title: "Pilih & booking fotografer", category: "Dokumentasi", isDone: false, dueDate: "", sortOrder: 3 },
  { title: "Pilih & booking videografer", category: "Dokumentasi", isDone: false, dueDate: "", sortOrder: 4 },
  { title: "Booking catering", category: "Catering", isDone: false, dueDate: "", sortOrder: 5 },
  { title: "Pilih paket undangan digital", category: "Undangan", isDone: false, dueDate: "", sortOrder: 6 },
  { title: "Buat & sebarkan undangan", category: "Undangan", isDone: false, dueDate: "", sortOrder: 7 },
  { title: "Booking makeup artist pengantin", category: "Baju", isDone: false, dueDate: "", sortOrder: 8 },
  { title: "Fitting gaun pengantin", category: "Baju", isDone: false, dueDate: "", sortOrder: 9 },
  { title: "Fitting jas pengantin pria", category: "Baju", isDone: false, dueDate: "", sortOrder: 10 },
  { title: "Booking dekorasi bunga & pelaminan", category: "Dekorasi", isDone: false, dueDate: "", sortOrder: 11 },
  { title: "Persiapan seserahan & mahar", category: "Lainnya", isDone: false, dueDate: "", sortOrder: 12 },
  { title: "Booking live music / band / DJ", category: "Hiburan", isDone: false, dueDate: "", sortOrder: 13 },
  { title: "Konfirmasi jumlah tamu", category: "Catering", isDone: false, dueDate: "", sortOrder: 14 },
  { title: "Tes food tasting catering", category: "Catering", isDone: false, dueDate: "", sortOrder: 15 },
  { title: "Gladi resik prosesi pernikahan", category: "Lainnya", isDone: false, dueDate: "", sortOrder: 16 },
  { title: "Siapkan dokumen pernikahan (KUA/Catatan Sipil)", category: "Lainnya", isDone: false, dueDate: "", sortOrder: 17 },
  { title: "Kirim draft undangan digital ke pasangan", category: "Undangan", isDone: false, dueDate: "", sortOrder: 18 },
  { title: "Setup QR check-in tamu", category: "Undangan", isDone: false, dueDate: "", sortOrder: 19 },
];

function formatRp(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

export default function DashboardPlanner() {
  const { toast } = useToast();
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Lainnya");
  const [newDueDate, setNewDueDate] = useState("");
  const [budgetDialog, setBudgetDialog] = useState(false);
  const [editBudget, setEditBudget] = useState<BudgetItem | null>(null);
  const [budgetForm, setBudgetForm] = useState({ category: "Lainnya", itemName: "", plannedAmount: "", actualAmount: "0", isPaid: false, notes: "" });

  const { data: checklist = [], isLoading: clLoading } = useQuery<ChecklistItem[]>({ queryKey: ["/api/checklist"] });
  const { data: budget = [], isLoading: budgetLoading } = useQuery<BudgetItem[]>({ queryKey: ["/api/budget"] });

  const bulkCreate = useMutation({
    mutationFn: (items: object[]) => apiRequest("POST", "/api/checklist/bulk", items),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/checklist"] }),
  });

  useEffect(() => {
    if (!clLoading && checklist.length === 0) {
      bulkCreate.mutate(DEFAULT_CHECKLIST);
    }
  }, [clLoading, checklist.length]);

  const addItem = useMutation({
    mutationFn: (item: object) => apiRequest("POST", "/api/checklist", item),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/checklist"] }); setNewTitle(""); },
  });

  const toggleItem = useMutation({
    mutationFn: ({ id, isDone }: { id: string; isDone: boolean }) => apiRequest("PUT", `/api/checklist/${id}`, { isDone }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/checklist"] }),
  });

  const deleteItem = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/checklist/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/checklist"] }),
  });

  const addBudget = useMutation({
    mutationFn: (item: object) => apiRequest("POST", "/api/budget", item),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/budget"] }); setBudgetDialog(false); setBudgetForm({ category: "Lainnya", itemName: "", plannedAmount: "", actualAmount: "0", isPaid: false, notes: "" }); },
  });

  const updateBudget = useMutation({
    mutationFn: ({ id, data }: { id: string; data: object }) => apiRequest("PUT", `/api/budget/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/budget"] }); setBudgetDialog(false); setEditBudget(null); },
  });

  const deleteBudget = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/budget/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/budget"] }),
  });

  const doneCount = checklist.filter(i => i.isDone).length;
  const totalCount = checklist.length;
  const progress = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const totalPlanned = budget.reduce((s, i) => s + i.plannedAmount, 0);
  const totalActual = budget.reduce((s, i) => s + (i.actualAmount || 0), 0);

  const budgetByCategory = BUDGET_CATEGORIES.map(cat => ({
    cat,
    planned: budget.filter(i => i.category === cat).reduce((s, i) => s + i.plannedAmount, 0),
    actual: budget.filter(i => i.category === cat).reduce((s, i) => s + (i.actualAmount || 0), 0),
  })).filter(c => c.planned > 0 || c.actual > 0);

  const groupedChecklist = CHECKLIST_CATEGORIES.map(cat => ({
    cat,
    items: checklist.filter(i => i.category === cat),
  })).filter(g => g.items.length > 0);

  const handleSaveBudget = () => {
    const data = {
      category: budgetForm.category,
      itemName: budgetForm.itemName,
      plannedAmount: Number(budgetForm.plannedAmount) || 0,
      actualAmount: Number(budgetForm.actualAmount) || 0,
      isPaid: budgetForm.isPaid,
      notes: budgetForm.notes,
    };
    if (editBudget) {
      updateBudget.mutate({ id: editBudget.id, data });
    } else {
      addBudget.mutate(data);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Perencana Pernikahan</h1>
          <p className="text-muted-foreground">Checklist dan anggaran pernikahanmu</p>
        </div>

        <Tabs defaultValue="checklist">
          <TabsList className="mb-6">
            <TabsTrigger value="checklist" data-testid="tab-checklist">Checklist</TabsTrigger>
            <TabsTrigger value="budget" data-testid="tab-budget">Anggaran</TabsTrigger>
          </TabsList>

          <TabsContent value="checklist">
            <Card className="mb-4">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium">{doneCount}/{totalCount} tugas selesai</p>
                  <span className="text-sm text-muted-foreground">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" data-testid="progress-checklist" />
              </CardContent>
            </Card>

            <Card className="mb-4">
              <CardContent className="pt-4 pb-4">
                <div className="flex gap-2">
                  <Input
                    data-testid="input-checklist-title"
                    placeholder="Tambah tugas baru..."
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" && newTitle) addItem.mutate({ title: newTitle, category: newCategory, dueDate: newDueDate }); }}
                    className="flex-1"
                  />
                  <Select value={newCategory} onValueChange={setNewCategory}>
                    <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                    <SelectContent>{CHECKLIST_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                  <Input type="date" value={newDueDate} onChange={e => setNewDueDate(e.target.value)} className="w-36" />
                  <Button data-testid="button-add-checklist" onClick={() => { if (newTitle) addItem.mutate({ title: newTitle, category: newCategory, dueDate: newDueDate }); }} disabled={!newTitle || addItem.isPending}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {clLoading ? (
              <div className="text-center py-10 text-muted-foreground">Memuat checklist...</div>
            ) : (
              <div className="space-y-4">
                {groupedChecklist.map(group => (
                  <Card key={group.cat}>
                    <CardHeader className="py-3 px-4">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-medium">{group.cat}</CardTitle>
                        <Badge variant="outline" className="text-xs">
                          {group.items.filter(i => i.isDone).length}/{group.items.length}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="py-0 pb-3">
                      <ul className="space-y-2">
                        {group.items.map(item => (
                          <li key={item.id} className="flex items-center gap-3 px-1" data-testid={`item-checklist-${item.id}`}>
                            <Checkbox
                              checked={!!item.isDone}
                              data-testid={`checkbox-${item.id}`}
                              onCheckedChange={v => toggleItem.mutate({ id: item.id, isDone: !!v })}
                            />
                            <span className={`flex-1 text-sm ${item.isDone ? "line-through text-muted-foreground" : ""}`}>{item.title}</span>
                            {item.dueDate && <span className="text-xs text-muted-foreground">{item.dueDate}</span>}
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 opacity-40 hover:opacity-100" data-testid={`button-delete-checklist-${item.id}`} onClick={() => deleteItem.mutate(item.id)}>
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="budget">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardContent className="pt-4 pb-3">
                  <p className="text-sm text-muted-foreground">Total Budget</p>
                  <p className="text-xl font-bold text-blue-600">{formatRp(totalPlanned)}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 pb-3">
                  <p className="text-sm text-muted-foreground">Total Realisasi</p>
                  <p className="text-xl font-bold text-amber-600">{formatRp(totalActual)}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 pb-3">
                  <p className="text-sm text-muted-foreground">Sisa Anggaran</p>
                  <p className={`text-xl font-bold ${totalPlanned - totalActual >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {formatRp(totalPlanned - totalActual)}
                  </p>
                </CardContent>
              </Card>
            </div>

            {budgetByCategory.length > 0 && (
              <Card className="mb-6">
                <CardHeader className="py-3 px-4">
                  <CardTitle className="text-sm">Perbandingan Budget vs Realisasi per Kategori</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={budgetByCategory} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                      <XAxis dataKey="cat" tick={{ fontSize: 11 }} />
                      <YAxis tickFormatter={v => `${(v / 1000000).toFixed(1)}jt`} tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(v: number) => formatRp(v)} />
                      <Legend />
                      <Bar dataKey="planned" name="Budget" fill="#3b82f6" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="actual" name="Realisasi" fill="#f59e0b" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            <div className="flex justify-between items-center mb-3">
              <h3 className="font-medium">Rincian Anggaran</h3>
              <Button size="sm" data-testid="button-add-budget" onClick={() => { setEditBudget(null); setBudgetForm({ category: "Lainnya", itemName: "", plannedAmount: "", actualAmount: "0", isPaid: false, notes: "" }); setBudgetDialog(true); }}>
                <Plus className="w-4 h-4 mr-1" />Tambah Item
              </Button>
            </div>

            {budgetLoading ? (
              <div className="text-center py-10 text-muted-foreground">Memuat anggaran...</div>
            ) : budget.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-muted-foreground">
                  <PiggyBank className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p>Belum ada item anggaran. Tambahkan yang pertama!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="rounded-lg border overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-3 font-medium">Item</th>
                      <th className="text-left p-3 font-medium">Kategori</th>
                      <th className="text-right p-3 font-medium">Budget</th>
                      <th className="text-right p-3 font-medium">Realisasi</th>
                      <th className="text-center p-3 font-medium">Lunas</th>
                      <th className="p-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {budget.map(item => (
                      <tr key={item.id} className="border-t hover:bg-muted/50" data-testid={`row-budget-${item.id}`}>
                        <td className="p-3 font-medium">{item.itemName}</td>
                        <td className="p-3"><Badge variant="outline" className="text-xs">{item.category}</Badge></td>
                        <td className="p-3 text-right">{formatRp(item.plannedAmount)}</td>
                        <td className="p-3 text-right">{formatRp(item.actualAmount || 0)}</td>
                        <td className="p-3 text-center">
                          <Checkbox checked={!!item.isPaid} onCheckedChange={v => updateBudget.mutate({ id: item.id, data: { isPaid: !!v } })} data-testid={`checkbox-paid-${item.id}`} />
                        </td>
                        <td className="p-3 flex gap-1">
                          <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => { setEditBudget(item); setBudgetForm({ category: item.category, itemName: item.itemName, plannedAmount: String(item.plannedAmount), actualAmount: String(item.actualAmount || 0), isPaid: !!item.isPaid, notes: item.notes || "" }); setBudgetDialog(true); }}>Edit</Button>
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => deleteBudget.mutate(item.id)}><Trash2 className="w-3 h-3" /></Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </TabsContent>
        </Tabs>

        <Dialog open={budgetDialog} onOpenChange={v => { setBudgetDialog(v); if (!v) setEditBudget(null); }}>
          <DialogContent className="max-w-sm">
            <DialogHeader><DialogTitle>{editBudget ? "Edit Item" : "Tambah Item Anggaran"}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Nama Item</Label>
                <Input data-testid="input-budget-name" placeholder="Contoh: Sewa gedung" value={budgetForm.itemName} onChange={e => setBudgetForm(f => ({ ...f, itemName: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <Label>Kategori</Label>
                <Select value={budgetForm.category} onValueChange={v => setBudgetForm(f => ({ ...f, category: v }))}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{BUDGET_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>Budget (Rp)</Label>
                  <Input data-testid="input-budget-planned" type="number" placeholder="0" value={budgetForm.plannedAmount} onChange={e => setBudgetForm(f => ({ ...f, plannedAmount: e.target.value }))} className="mt-1" />
                </div>
                <div>
                  <Label>Realisasi (Rp)</Label>
                  <Input data-testid="input-budget-actual" type="number" placeholder="0" value={budgetForm.actualAmount} onChange={e => setBudgetForm(f => ({ ...f, actualAmount: e.target.value }))} className="mt-1" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox checked={budgetForm.isPaid} onCheckedChange={v => setBudgetForm(f => ({ ...f, isPaid: !!v }))} id="is-paid" />
                <Label htmlFor="is-paid">Sudah dibayar</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setBudgetDialog(false); setEditBudget(null); }}>Batal</Button>
              <Button data-testid="button-save-budget" onClick={handleSaveBudget} disabled={!budgetForm.itemName || addBudget.isPending || updateBudget.isPending}>
                {addBudget.isPending || updateBudget.isPending ? "Menyimpan..." : "Simpan"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
