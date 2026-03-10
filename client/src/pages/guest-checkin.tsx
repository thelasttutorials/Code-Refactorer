import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2, Heart, QrCode } from "lucide-react";

type CheckinResult = { success: boolean; message?: string; guestName?: string; checkinTime?: string; };

export default function GuestCheckin() {
  const [, params] = useRoute("/checkin/:invitationId/:rsvpId");
  const invitationId = params?.invitationId;
  const rsvpId = params?.rsvpId;

  const [state, setState] = useState<"loading" | "success" | "error" | "already">("loading");
  const [result, setResult] = useState<CheckinResult | null>(null);

  useEffect(() => {
    if (!invitationId) return;

    const doCheckin = async () => {
      try {
        const body: Record<string, string> = { invitationId, guestName: "Tamu" };
        if (rsvpId && rsvpId !== "unknown") body.rsvpId = rsvpId;

        const res = await fetch("/api/checkin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        if (res.ok) {
          const data = await res.json();
          setResult({ success: true, guestName: data.guestName, checkinTime: data.checkinTime });
          setState("success");
        } else {
          const err = await res.json();
          setResult({ success: false, message: err.message });
          setState("error");
        }
      } catch {
        setResult({ success: false, message: "Terjadi kesalahan. Coba lagi." });
        setState("error");
      }
    };

    doCheckin();
  }, [invitationId, rsvpId]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950/20 dark:to-pink-950/20 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 mb-2">
            <Heart className="w-6 h-6 text-rose-500" />
            <span className="text-xl font-bold">WedSaaS</span>
          </div>
          <p className="text-muted-foreground text-sm">Check-in Tamu Undangan</p>
        </div>

        <Card>
          <CardContent className="pt-8 pb-8 text-center">
            {state === "loading" && (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="text-muted-foreground">Memproses check-in...</p>
              </div>
            )}

            {state === "success" && (
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9 text-green-600" data-testid="icon-checkin-success" />
                </div>
                <h2 className="text-xl font-bold text-green-700 dark:text-green-400">Check-in Berhasil!</h2>
                {result?.guestName && result.guestName !== "Tamu" && (
                  <p className="text-muted-foreground">Selamat datang, <strong>{result.guestName}</strong>!</p>
                )}
                <p className="text-muted-foreground">Selamat menikmati acara pernikahan yang berbahagia 💕</p>
                {result?.checkinTime && (
                  <p className="text-xs text-muted-foreground">
                    Waktu: {new Date(result.checkinTime).toLocaleString("id-ID")}
                  </p>
                )}
              </div>
            )}

            {state === "error" && (
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <XCircle className="w-9 h-9 text-red-600" data-testid="icon-checkin-error" />
                </div>
                <h2 className="text-xl font-bold text-red-700 dark:text-red-400">Check-in Gagal</h2>
                <p className="text-muted-foreground text-sm">{result?.message || "QR code tidak valid atau sudah kadaluarsa."}</p>
                <Button variant="outline" onClick={() => window.location.reload()}>Coba Lagi</Button>
              </div>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-4">
          Powered by WedSaaS — Undangan Digital Indonesia
        </p>
      </div>
    </div>
  );
}
