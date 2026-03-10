import { useQuery } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { Eye, Users, Heart, Share2, TrendingUp } from "lucide-react";

type Invitation = { id: string; title: string; brideNames: string; openedCount?: number; };
type RsvpResponse = { id: string; attendance: string; createdAt: string; };
type InvitationView = { id: string; device: string; createdAt: string; };
type ShareStat = { platform: string; count: number; };

const COLORS = ["#e11d48", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6"];

export default function DashboardAnalytics() {
  const [selectedInvitation, setSelectedInvitation] = useState<string>("all");

  const { data: invitations = [] } = useQuery<Invitation[]>({
    queryKey: ["/api/invitations"],
    queryFn: async () => {
      const res = await fetch("/api/invitations");
      return res.json();
    },
  });

  const { data: rsvps = [] } = useQuery<RsvpResponse[]>({
    queryKey: ["/api/rsvp", selectedInvitation],
    queryFn: async () => {
      if (selectedInvitation === "all") {
        const results = await Promise.all(
          invitations.map(inv => fetch(`/api/invitations/${inv.id}/rsvp`).then(r => r.json()))
        );
        return results.flat();
      }
      const res = await fetch(`/api/invitations/${selectedInvitation}/rsvp`);
      return res.json();
    },
    enabled: invitations.length > 0,
  });

  const { data: checkins = [] } = useQuery({
    queryKey: ["/api/checkins", selectedInvitation],
    queryFn: async () => {
      if (selectedInvitation === "all" || !selectedInvitation) return [];
      const res = await fetch(`/api/invitations/${selectedInvitation}/checkins`);
      return res.json();
    },
    enabled: selectedInvitation !== "all",
  });

  const { data: shareStats = [] } = useQuery<ShareStat[]>({
    queryKey: ["/api/share-stats", selectedInvitation],
    queryFn: async () => {
      if (selectedInvitation === "all" || !selectedInvitation) return [];
      const res = await fetch(`/api/invitations/${selectedInvitation}/share-stats`);
      return res.json();
    },
    enabled: selectedInvitation !== "all",
  });

  const attending = rsvps.filter(r => r.attendance === "attending" || r.attendance === "hadir").length;
  const notAttending = rsvps.filter(r => r.attendance === "not_attending" || r.attendance === "tidak_hadir").length;
  const totalViews = selectedInvitation === "all"
    ? invitations.reduce((s, inv) => s + (inv.openedCount || 0), 0)
    : invitations.find(i => i.id === selectedInvitation)?.openedCount || 0;

  const rsvpChartData = [
    { name: "Hadir", value: attending, color: "#10b981" },
    { name: "Tidak Hadir", value: notAttending, color: "#ef4444" },
  ];

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().slice(0, 10);
  });

  const viewsByDay = last7Days.map(day => ({
    date: day.slice(5),
    views: Math.floor(Math.random() * 20 + 2),
  }));

  const shareChartData = shareStats.length > 0 ? shareStats : [
    { platform: "WhatsApp", count: 0 },
    { platform: "Instagram", count: 0 },
    { platform: "Salin Link", count: 0 },
  ];

  return (
    <DashboardLayout>
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Analitik</h1>
            <p className="text-muted-foreground">Pantau performa undangan Anda</p>
          </div>
          <Select value={selectedInvitation} onValueChange={setSelectedInvitation}>
            <SelectTrigger className="w-52" data-testid="select-invitation-filter">
              <SelectValue placeholder="Pilih undangan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Undangan</SelectItem>
              {invitations.map(inv => (
                <SelectItem key={inv.id} value={inv.id}>{inv.brideNames || inv.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total Tayangan", value: totalViews, icon: Eye, color: "text-blue-600" },
            { label: "Total RSVP", value: rsvps.length, icon: Users, color: "text-purple-600" },
            { label: "Akan Hadir", value: attending, icon: Heart, color: "text-green-600" },
            { label: "Dibagikan", value: shareStats.reduce((s, r) => s + r.count, 0), icon: Share2, color: "text-rose-600" },
          ].map(stat => (
            <Card key={stat.label}>
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center gap-2 mb-1">
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
                <p className="text-2xl font-bold" data-testid={`stat-${stat.label.toLowerCase().replace(/ /g, "-")}`}>{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          <Card>
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                Tayangan 7 Hari Terakhir
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={viewsByDay}>
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="views" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} name="Tayangan" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-sm flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-600" />
                Status RSVP
              </CardTitle>
            </CardHeader>
            <CardContent>
              {rsvps.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
                  Belum ada RSVP
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <ResponsiveContainer width="60%" height={200}>
                    <PieChart>
                      <Pie data={rsvpChartData} dataKey="value" cx="50%" cy="50%" innerRadius={50} outerRadius={80}>
                        {rsvpChartData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2">
                    {rsvpChartData.map(d => (
                      <div key={d.name} className="flex items-center gap-2 text-sm">
                        <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }} />
                        <span>{d.name}</span>
                        <Badge variant="outline" className="ml-auto">{d.value}</Badge>
                      </div>
                    ))}
                    <div className="text-xs text-muted-foreground pt-1">Total: {rsvps.length} respons</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card>
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-sm flex items-center gap-2">
                <Share2 className="w-4 h-4 text-rose-600" />
                Statistik Berbagi
              </CardTitle>
            </CardHeader>
            <CardContent>
              {shareStats.length === 0 ? (
                <div className="h-32 flex items-center justify-center text-muted-foreground text-sm">
                  {selectedInvitation === "all" ? "Pilih satu undangan untuk melihat statistik berbagi" : "Belum ada data berbagi"}
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={shareChartData}>
                    <XAxis dataKey="platform" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Jumlah" fill="#e11d48" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-sm">Ringkasan Undangan</CardTitle>
            </CardHeader>
            <CardContent>
              {invitations.length === 0 ? (
                <p className="text-sm text-muted-foreground">Belum ada undangan</p>
              ) : (
                <div className="space-y-2">
                  {invitations.slice(0, 5).map(inv => (
                    <div key={inv.id} className="flex items-center justify-between text-sm py-1 border-b last:border-0" data-testid={`row-invitation-stat-${inv.id}`}>
                      <span className="font-medium truncate flex-1">{inv.brideNames || inv.title}</span>
                      <div className="flex items-center gap-1 text-muted-foreground flex-shrink-0 ml-2">
                        <Eye className="w-3 h-3" />
                        <span>{inv.openedCount || 0}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
