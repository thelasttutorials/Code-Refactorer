import { storage } from "./storage";
import { hashPassword } from "./auth";

function log(msg: string) { console.log(`[seed] ${msg}`); }

const DEMO_THEMES = [
  {
    name: "Classic Elegant",
    slug: "classic-elegant",
    description: "Keanggunan abadi dengan nuansa gelap mewah, font klasik, dan aksen emas timeless. Cocok untuk pernikahan formal dan berkelas.",
    status: "published",
    thumbnailUrl: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&q=80",
    globalSettings: {
      fontHeading: "'Playfair Display', serif",
      fontBody: "Poppins, sans-serif",
      primaryColor: "#c9a96e",
      secondaryColor: "#a07850",
      accentColor: "#e8d5b7",
      backgroundColor: "#0a0806",
      textColor: "#f0e6d3",
      borderRadius: "0",
      sectionSpacing: "6rem",
      badge: "Premium",
      subtitle: "Mewah & Timeless",
      suitedFor: ["Akad indoor formal", "Resepsi ballroom mewah", "Konsep hitam emas", "Wedding eksklusif"],
      features: ["Cover dark mode premium", "Font Playfair Display klasik", "Ornamen emas dekoratif", "Countdown timer formal", "Galeri masonry elegan"],
      coverImage: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1600&q=85",
    },
    reviews: [
      { reviewerName: "Bella & Andi", rating: 5, comment: "Terlihat sangat mewah dan formal. Keluarga kami suka sekali dengan tampilannya!", weddingDateLabel: "Oktober 2025" },
      { reviewerName: "Nurul & Fajar", rating: 5, comment: "Nuansanya classy dan tidak berlebihan. Tamu-tamu kami kagum dengan tampilannya.", weddingDateLabel: "Agustus 2025" },
      { reviewerName: "Dinda & Rizky", rating: 4, comment: "Tamu-tamu bilang undangannya elegan banget. Sangat puas menggunakan tema ini!", weddingDateLabel: "November 2025" },
      { reviewerName: "Putri & Dian", rating: 5, comment: "Premium banget! Persis sesuai ekspektasi untuk wedding mewah kami.", weddingDateLabel: "September 2025" },
    ],
  },
  {
    name: "Minimal Modern",
    slug: "minimal-modern",
    description: "Tampilan bersih, kontemporer, dan mudah dibaca. Mengutamakan white space dan tipografi modern untuk kesan profesional dan elegan.",
    status: "published",
    thumbnailUrl: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=600&q=80",
    globalSettings: {
      fontHeading: "Poppins, sans-serif",
      fontBody: "Poppins, sans-serif",
      primaryColor: "#1a1a2e",
      secondaryColor: "#374151",
      accentColor: "#e5e7eb",
      backgroundColor: "#ffffff",
      textColor: "#111827",
      borderRadius: "0.25rem",
      sectionSpacing: "5rem",
      badge: "Free",
      subtitle: "Bersih & Kontemporer",
      suitedFor: ["Resepsi modern indoor", "Wedding minimalis", "Konsep putih bersih", "Contemporary wedding"],
      features: ["Layout putih bersih minimal", "Font Poppins modern", "Animasi halus & subtle", "Mobile-first design", "RSVP form sleek"],
      coverImage: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=1600&q=85",
    },
    reviews: [
      { reviewerName: "Tasya & Arief", rating: 5, comment: "Simple tapi tetap berkelas. Cocok banget untuk konsep wedding kami yang minimalis.", weddingDateLabel: "Juli 2025" },
      { reviewerName: "Mira & Kevin", rating: 5, comment: "Tampilannya bersih dan gampang dibaca. Tamu-tamu mudah menemukan info acara.", weddingDateLabel: "Mei 2025" },
      { reviewerName: "Laras & Bima", rating: 4, comment: "Cocok untuk konsep modern indoor. Responsif sempurna di HP dan laptop.", weddingDateLabel: "Oktober 2025" },
      { reviewerName: "Ayu & Rendra", rating: 5, comment: "Gratis tapi kualitasnya premium. Sangat puas!", weddingDateLabel: "Agustus 2025" },
    ],
  },
  {
    name: "Romantic Floral",
    slug: "romantic-floral",
    description: "Penuh kehangatan dan nuansa romantis dengan warna rose, elemen floral halus, dan tipografi elegan. Sempurna untuk pasangan yang ingin undangan manis dan berkesan.",
    status: "published",
    thumbnailUrl: "https://images.unsplash.com/photo-1529634597503-139d3726fed5?w=600&q=80",
    globalSettings: {
      fontHeading: "'Playfair Display', serif",
      fontBody: "Poppins, sans-serif",
      primaryColor: "#d4517a",
      secondaryColor: "#e879a4",
      accentColor: "#fde7ef",
      backgroundColor: "#fff0f5",
      textColor: "#3d1a2e",
      borderRadius: "1rem",
      sectionSpacing: "5rem",
      badge: "Premium",
      subtitle: "Manis & Romantis",
      suitedFor: ["Wedding outdoor garden", "Konsep romantis floral", "Garden party wedding", "Intimate wedding"],
      features: ["Warna rose yang hangat", "Elemen floral halus", "Font Playfair serif elegan", "Countdown timer cantik", "Galeri foto berkesan"],
      coverImage: "https://images.unsplash.com/photo-1529634597503-139d3726fed5?w=1600&q=85",
    },
    reviews: [
      { reviewerName: "Cinta & Wahyu", rating: 5, comment: "Manis dan hangat, cocok banget untuk konsep wedding kami yang floral.", weddingDateLabel: "Juni 2025" },
      { reviewerName: "Rena & Galih", rating: 5, comment: "Warna dan suasananya romantis sekali. Semua tamu bilang undangannya cantik!", weddingDateLabel: "April 2025" },
      { reviewerName: "Intan & Yusuf", rating: 5, comment: "Banyak tamu bilang desainnya cantik dan feminin. Persis seperti yang saya mau!", weddingDateLabel: "November 2025" },
      { reviewerName: "Dewi & Haris", rating: 4, comment: "Sangat sesuai untuk konsep garden wedding kami. Love it!", weddingDateLabel: "September 2025" },
    ],
  },
  {
    name: "Luxury Gold",
    slug: "luxury-gold",
    description: "Kemewahan tanpa kompromi. Kombinasi latar ultra gelap dengan aksen emas premium menciptakan kesan undangan eksklusif yang tidak tertandingi.",
    status: "published",
    thumbnailUrl: "https://images.unsplash.com/photo-1464916308600-6f30de9093ef?w=600&q=80",
    globalSettings: {
      fontHeading: "'Playfair Display', serif",
      fontBody: "Poppins, sans-serif",
      primaryColor: "#d4af37",
      secondaryColor: "#b8952e",
      accentColor: "#f8e67a",
      backgroundColor: "#060402",
      textColor: "#f8f0d8",
      borderRadius: "0",
      sectionSpacing: "6rem",
      badge: "Premium",
      subtitle: "Glamor & Prestige",
      suitedFor: ["Wedding mewah eksklusif", "Black tie event", "Konsep gold luxury", "Venue premium"],
      features: ["Background ultra dark premium", "Aksen emas 24k mewah", "Font serif eksklusif", "Ornamen dekoratif premium", "Kesan undangan kertas emas"],
      coverImage: "https://images.unsplash.com/photo-1464916308600-6f30de9093ef?w=1600&q=85",
    },
    reviews: [
      { reviewerName: "Priya & Budi", rating: 5, comment: "Kelihatan premium dan glamor. Persis undangan wedding eksklusif yang kami impikan.", weddingDateLabel: "Desember 2025" },
      { reviewerName: "Tiara & Rian", rating: 5, comment: "Cocok untuk wedding yang formal dan mewah. Keluarga besar kami sangat terkesan.", weddingDateLabel: "Oktober 2025" },
      { reviewerName: "Mega & Fandi", rating: 4, comment: "Visualnya bikin undangan terasa mahal. Worth it banget untuk special occasion!", weddingDateLabel: "Juli 2025" },
      { reviewerName: "Sinta & Adrian", rating: 5, comment: "Gold accent-nya tidak lebay tapi tetap terasa mewah. Sangat memuaskan!", weddingDateLabel: "November 2025" },
    ],
  },
];

export async function seedDatabase() {
  try {
    // ── Seed users & initial invitation ─────────────────────────────────────
    const existingAdmin = await storage.getUserByEmail("admin@wedsaas.com");
    if (!existingAdmin) {
      log("Seeding users and initial data...");

      const adminPwd = await hashPassword("admin123456");
      await storage.createUser({
        email: "admin@wedsaas.com",
        username: "admin",
        password: adminPwd,
        fullName: "Admin WedSaas",
        role: "admin",
      });

      const userPwd = await hashPassword("demo123456");
      const demoUser = await storage.createUser({
        email: "demo@wedsaas.com",
        username: "demo",
        password: userPwd,
        fullName: "Demo User",
        role: "user",
      });

      const theme = await storage.createTheme({
        name: "Eternal Rose",
        slug: "eternal-rose",
        description: "Tema romantic dengan nuansa rose gold yang elegan",
        status: "published",
        thumbnailUrl: "",
        createdBy: null,
        globalSettings: {
          fontHeading: "'Playfair Display', serif",
          fontBody: "Poppins, sans-serif",
          primaryColor: "#be9b7b",
          secondaryColor: "#d4b896",
          accentColor: "#e8d5b7",
          backgroundColor: "#1a1008",
          textColor: "#f5f0e8",
          borderRadius: "0.5rem",
          sectionSpacing: "5rem",
        },
      });

      const blockTypes = ["cover", "quote", "couple", "countdown", "events", "gallery", "rsvp", "messages", "gifts", "closing"];
      for (let i = 0; i < blockTypes.length; i++) {
        await storage.createThemeBlock({ themeId: theme.id, blockType: blockTypes[i], sortOrder: i, content: {}, style: {}, isVisible: true });
      }

      const invitation = await storage.createInvitation({
        userId: demoUser.id,
        slug: "reza-alya-2025",
        brideName: "Alya",
        groomName: "Reza",
        bridePhoto: "",
        groomPhoto: "",
        coverImage: "",
        quote: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu cenderung dan merasa tentram kepadanya",
        quoteAuthor: "QS. Ar-Rum: 21",
        akadDate: "Sabtu, 12 Juni 2025",
        akadTime: "08.00 - 10.00 WIB",
        akadVenue: "Masjid Al-Ikhlas",
        akadAddress: "Jl. Kenangan No. 1, Jakarta Selatan",
        receptionDate: "Sabtu, 12 Juni 2025",
        receptionTime: "11.00 - 14.00 WIB",
        receptionVenue: "The Grand Ballroom Hotel Mulia",
        receptionAddress: "Jl. Asia Afrika No. 8, Jakarta",
        mapsUrl: "https://maps.google.com",
        musicUrl: "",
        status: "published",
        themeId: theme.id,
        settings: {},
      });

      const names = ["Budi Santoso", "Siti Rahayu", "Ahmad Fauzi", "Diana Putri", "Hendra Wijaya"];
      for (let i = 0; i < names.length; i++) {
        await storage.createRsvp({ invitationId: invitation.id, name: names[i], attending: i < 4 ? "yes" : "no", guestCount: i < 3 ? 2 : 1 });
      }

      const messages = [
        { name: "Budi Santoso", message: "Selamat menempuh hidup baru! Semoga menjadi keluarga sakinah mawaddah warahmah." },
        { name: "Siti Rahayu", message: "Barakallahu lakuma wa baraka alaikuma wa jama'a bainakuma fi khair. Aamiin." },
        { name: "Ahmad Fauzi", message: "Semoga pernikahan kalian diberkahi Allah dan menjadi rumah tangga yang harmonis." },
      ];
      for (const msg of messages) {
        await storage.createGuestMessage({ invitationId: invitation.id, ...msg });
      }

      await storage.createDigitalGift({ invitationId: invitation.id, type: "bank", provider: "BCA", accountNumber: "1234567890", accountName: "Reza Firmansyah", sortOrder: 0 });
      await storage.createDigitalGift({ invitationId: invitation.id, type: "ewallet", provider: "GoPay", accountNumber: "081234567890", accountName: "Alya Rahmawati", sortOrder: 1 });

      await storage.upsertSetting("seo_title", "WedSaas — Undangan Pernikahan Digital Elegan");
      await storage.upsertSetting("seo_description", "Buat undangan pernikahan digital yang memukau dalam hitungan menit.");

      log("Users & invitation seeded!");
    }

    // ── Seed 4 demo themes ────────────────────────────────────────────────────
    const existingDemoTheme = await storage.getThemeBySlug("classic-elegant");
    if (!existingDemoTheme) {
      log("Seeding 4 demo themes...");

      for (const themeData of DEMO_THEMES) {
        const { reviews, ...themeFields } = themeData;

        const theme = await storage.createTheme({
          ...themeFields,
          createdBy: null,
        });

        const blockTypes = ["cover", "couple", "countdown", "events", "gallery", "rsvp", "messages", "gifts", "closing"];
        for (let i = 0; i < blockTypes.length; i++) {
          await storage.createThemeBlock({ themeId: theme.id, blockType: blockTypes[i], sortOrder: i, content: {}, style: {}, isVisible: true });
        }

        for (const review of reviews) {
          await storage.createThemeReview({
            themeId: theme.id,
            reviewerName: review.reviewerName,
            rating: review.rating,
            comment: review.comment,
            weddingDateLabel: review.weddingDateLabel,
            isPublished: true,
          });
        }

        log(`  → Theme "${theme.name}" seeded with ${reviews.length} reviews`);
      }

      log("4 demo themes seeded!");
    }

    // ── Pricing Plans ──────────────────────────────────────────────────────
    const existingPlans = await storage.getAllPricingPlans();
    if (existingPlans.length === 0) {
      await storage.createPricingPlan({
        name: "Gratis",
        slug: "free",
        price: 0,
        maxInvitations: 1,
        features: ["1 undangan aktif", "Template dasar", "RSVP unlimited", "Pesan tamu"],
        isActive: true,
        sortOrder: 0,
      });
      await storage.createPricingPlan({
        name: "Premium",
        slug: "premium",
        price: 149000,
        maxInvitations: 3,
        features: ["3 undangan aktif", "Semua template premium", "RSVP unlimited", "Pesan & kado digital", "Galeri foto", "Musik latar", "QR check-in tamu", "Analitik dasar"],
        isActive: true,
        sortOrder: 1,
      });
      await storage.createPricingPlan({
        name: "Bisnis",
        slug: "business",
        price: 349000,
        maxInvitations: 10,
        features: ["10 undangan aktif", "Semua template premium", "RSVP unlimited", "Pesan & kado digital", "Galeri foto", "Musik latar", "QR check-in tamu", "Analitik lengkap", "Perencanaan budget", "Vendor marketplace", "Prioritas support"],
        isActive: true,
        sortOrder: 2,
      });
      log("Pricing plans seeded!");
    }

    // ── Bank Accounts ──────────────────────────────────────────────────────
    const existingBanks = await storage.getAllBankAccounts();
    if (existingBanks.length === 0) {
      await storage.createBankAccount({ bankName: "BCA", accountName: "WedSaaS Indonesia", accountNumber: "1234567890", isActive: true });
      await storage.createBankAccount({ bankName: "Mandiri", accountName: "WedSaaS Indonesia", accountNumber: "0987654321", isActive: true });
      await storage.createBankAccount({ bankName: "BNI", accountName: "WedSaaS Indonesia", accountNumber: "1122334455", isActive: true });
      log("Bank accounts seeded!");
    }

    // ── Vendor Categories ──────────────────────────────────────────────────
    const existingVCats = await storage.getAllVendorCategories();
    if (existingVCats.length === 0) {
      const vcats = [
        { name: "Fotografer", slug: "photographer", icon: "📷", description: "Fotografer pernikahan profesional", sortOrder: 0 },
        { name: "Videografer", slug: "videographer", icon: "🎥", description: "Videografer & sinematografi pernikahan", sortOrder: 1 },
        { name: "Makeup Artist", slug: "makeup", icon: "💄", description: "MUA untuk pengantin & keluarga", sortOrder: 2 },
        { name: "Dekorasi", slug: "decoration", icon: "🌸", description: "Dekorasi venue & bunga pernikahan", sortOrder: 3 },
        { name: "Catering", slug: "catering", icon: "🍽️", description: "Catering & wedding cake", sortOrder: 4 },
        { name: "Band & Musik", slug: "music-band", icon: "🎵", description: "Live music & entertainment", sortOrder: 5 },
        { name: "Venue", slug: "venue", icon: "🏛️", description: "Gedung & venue pernikahan", sortOrder: 6 },
      ];
      for (const cat of vcats) {
        await storage.createVendorCategory(cat);
      }
      log("Vendor categories seeded!");

      // ── Sample Vendors ─────────────────────────────────────────────────
      const allCats = await storage.getAllVendorCategories();
      const catMap = Object.fromEntries(allCats.map(c => [c.slug, c.id]));
      const sampleVendors = [
        {
          name: "Antara Studio", slug: "antara-studio", categoryId: catMap["photographer"],
          location: "Jakarta Selatan", bio: "Tim fotografer pernikahan berpengalaman 10+ tahun. Spesialis intimate wedding dan outdoor ceremony.",
          coverImage: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=800&q=80",
          portfolioUrls: ["https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=400&q=80","https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=400&q=80"],
          priceMin: 5000000, priceMax: 15000000, priceUnit: "paket",
          phone: "08123456789", instagram: "@antarastudio", isVerified: true, isActive: true, avgRating: 5, reviewCount: 42,
        },
        {
          name: "Elysian Films", slug: "elysian-films", categoryId: catMap["videographer"],
          location: "Bandung", bio: "Sinematografi pernikahan sinematik. Kami mengabadikan setiap momen menjadi film pendek yang mengharukan.",
          coverImage: "https://images.unsplash.com/photo-1533158307587-828f0a76ef46?w=800&q=80",
          portfolioUrls: ["https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80"],
          priceMin: 8000000, priceMax: 25000000, priceUnit: "paket",
          phone: "08987654321", instagram: "@elysianfilms", isVerified: true, isActive: true, avgRating: 5, reviewCount: 28,
        },
        {
          name: "Glam by Sari", slug: "glam-by-sari", categoryId: catMap["makeup"],
          location: "Surabaya", bio: "Makeup artist profesional untuk pengantin modern. Spesialis natural glam dan flawless coverage.",
          coverImage: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&q=80",
          portfolioUrls: ["https://images.unsplash.com/photo-1583241475880-083f84372725?w=400&q=80"],
          priceMin: 2500000, priceMax: 8000000, priceUnit: "hari",
          phone: "08765432198", instagram: "@glambysari", isVerified: false, isActive: true, avgRating: 4, reviewCount: 19,
        },
        {
          name: "Rosegarden Decor", slug: "rosegarden-decor", categoryId: catMap["decoration"],
          location: "Yogyakarta", bio: "Dekorasi pernikahan bohemian dan rustic. Setiap detail dirancang dengan penuh cinta.",
          coverImage: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80",
          portfolioUrls: ["https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=400&q=80"],
          priceMin: 10000000, priceMax: 50000000, priceUnit: "event",
          phone: "08234567891", instagram: "@rosegardendecor", isVerified: true, isActive: true, avgRating: 5, reviewCount: 35,
        },
        {
          name: "Grandeur Ballroom", slug: "grandeur-ballroom", categoryId: catMap["venue"],
          location: "Jakarta Pusat", bio: "Ballroom mewah kapasitas 500–1500 tamu. Full catering in-house, parkir luas, dan tim event profesional.",
          coverImage: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800&q=80",
          portfolioUrls: [],
          priceMin: 50000000, priceMax: 200000000, priceUnit: "event",
          phone: "02198765432", website: "grandeurballroom.id", isVerified: true, isActive: true, avgRating: 4, reviewCount: 61,
        },
        {
          name: "Nusantara Catering", slug: "nusantara-catering", categoryId: catMap["catering"],
          location: "Bali", bio: "Catering pernikahan premium dengan menu Nusantara & Internasional. Kapasitas hingga 2000 tamu.",
          coverImage: "https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80",
          portfolioUrls: [],
          priceMin: 75000, priceMax: 200000, priceUnit: "per pax",
          phone: "03613456789", isVerified: true, isActive: true, avgRating: 4, reviewCount: 47,
        },
      ];
      for (const v of sampleVendors) {
        await storage.createVendor(v as any);
      }
      log("Sample vendors seeded!");
    }

    // ── Music Tracks ───────────────────────────────────────────────────────
    const existingTracks = await storage.getAllMusicTracks();
    if (existingTracks.length === 0) {
      const tracks = [
        { title: "A Thousand Years", artist: "Christina Perri", sourceType: "youtube", audioUrl: "https://www.youtube.com/watch?v=rtOvBOTyX00", thumbnailUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&q=80", duration: 294, isActive: true },
        { title: "Can't Help Falling in Love", artist: "Elvis Presley", sourceType: "youtube", audioUrl: "https://www.youtube.com/watch?v=vGJTaP6anOU", thumbnailUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=200&q=80", duration: 182, isActive: true },
        { title: "Perfect", artist: "Ed Sheeran", sourceType: "youtube", audioUrl: "https://www.youtube.com/watch?v=2Vv-BfVoq4g", thumbnailUrl: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=200&q=80", duration: 263, isActive: true },
        { title: "All of Me", artist: "John Legend", sourceType: "youtube", audioUrl: "https://www.youtube.com/watch?v=450p7goxZqg", thumbnailUrl: "https://images.unsplash.com/photo-1488376739361-fedca620e5d9?w=200&q=80", duration: 270, isActive: true },
        { title: "Marry You", artist: "Bruno Mars", sourceType: "youtube", audioUrl: "https://www.youtube.com/watch?v=dElRVQFqj-k", thumbnailUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=200&q=80", duration: 230, isActive: true },
        { title: "Thinking Out Loud", artist: "Ed Sheeran", sourceType: "youtube", audioUrl: "https://www.youtube.com/watch?v=lp-EO5I60KA", thumbnailUrl: "https://images.unsplash.com/photo-1471478331149-c72f17e33c73?w=200&q=80", duration: 282, isActive: true },
        { title: "Endless Love", artist: "Diana Ross & Lionel Richie", sourceType: "youtube", audioUrl: "https://www.youtube.com/watch?v=bMDFvFMHBiA", thumbnailUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=200&q=80", duration: 268, isActive: true },
        { title: "At Last", artist: "Etta James", sourceType: "youtube", audioUrl: "https://www.youtube.com/watch?v=HEpaf9zHPyI", thumbnailUrl: "https://images.unsplash.com/photo-1502472584811-0a2f2feb8968?w=200&q=80", duration: 182, isActive: true },
        { title: "Aku Milikmu", artist: "D'Masiv", sourceType: "youtube", audioUrl: "https://www.youtube.com/watch?v=UfNQf8SFPFQ", thumbnailUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=200&q=80", duration: 247, isActive: true },
        { title: "Sempurna", artist: "Andra & The Backbone", sourceType: "youtube", audioUrl: "https://www.youtube.com/watch?v=LW3B0CKWXPI", thumbnailUrl: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=200&q=80", duration: 253, isActive: true },
      ];
      for (const t of tracks) {
        await storage.createMusicTrack(t as any);
      }
      log("Music tracks seeded!");
    }

    log("Database seed complete.");
    log("Admin: admin@wedsaas.com / admin123456");
    log("Demo: demo@wedsaas.com / demo123456");
  } catch (err) {
    log(`Seed error: ${err}`);
  }
}
