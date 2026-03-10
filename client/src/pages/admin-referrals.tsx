import { useQuery } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Users, BarChart3, Tag } from "lucide-react";

type ReferralCode = {
  id: string;
  code: string;
  totalReferrals: number;
  createdAt: string;
  userEmail: string;
  userName: string;
};

export default function AdminReferrals() {
  const { data: referrals = [], isLoading } = useQuery<ReferralCode[]>({
    queryKey: ["/api/admin/referrals"],
  });

  const stats = {
    totalCodes: referrals.length,
    totalUsage: referrals.reduce((sum, r) => sum + (r.totalReferrals || 0), 0),
  };

  return (
    <DashboardLayout isAdmin>
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Ringkasan Referral</h1>
          <p className="text-muted-foreground">Lihat performa kode referral pengguna</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card data-testid="card-stats-total-codes">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Total Referral Code</CardTitle>
              <Tag className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalCodes}</div>
            </CardContent>
          </Card>
          <Card data-testid="card-stats-total-usage">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Total Penggunaan</CardTitle>
              <Users className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsage}</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User Email</TableHead>
                  <TableHead>Kode Referral</TableHead>
                  <TableHead>Total Referral</TableHead>
                  <TableHead>Tanggal Daftar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-10">Memuat data...</TableCell></TableRow>
                ) : referrals.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-10 text-muted-foreground">Belum ada referral</TableCell></TableRow>
                ) : (
                  referrals.map((ref) => (
                    <TableRow key={ref.id} data-testid={`row-referral-${ref.id}`}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{ref.userName || "—"}</p>
                          <p className="text-xs text-muted-foreground">{ref.userEmail}</p>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono font-bold text-primary">{ref.code}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <BarChart3 className="w-3 h-3 text-muted-foreground" />
                          {ref.totalReferrals}
                        </div>
                      </TableCell>
                      <TableCell>
                        {new Date(ref.createdAt).toLocaleDateString("id-ID")}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
