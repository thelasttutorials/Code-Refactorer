import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute } from "wouter";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  CheckCircle2,
  Users,
  UserCheck,
  QrCode,
  Loader2,
  Heart,
  User,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Guest, GuestCheckin } from "@shared/schema";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";

export default function GuestCheckinPage() {
  const { toast } = useToast();
  const [, params] = useRoute("/checkin/:invitationId");
  const invitationId = params?.invitationId;

  const [search, setSearch] = useState("");

  const { data: guests, isLoading: isLoadingGuests } = useQuery<Guest[]>({
    queryKey: ["/api/invitations", invitationId, "guests"],
    enabled: !!invitationId,
  });

  const { data: stats } = useQuery<{
    total: number;
    invited: number;
    rsvpConfirmed: number;
    rsvpDeclined: number;
    checkedIn: number;
  }>({
    queryKey: ["/api/invitations", invitationId, "guest-stats"],
    enabled: !!invitationId,
  });

  const { data: recentCheckins } = useQuery<GuestCheckin[]>({
    queryKey: ["/api/invitations", invitationId, "checkins"],
    enabled: !!invitationId,
  });

  const checkinMutation = useMutation({
    mutationFn: async (token: string) => {
      return apiRequest("POST", "/api/guests/checkin-public", { token });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/invitations", invitationId, "guests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/invitations", invitationId, "guest-stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/invitations", invitationId, "checkins"] });
      toast({ 
        title: "Check-in Berhasil!", 
        description: `Selamat datang, ${(data as any).name || "Tamu"}` 
      });
      setSearch("");
    },
    onError: (error: any) => {
      toast({ 
        title: "Check-in Gagal", 
        description: error.message || "Tamu tidak ditemukan atau sudah check-in",
        variant: "destructive"
      });
    },
  });

  const filteredGuests = useMemo(() => {
    if (!guests || !search) return [];
    return guests.filter((g) => 
      g.name.toLowerCase().includes(search.toLowerCase()) || 
      (g.guestToken && g.guestToken.includes(search))
    ).slice(0, 5);
  }, [guests, search]);

  if (!invitationId) return <div>Invalid Invitation ID</div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8">
      <div className="max-w-md mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 mb-2">
            <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
            <span className="text-2xl font-bold">WedSaaS</span>
          </div>
          <h1 className="text-xl font-bold text-foreground">Staff Check-in</h1>
          <p className="text-sm text-muted-foreground">Pindai atau cari tamu untuk melakukan check-in</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="hover-elevate">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <Users className="w-5 h-5 text-blue-500 mb-1" />
              <p className="text-2xl font-bold" data-testid="text-total-guests">{stats?.total || 0}</p>
              <p className="text-xs text-muted-foreground font-medium uppercase">Total Tamu</p>
            </CardContent>
          </Card>
          <Card className="hover-elevate">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <UserCheck className="w-5 h-5 text-green-500 mb-1" />
              <p className="text-2xl font-bold" data-testid="text-checked-in">{stats?.checkedIn || 0}</p>
              <p className="text-xs text-muted-foreground font-medium uppercase">Hadir</p>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card className="border-primary/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <QrCode className="w-5 h-5 text-primary" /> Check-in Tamu
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Cari nama atau input token..." 
                className="pl-9 h-12 text-lg"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                data-testid="input-checkin-search"
              />
            </div>

            <div className="space-y-2">
              {filteredGuests.map((guest) => (
                <div 
                  key={guest.id} 
                  className="p-3 rounded-lg border border-border bg-card flex items-center justify-between gap-3"
                  data-testid={`guest-result-${guest.id}`}
                >
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{guest.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {guest.category} • {guest.guestCount} orang
                    </p>
                  </div>
                  {guest.checkedIn ? (
                    <Badge variant="outline" className="text-green-600 bg-green-50 border-green-200">
                      Hadir
                    </Badge>
                  ) : (
                    <Button 
                      size="sm" 
                      onClick={() => checkinMutation.mutate(guest.guestToken || "")}
                      disabled={checkinMutation.isPending}
                      data-testid={`button-checkin-${guest.id}`}
                    >
                      Check-in
                    </Button>
                  )}
                </div>
              ))}
              {search && filteredGuests.length === 0 && !isLoadingGuests && (
                <p className="text-center text-sm text-muted-foreground py-4">Tamu tidak ditemukan</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Check-ins */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Check-in Terakhir
          </h2>
          <div className="space-y-2">
            {recentCheckins?.slice(0, 5).map((checkin) => (
              <div key={checkin.id} className="flex items-center gap-3 p-3 bg-card rounded-lg border border-border">
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-slate-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{checkin.guestName}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {format(new Date(checkin.checkinTime), "HH:mm:ss", { locale: idLocale })}
                  </p>
                </div>
                <CheckCircle2 className="w-4 h-4 text-green-500" />
              </div>
            ))}
            {(!recentCheckins || recentCheckins.length === 0) && (
              <Card className="bg-transparent border-dashed">
                <CardContent className="p-6 text-center text-sm text-muted-foreground">
                  Belum ada tamu yang check-in
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
