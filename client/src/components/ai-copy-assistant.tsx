import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Wand2, Copy, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AiCopyAssistantProps {
  brideName?: string;
  groomName?: string;
  onInsert: (field: string, text: string) => void;
}

type Tone = "Formal" | "Romantis" | "Modern" | "Islami";
type Language = "Bahasa Indonesia" | "English";
type Length = "Singkat" | "Sedang" | "Panjang";

const TEMPLATES = {
  Formal: {
    openings: [
      "Dengan memohon ridho Allah SWT, kami mengundang kehadiran Bapak/Ibu/Saudara/i pada pernikahan {groomName} dan {brideName}.",
      "Bersama keluarga besar, kami menyampaikan undangan pernikahan putra-putri kami, {groomName} dan {brideName}."
    ],
    quotes: [
      "'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu isteri-isteri dari jenismu sendiri.' (QS. Ar-Rum: 21)",
      "'Menikah adalah ibadah yang menyempurnakan separuh agama.'"
    ],
    loveQuotes: [
      "Pernikahan adalah awal dari pengabdian panjang.",
      "Membangun keluarga yang kokoh di atas pondasi iman."
    ],
    ctaTexts: [
      "Dengan hormat, kami memohon kehadiran Bapak/Ibu/Saudara/i.",
      "Kami sangat mengharapkan kehadiran Anda di hari bahagia kami."
    ],
    closings: [
      "Merupakan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir. Atas kehadiran dan doa restu, kami ucapkan terima kasih.",
      "Mohon doa restu agar pernikahan kami menjadi sakinah, mawaddah, warahmah."
    ]
  },
  Romantis: {
    openings: [
      "Cinta adalah perjalanan yang indah, dan kami ingin mengawalinya bersama kalian. {groomName} & {brideName} mengundangmu untuk menjadi bagian dari hari istimewa kami.",
      "Dua hati yang bersatu, satu janji yang abadi. {groomName} dan {brideName} dengan bahagia mengundang kehadiranmu."
    ],
    quotes: [
      "'Kamu adalah tempat pulang yang selalu aku rindukan.'",
      "'Cinta bukan tentang menemukan orang yang sempurna, tapi tentang melihat orang yang tidak sempurna dengan cara yang sempurna.'"
    ],
    loveQuotes: [
      "Setiap kisah cinta itu indah, tapi kisah kita adalah favoritku.",
      "Bersamamu, selamanya terasa belum cukup."
    ],
    ctaTexts: [
      "Datang ya untuk melihat kami memulai babak baru!",
      "Kehadiranmu akan melengkapi kebahagiaan kami."
    ],
    closings: [
      "Kehadiranmu akan menjadi kenangan terindah di hari pernikahan kami. Dengan cinta, {groomName} & {brideName}",
      "Mari rayakan momen cinta bersama kami!"
    ]
  },
  Modern: {
    openings: [
      "Hey! {groomName} & {brideName} are getting married! Yuk hadir dan rayakan bersama kami.",
      "It's official! Kami resmi menikah dan sangat excited untuk merayakannya bersama kalian semua!"
    ],
    quotes: [
      "'Love is friendship set on fire.'",
      "'Bersamamu, setiap hari adalah petualangan baru.'"
    ],
    loveQuotes: [
      "You + Me = Forever.",
      "Adventure awaits, and I'm glad it's with you."
    ],
    ctaTexts: [
      "Save the date and join the party!",
      "Don't miss out on our special day!"
    ],
    closings: [
      "Jangan lupa hadir ya! See you there! — {groomName} & {brideName}",
      "RSVP segera dan siapkan diri untuk pesta yang epic! With love, {groomName} & {brideName}"
    ]
  },
  Islami: {
    openings: [
      "Bismillahirrahmanirrahim. Dengan mengharap ridho dan berkah Allah SWT, kami mengundang kehadiran Bapak/Ibu/Saudara/i pada walimatul ursy {groomName} dan {brideName}.",
      "Alhamdulillah, atas izin Allah SWT, kami akan melangsungkan pernikahan. {groomName} & {brideName} mengundang kehadiranmu."
    ],
    quotes: [
      "'Dan kawinkanlah orang-orang yang sendirian di antara kamu.' (QS. An-Nur: 32)",
      "'Tidaklah terlihat sesuatu yang lebih indah bagi dua orang yang saling mencintai selain pernikahan.' (HR. Ibnu Majah)"
    ],
    loveQuotes: [
      "Mencintaimu karena Allah.",
      "Semoga Allah memberkahi pernikahan ini."
    ],
    ctaTexts: [
      "Dengan mengharap ridho Allah, kami mengundang kehadiran Bapak/Ibu.",
      "Kami mengundang Saudara/i untuk hadir dalam majelis pernikahan kami."
    ],
    closings: [
      "Mohon doa restu agar pernikahan kami menjadi pernikahan yang sakinah, mawaddah, warahmah. Barakallahu lakuma.",
      "Doa dan kehadiran Bapak/Ibu/Saudara/i merupakan anugerah terindah bagi kami. Jazakumullahu khairan."
    ]
  }
};

export function AICopyAssistant({
  brideName = "Mempelai Wanita",
  groomName = "Mempelai Pria",
  onInsert,
}: AiCopyAssistantProps) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [tone, setTone] = useState<Tone>("Formal");
  const [language, setLanguage] = useState<Language>("Bahasa Indonesia");
  const [length, setLength] = useState<Length>("Sedang");
  const [results, setResults] = useState<{ label: string; field: string; text: string }[] | null>(null);

  const generate = () => {
    const selectedTemplates = TEMPLATES[tone];
    const hashtag = `#PernikahanImpian${groomName.replace(/\s+/g, "")}${brideName.replace(/\s+/g, "")}`;
    
    const replacePlaceholders = (text: string) => {
      let processed = text
        .replace(/{groomName}/g, groomName)
        .replace(/{brideName}/g, brideName)
        .replace(/{hashtag}/g, hashtag);
      
      if (length === "Singkat" && processed.length > 100) {
        processed = processed.substring(0, 100) + "...";
      } else if (length === "Panjang") {
        processed = processed + " Kami sangat menantikan kehadiran Anda di momen yang sangat spesial ini.";
      }
      
      return processed;
    };

    const items = [
      {
        label: "Kata Pembuka",
        field: "openingText",
        text: replacePlaceholders(selectedTemplates.openings[Math.floor(Math.random() * selectedTemplates.openings.length)]),
      },
      {
        label: "Quote / Ayat",
        field: "quoteText",
        text: replacePlaceholders(selectedTemplates.quotes[Math.floor(Math.random() * selectedTemplates.quotes.length)]),
      },
      {
        label: "Kutipan Cinta",
        field: "loveQuote",
        text: replacePlaceholders(selectedTemplates.loveQuotes[Math.floor(Math.random() * selectedTemplates.loveQuotes.length)]),
      },
      {
        label: "Teks Ajakan Hadir",
        field: "ctaText",
        text: replacePlaceholders(selectedTemplates.ctaTexts[Math.floor(Math.random() * selectedTemplates.ctaTexts.length)]),
      },
      {
        label: "Hashtag Pernikahan",
        field: "hashtag",
        text: hashtag,
      },
      {
        label: "Pesan Penutup",
        field: "closingText",
        text: replacePlaceholders(selectedTemplates.closings[Math.floor(Math.random() * selectedTemplates.closings.length)]),
      },
    ];

    setResults(items);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      description: "Teks berhasil disalin ke clipboard",
    });
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        data-testid="button-ai-copy-assistant"
        className="gap-2 text-xs"
      >
        <Wand2 className="h-3.5 w-3.5" />
        AI Copy Assistant
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>AI Copy Assistant</DialogTitle>
          <DialogDescription>Dibuat dengan Template Cerdas</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Tone</Label>
              <Select value={tone} onValueChange={(v) => setTone(v as Tone)}>
                <SelectTrigger data-testid="select-tone">
                  <SelectValue placeholder="Pilih Tone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Formal">Formal</SelectItem>
                  <SelectItem value="Romantis">Romantis</SelectItem>
                  <SelectItem value="Modern">Modern</SelectItem>
                  <SelectItem value="Islami">Islami</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Bahasa</Label>
              <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
                <SelectTrigger data-testid="select-language">
                  <SelectValue placeholder="Pilih Bahasa" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Bahasa Indonesia">Bahasa Indonesia</SelectItem>
                  <SelectItem value="English">English</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Panjang Teks</Label>
              <Select value={length} onValueChange={(v) => setLength(v as Length)}>
                <SelectTrigger data-testid="select-length">
                  <SelectValue placeholder="Pilih Panjang" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Singkat">Singkat</SelectItem>
                  <SelectItem value="Sedang">Sedang</SelectItem>
                  <SelectItem value="Panjang">Panjang</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button 
            className="w-full" 
            onClick={generate}
            data-testid="button-generate"
          >
            <Wand2 className="w-4 h-4 mr-2" />
            Generate
          </Button>

          {results && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {results.map((item, idx) => (
                <Card key={idx} className="bg-muted/50 border-none">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        {item.label}
                      </span>
                      <p className="text-sm text-foreground mt-1 line-clamp-3">
                        {item.text}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => copyToClipboard(item.text)}
                        data-testid={`button-copy-${idx}`}
                      >
                        <Copy className="w-3 h-3 mr-1" />
                        Salin
                      </Button>
                      <Button
                        variant="default"
                        size="sm"
                        className="flex-1"
                        onClick={() => onInsert(item.field, item.text)}
                        data-testid={`button-use-${idx}`}
                      >
                        <Check className="w-3 h-3 mr-1" />
                        Gunakan
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <p className="text-[10px] text-center text-muted-foreground italic">
            Teks dibuat menggunakan template. Sesuaikan dengan kebutuhan kamu.
          </p>
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
}
