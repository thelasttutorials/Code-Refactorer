import { storage } from "./storage";
import { hashPassword } from "./auth";

function log(msg: string) { console.log(`[seed] ${msg}`); }

export async function seedDatabase() {
  try {
    // Check if admin exists
    const existingAdmin = await storage.getUserByEmail("admin@wedsaas.com");
    if (existingAdmin) return;

    log("Seeding database...");

    // Create admin
    const adminPwd = await hashPassword("admin123456");
    await storage.createUser({
      email: "admin@wedsaas.com",
      username: "admin",
      password: adminPwd,
      fullName: "Admin WedSaas",
      role: "admin",
    });

    // Create demo user
    const userPwd = await hashPassword("demo123456");
    const demoUser = await storage.createUser({
      email: "demo@wedsaas.com",
      username: "demo",
      password: userPwd,
      fullName: "Demo User",
      role: "user",
    });

    // Create a sample theme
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

    // Create theme blocks
    const blockTypes = ["cover", "quote", "couple", "countdown", "events", "gallery", "rsvp", "messages", "gifts", "closing"];
    for (let i = 0; i < blockTypes.length; i++) {
      await storage.createThemeBlock({
        themeId: theme.id,
        blockType: blockTypes[i],
        sortOrder: i,
        content: {},
        style: {},
        isVisible: true,
      });
    }

    // Create sample invitation for demo user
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

    // Add sample RSVP responses
    const names = ["Budi Santoso", "Siti Rahayu", "Ahmad Fauzi", "Diana Putri", "Hendra Wijaya"];
    for (let i = 0; i < names.length; i++) {
      await storage.createRsvp({
        invitationId: invitation.id,
        name: names[i],
        attending: i < 4 ? "yes" : "no",
        guestCount: i < 3 ? 2 : 1,
        message: i === 0 ? "Selamat menempuh hidup baru! Semoga menjadi keluarga sakinah mawaddah warahmah." : undefined,
      });
    }

    // Add sample messages
    const messages = [
      { name: "Budi Santoso", message: "Selamat menempuh hidup baru! Semoga menjadi keluarga sakinah mawaddah warahmah." },
      { name: "Siti Rahayu", message: "Barakallahu lakuma wa baraka alaikuma wa jama'a bainakuma fi khair. Aamiin." },
      { name: "Ahmad Fauzi", message: "Semoga pernikahan kalian diberkahi Allah dan menjadi rumah tangga yang harmonis." },
    ];
    for (const msg of messages) {
      await storage.createGuestMessage({ invitationId: invitation.id, ...msg });
    }

    // Add sample digital gifts
    await storage.createDigitalGift({ invitationId: invitation.id, type: "bank", provider: "BCA", accountNumber: "1234567890", accountName: "Reza Firmansyah", sortOrder: 0 });
    await storage.createDigitalGift({ invitationId: invitation.id, type: "ewallet", provider: "GoPay", accountNumber: "081234567890", accountName: "Alya Rahmawati", sortOrder: 1 });

    // Site settings
    await storage.upsertSetting("seo_title", "WedSaas — Undangan Pernikahan Digital Elegan");
    await storage.upsertSetting("seo_description", "Buat undangan pernikahan digital yang memukau dalam hitungan menit. RSVP online, galeri foto, hadiah digital, dan banyak lagi.");

    log("Database seeded successfully!");
    log("Admin: admin@wedsaas.com / admin123456");
    log("Demo: demo@wedsaas.com / demo123456");
  } catch (err) {
    log(`Seed error: ${err}`);
  }
}
