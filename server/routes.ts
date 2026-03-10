import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import passport from "passport";
import { setupAuth, hashPassword } from "./auth";
import { storage } from "./storage";
import {
  insertUserSchema, insertInvitationSchema, insertRsvpSchema, insertGuestMessageSchema,
  insertDigitalGiftSchema, insertThemeSchema, insertThemeBlockSchema, insertThemeReviewSchema,
  insertGuestCheckinSchema, insertMusicTrackSchema, insertUserTemplateSchema,
} from "@shared/schema";
import { z } from "zod";
import slugify from "slugify";

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
  next();
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
  if ((req.user as any)?.role !== "admin") return res.status(403).json({ message: "Forbidden" });
  next();
}

function getDeviceType(ua: string): string {
  if (/mobile/i.test(ua)) return "mobile";
  if (/tablet|ipad/i.test(ua)) return "tablet";
  return "desktop";
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  setupAuth(app);

  // ─── AUTH ────────────────────────────────────────────────────────────────
  app.post("/api/auth/register", async (req, res) => {
    try {
      const data = insertUserSchema.parse(req.body);
      const existingEmail = await storage.getUserByEmail(data.email);
      if (existingEmail) return res.status(400).json({ message: "Email sudah digunakan" });
      const existingUsername = await storage.getUserByUsername(data.username);
      if (existingUsername) return res.status(400).json({ message: "Username sudah digunakan" });
      const hashed = await hashPassword(data.password);
      const user = await storage.createUser({ ...data, password: hashed });
      req.login(user, (err) => {
        if (err) return res.status(500).json({ message: "Login gagal setelah register" });
        const { password: _, ...safeUser } = user;
        res.json(safeUser);
      });
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.post("/api/auth/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) return res.status(500).json({ message: "Server error" });
      if (!user) return res.status(401).json({ message: info?.message || "Login gagal" });
      req.login(user, (err) => {
        if (err) return res.status(500).json({ message: "Login gagal" });
        const { password: _, ...safeUser } = user;
        res.json(safeUser);
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout(() => res.json({ message: "Logged out" }));
  });

  app.get("/api/auth/me", (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    const { password: _, ...safeUser } = req.user as any;
    res.json(safeUser);
  });

  // ─── INVITATIONS ─────────────────────────────────────────────────────────
  app.get("/api/invitations", requireAuth, async (req, res) => {
    try {
      const invs = await storage.getInvitationsByUser((req.user as any).id);
      res.json(invs);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/invitations", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const rawSlug = req.body.slug || `${req.body.groomName}-${req.body.brideName}`;
      const baseSlug = slugify(rawSlug, { lower: true, strict: true });
      let slug = baseSlug;
      let i = 1;
      while (await storage.getInvitationBySlug(slug)) {
        slug = `${baseSlug}-${i++}`;
      }
      const data = insertInvitationSchema.parse({ ...req.body, userId, slug });
      const inv = await storage.createInvitation(data);
      res.json(inv);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.get("/api/invitations/:id", requireAuth, async (req, res) => {
    try {
      const inv = await storage.getInvitation(req.params.id);
      if (!inv) return res.status(404).json({ message: "Not found" });
      const userId = (req.user as any).id;
      const role = (req.user as any).role;
      if (inv.userId !== userId && role !== "admin") return res.status(403).json({ message: "Forbidden" });
      res.json(inv);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.put("/api/invitations/:id", requireAuth, async (req, res) => {
    try {
      const inv = await storage.getInvitation(req.params.id);
      if (!inv) return res.status(404).json({ message: "Not found" });
      const userId = (req.user as any).id;
      const role = (req.user as any).role;
      if (inv.userId !== userId && role !== "admin") return res.status(403).json({ message: "Forbidden" });

      const updateData: any = { ...req.body };
      if (req.body.status === "published" && inv.status !== "published") {
        updateData.publishedAt = new Date();
      }
      if (req.body.status === "draft") {
        updateData.publishedAt = null;
      }

      const updated = await storage.updateInvitation(req.params.id, updateData);
      res.json(updated);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.delete("/api/invitations/:id", requireAuth, async (req, res) => {
    try {
      const inv = await storage.getInvitation(req.params.id);
      if (!inv) return res.status(404).json({ message: "Not found" });
      if (inv.userId !== (req.user as any).id && (req.user as any).role !== "admin") return res.status(403).json({ message: "Forbidden" });
      await storage.deleteInvitation(req.params.id);
      res.json({ message: "Deleted" });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ─── PUBLIC INVITATION (both /invite and /invitation slugs) ──────────────
  async function handlePublicInvite(req: Request, res: Response) {
    try {
      const inv = await storage.getInvitationBySlug(req.params.slug);
      if (!inv) return res.status(404).json({ message: "Undangan tidak ditemukan", code: "NOT_FOUND" });
      if (inv.status !== "published") return res.status(403).json({ message: "Undangan belum dipublish", code: "NOT_PUBLISHED" });

      const ua = req.headers["user-agent"] || "";
      const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0] || req.ip || "";
      await storage.trackInvitationView(inv.id, ip, getDeviceType(ua));

      const [rsvp, messages, gifts, gallery] = await Promise.all([
        storage.getRsvpByInvitation(inv.id),
        storage.getMessagesByInvitation(inv.id),
        storage.getGiftsByInvitation(inv.id),
        storage.getGalleryByInvitation(inv.id),
      ]);
      let theme = null;
      let blocks: any[] = [];
      let userTemplate = null;
      let userTemplateSections: any[] = [];
      const invAny = inv as any;
      if (invAny.userTemplateId) {
        userTemplate = await storage.getUserTemplateById(invAny.userTemplateId);
        if (userTemplate) userTemplateSections = await storage.getTemplateSections(invAny.userTemplateId);
      } else if (inv.themeId) {
        theme = await storage.getTheme(inv.themeId);
        if (theme) blocks = await storage.getThemeBlocks(inv.themeId);
      }
      res.json({ invitation: inv, rsvp, messages, gifts, gallery, theme, blocks, userTemplate, userTemplateSections });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  }

  app.get("/api/public/invite/:slug", handlePublicInvite);
  app.get("/api/public/invitation/:slug", handlePublicInvite);

  // ─── RSVP ─────────────────────────────────────────────────────────────────
  app.get("/api/invitations/:id/rsvp", requireAuth, async (req, res) => {
    try {
      const inv = await storage.getInvitation(req.params.id);
      if (!inv) return res.status(404).json({ message: "Not found" });
      const userId = (req.user as any).id;
      const role = (req.user as any).role;
      if (inv.userId !== userId && role !== "admin") return res.status(403).json({ message: "Forbidden" });
      res.json(await storage.getRsvpByInvitation(req.params.id));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  async function handlePublicRsvp(req: Request, res: Response) {
    try {
      const inv = await storage.getInvitationBySlug(req.params.slug);
      if (!inv || inv.status !== "published") return res.status(404).json({ message: "Not found" });
      const data = insertRsvpSchema.parse({ ...req.body, invitationId: inv.id });
      res.json(await storage.createRsvp(data));
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  app.post("/api/public/invite/:slug/rsvp", handlePublicRsvp);
  app.post("/api/public/invitation/:slug/rsvp", handlePublicRsvp);

  // ─── GUEST MESSAGES ───────────────────────────────────────────────────────
  app.get("/api/invitations/:id/messages", requireAuth, async (req, res) => {
    try {
      res.json(await storage.getMessagesByInvitation(req.params.id));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  async function handlePublicMessage(req: Request, res: Response) {
    try {
      const inv = await storage.getInvitationBySlug(req.params.slug);
      if (!inv || inv.status !== "published") return res.status(404).json({ message: "Not found" });
      const data = insertGuestMessageSchema.parse({ ...req.body, invitationId: inv.id });
      res.json(await storage.createGuestMessage(data));
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  app.post("/api/public/invite/:slug/messages", handlePublicMessage);
  app.post("/api/public/invitation/:slug/messages", handlePublicMessage);

  // ─── DIGITAL GIFTS ────────────────────────────────────────────────────────
  app.get("/api/invitations/:id/gifts", requireAuth, async (req, res) => {
    try {
      res.json(await storage.getGiftsByInvitation(req.params.id));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/invitations/:id/gifts", requireAuth, async (req, res) => {
    try {
      const inv = await storage.getInvitation(req.params.id);
      if (!inv) return res.status(404).json({ message: "Not found" });
      if (inv.userId !== (req.user as any).id) return res.status(403).json({ message: "Forbidden" });
      const data = insertDigitalGiftSchema.parse({ ...req.body, invitationId: req.params.id });
      res.json(await storage.createDigitalGift(data));
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.delete("/api/invitations/:id/gifts/:giftId", requireAuth, async (req, res) => {
    try {
      await storage.deleteDigitalGift(req.params.giftId);
      res.json({ message: "Deleted" });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ─── GALLERY ──────────────────────────────────────────────────────────────
  app.get("/api/invitations/:id/gallery", requireAuth, async (req, res) => {
    try {
      res.json(await storage.getGalleryByInvitation(req.params.id));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/invitations/:id/gallery", requireAuth, async (req, res) => {
    try {
      const inv = await storage.getInvitation(req.params.id);
      if (!inv) return res.status(404).json({ message: "Not found" });
      if (inv.userId !== (req.user as any).id) return res.status(403).json({ message: "Forbidden" });
      const { url, caption, sortOrder } = req.body;
      res.json(await storage.createGalleryImage({ invitationId: req.params.id, url, caption, sortOrder: sortOrder || 0 }));
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.delete("/api/invitations/:id/gallery/:imgId", requireAuth, async (req, res) => {
    try {
      await storage.deleteGalleryImage(req.params.imgId);
      res.json({ message: "Deleted" });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ─── PUBLIC THEMES ────────────────────────────────────────────────────────
  app.get("/api/public/themes", async (req, res) => {
    try {
      const themes = await storage.getPublicThemesWithStats();
      res.json(themes);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/public/themes/:slug", async (req, res) => {
    try {
      const theme = await storage.getPublicThemeBySlug(req.params.slug);
      if (!theme) return res.status(404).json({ message: "Tema tidak ditemukan" });
      res.json(theme);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ─── THEMES (admin) ───────────────────────────────────────────────────────
  app.get("/api/themes", async (req, res) => {
    try {
      const themes = req.isAuthenticated() && (req.user as any)?.role === "admin"
        ? await storage.getAllThemes()
        : await storage.getPublishedThemes();
      res.json(themes);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/themes/:id", async (req, res) => {
    try {
      const theme = await storage.getTheme(req.params.id);
      if (!theme) return res.status(404).json({ message: "Not found" });
      res.json(theme);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/themes", requireAdmin, async (req, res) => {
    try {
      const rawSlug = req.body.slug || req.body.name;
      const baseSlug = slugify(rawSlug, { lower: true, strict: true });
      let slug = baseSlug;
      let i = 1;
      while (await storage.getThemeBySlug(slug)) {
        slug = `${baseSlug}-${i++}`;
      }
      const data = insertThemeSchema.parse({ ...req.body, slug, createdBy: (req.user as any).id });
      res.json(await storage.createTheme(data));
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.put("/api/themes/:id", requireAdmin, async (req, res) => {
    try {
      res.json(await storage.updateTheme(req.params.id, req.body));
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.delete("/api/themes/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteTheme(req.params.id);
      res.json({ message: "Deleted" });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ─── THEME REVIEWS ────────────────────────────────────────────────────────
  app.get("/api/themes/:id/reviews", async (req, res) => {
    try {
      res.json(await storage.getReviewsByTheme(req.params.id));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/themes/:id/reviews", requireAdmin, async (req, res) => {
    try {
      const data = insertThemeReviewSchema.parse({ ...req.body, themeId: req.params.id });
      res.json(await storage.createThemeReview(data));
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  // ─── THEME BLOCKS ─────────────────────────────────────────────────────────
  app.get("/api/themes/:id/blocks", async (req, res) => {
    try {
      res.json(await storage.getThemeBlocks(req.params.id));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/themes/:id/blocks", requireAdmin, async (req, res) => {
    try {
      const blocks = await storage.getThemeBlocks(req.params.id);
      const maxOrder = blocks.length > 0 ? Math.max(...blocks.map(b => b.sortOrder || 0)) : -1;
      const data = insertThemeBlockSchema.parse({ ...req.body, themeId: req.params.id, sortOrder: maxOrder + 1 });
      res.json(await storage.createThemeBlock(data));
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.put("/api/themes/:id/blocks/:blockId", requireAdmin, async (req, res) => {
    try {
      res.json(await storage.updateThemeBlock(req.params.blockId, req.body));
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.delete("/api/themes/:id/blocks/:blockId", requireAdmin, async (req, res) => {
    try {
      await storage.deleteThemeBlock(req.params.blockId);
      res.json({ message: "Deleted" });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/themes/:id/blocks/reorder", requireAdmin, async (req, res) => {
    try {
      const { blockIds } = req.body;
      if (!Array.isArray(blockIds)) return res.status(400).json({ message: "blockIds must be array" });
      await storage.reorderThemeBlocks(req.params.id, blockIds);
      res.json({ message: "Reordered" });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ─── ADMIN ────────────────────────────────────────────────────────────────
  app.get("/api/admin/users", requireAdmin, async (req, res) => {
    try {
      const allUsers = await storage.getAllUsers();
      res.json(allUsers.map(({ password: _, ...u }) => u));
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.put("/api/admin/users/:id", requireAdmin, async (req, res) => {
    try {
      const { role, fullName } = req.body;
      const updated = await storage.updateUser(req.params.id, { role, fullName });
      if (!updated) return res.status(404).json({ message: "Not found" });
      const { password: _, ...safe } = updated;
      res.json(safe);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/admin/invitations", requireAdmin, async (req, res) => {
    try {
      res.json(await storage.getAllInvitations());
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/admin/stats", requireAdmin, async (req, res) => {
    try {
      const [allUsers, allInvitations, allThemes] = await Promise.all([
        storage.getAllUsers(),
        storage.getAllInvitations(),
        storage.getAllThemes(),
      ]);
      const published = allInvitations.filter(i => i.status === "published").length;
      const totalOpened = allInvitations.reduce((s, i) => s + (i.openedCount || 0), 0);
      res.json({ totalUsers: allUsers.length, totalInvitations: allInvitations.length, publishedInvitations: published, totalThemes: allThemes.length, totalOpened });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ─── SETTINGS ─────────────────────────────────────────────────────────────
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getAllSettings();
      const map: Record<string, unknown> = {};
      settings.forEach(s => { map[s.key] = s.value; });
      res.json(map);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.put("/api/settings", requireAdmin, async (req, res) => {
    try {
      const results: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(req.body)) {
        await storage.upsertSetting(key, value);
        results[key] = value;
      }
      res.json(results);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ─── PRICING PLANS ────────────────────────────────────────────────────────
  app.get("/api/pricing-plans", async (req, res) => {
    try {
      const plans = await storage.getAllPricingPlans();
      res.json(plans.filter(p => p.isActive));
    } catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  // ─── BANK ACCOUNTS ────────────────────────────────────────────────────────
  app.get("/api/bank-accounts", async (req, res) => {
    try {
      const accounts = await storage.getActiveBankAccounts();
      res.json(accounts);
    } catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  // ─── PAYMENTS ─────────────────────────────────────────────────────────────
  app.post("/api/payments", requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      const { pricingPlanId, bankAccountId } = req.body;
      const plan = await storage.getPricingPlanById(pricingPlanId);
      if (!plan) return res.status(404).json({ message: "Paket tidak ditemukan" });

      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
      const rand = String(Math.floor(Math.random() * 90000) + 10000);
      const invoiceNumber = `INV-${dateStr}-${rand}`;
      const uniqueCode = plan.price === 0 ? 0 : Math.floor(Math.random() * 900) + 100;
      const finalAmount = plan.price + uniqueCode;
      const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      if (plan.price === 0) {
        const payment = await storage.createPayment({
          userId: user.id, pricingPlanId, invoiceNumber, amount: 0, uniqueCode: 0,
          finalAmount: 0, paymentMethod: "FREE", status: "PAID", bankAccountId: null,
          transferProofUrl: null, paidAt: now, rejectedReason: null, expiresAt,
        });
        await storage.createSubscription({
          userId: user.id, pricingPlanId, paymentId: payment.id,
          startDate: now, endDate: null, status: "active",
        });
        return res.json(payment);
      }

      const payment = await storage.createPayment({
        userId: user.id, pricingPlanId, invoiceNumber, amount: plan.price,
        uniqueCode, finalAmount, paymentMethod: "BANK_TRANSFER", status: "PENDING",
        bankAccountId: bankAccountId || null, transferProofUrl: null, paidAt: null,
        rejectedReason: null, expiresAt,
      });
      res.json(payment);
    } catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  app.get("/api/payments", requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      const userPayments = await storage.getPaymentsByUser(user.id);
      const plans = await storage.getAllPricingPlans();
      const planMap = Object.fromEntries(plans.map(p => [p.id, p]));
      res.json(userPayments.map(p => ({ ...p, plan: planMap[p.pricingPlanId] })));
    } catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  app.get("/api/payments/:id", requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      const payment = await storage.getPaymentById(req.params.id);
      if (!payment) return res.status(404).json({ message: "Tidak ditemukan" });
      if (payment.userId !== user.id && user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
      res.json(payment);
    } catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  app.put("/api/payments/:id/upload-proof", requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      const payment = await storage.getPaymentById(req.params.id);
      if (!payment) return res.status(404).json({ message: "Tidak ditemukan" });
      if (payment.userId !== user.id) return res.status(403).json({ message: "Forbidden" });
      const { transferProofUrl } = req.body;
      const updated = await storage.updatePaymentStatus(payment.id, "WAITING_CONFIRMATION", { transferProofUrl });
      res.json(updated);
    } catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  app.get("/api/subscription", requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      const sub = await storage.getActiveSubscription(user.id);
      if (!sub) return res.json(null);
      const plan = await storage.getPricingPlanById(sub.pricingPlanId);
      res.json({ ...sub, plan });
    } catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  // ─── ADMIN PAYMENTS ───────────────────────────────────────────────────────
  app.get("/api/admin/payments", requireAdmin, async (req, res) => {
    try {
      const allPayments = await storage.getAllPayments();
      const allUsers = await storage.getAllUsers();
      const allPlans = await storage.getAllPricingPlans();
      const userMap = Object.fromEntries(allUsers.map(u => [u.id, u]));
      const planMap = Object.fromEntries(allPlans.map(p => [p.id, p]));
      res.json(allPayments.map(p => ({ ...p, user: userMap[p.userId], plan: planMap[p.pricingPlanId] })));
    } catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  app.put("/api/admin/payments/:id/approve", requireAdmin, async (req, res) => {
    try {
      const payment = await storage.getPaymentById(req.params.id);
      if (!payment) return res.status(404).json({ message: "Tidak ditemukan" });
      const now = new Date();
      const updated = await storage.updatePaymentStatus(payment.id, "PAID", { paidAt: now });
      const oneYear = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
      await storage.createSubscription({
        userId: payment.userId, pricingPlanId: payment.pricingPlanId,
        paymentId: payment.id, startDate: now, endDate: oneYear, status: "active",
      });
      res.json(updated);
    } catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  app.put("/api/admin/payments/:id/reject", requireAdmin, async (req, res) => {
    try {
      const { reason } = req.body;
      const payment = await storage.getPaymentById(req.params.id);
      if (!payment) return res.status(404).json({ message: "Tidak ditemukan" });
      const updated = await storage.updatePaymentStatus(payment.id, "REJECTED", { rejectedReason: reason });
      res.json(updated);
    } catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  // Generic admin update-status (with notes support)
  app.put("/api/admin/payments/:id/update-status", requireAdmin, async (req, res) => {
    try {
      const { status, adminNotes, rejectedReason } = req.body;
      const payment = await storage.getPaymentById(req.params.id);
      if (!payment) return res.status(404).json({ message: "Tidak ditemukan" });

      const extra: any = {};
      if (adminNotes !== undefined) extra.adminNotes = adminNotes;
      if (rejectedReason !== undefined) extra.rejectedReason = rejectedReason;

      if (status === "PAID" && payment.status !== "PAID") {
        extra.paidAt = new Date();
        const now = new Date();
        const oneYear = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
        await storage.createSubscription({
          userId: payment.userId, pricingPlanId: payment.pricingPlanId,
          paymentId: payment.id, startDate: now, endDate: oneYear, status: "active",
        });
      }

      const updated = await storage.updatePaymentStatus(payment.id, status, extra);
      res.json(updated);
    } catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  // ─── ADMIN BANK ACCOUNTS ──────────────────────────────────────────────────
  app.get("/api/admin/bank-accounts", requireAdmin, async (req, res) => {
    try { res.json(await storage.getAllBankAccounts()); }
    catch (err: any) { res.status(500).json({ message: err.message }); }
  });
  app.post("/api/admin/bank-accounts", requireAdmin, async (req, res) => {
    try { res.json(await storage.createBankAccount(req.body)); }
    catch (err: any) { res.status(500).json({ message: err.message }); }
  });
  app.put("/api/admin/bank-accounts/:id", requireAdmin, async (req, res) => {
    try { res.json(await storage.updateBankAccount(req.params.id, req.body)); }
    catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  // ─── USER TEMPLATES ───────────────────────────────────────────────────────
  app.get("/api/user-templates", requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      res.json(await storage.getUserTemplates(user.id));
    } catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  app.post("/api/user-templates", requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      const data = insertUserTemplateSchema.parse({ ...req.body, userId: user.id });
      res.json(await storage.createUserTemplate(data));
    } catch (err: any) { res.status(400).json({ message: err.message }); }
  });

  app.get("/api/user-templates/:id", requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      const tpl = await storage.getUserTemplateById(req.params.id);
      if (!tpl) return res.status(404).json({ message: "Tidak ditemukan" });
      if (tpl.userId !== user.id && user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
      res.json(tpl);
    } catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  app.put("/api/user-templates/:id", requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      const tpl = await storage.getUserTemplateById(req.params.id);
      if (!tpl) return res.status(404).json({ message: "Tidak ditemukan" });
      if (tpl.userId !== user.id && user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
      res.json(await storage.updateUserTemplate(req.params.id, req.body));
    } catch (err: any) { res.status(400).json({ message: err.message }); }
  });

  app.delete("/api/user-templates/:id", requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      const tpl = await storage.getUserTemplateById(req.params.id);
      if (!tpl) return res.status(404).json({ message: "Tidak ditemukan" });
      if (tpl.userId !== user.id && user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
      await storage.deleteUserTemplate(req.params.id);
      res.json({ success: true });
    } catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  app.get("/api/user-templates/:id/sections", requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      const tpl = await storage.getUserTemplateById(req.params.id);
      if (!tpl) return res.status(404).json({ message: "Tidak ditemukan" });
      if (tpl.userId !== user.id && user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
      res.json(await storage.getTemplateSections(req.params.id));
    } catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  app.put("/api/user-templates/:id/sections", requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      const tpl = await storage.getUserTemplateById(req.params.id);
      if (!tpl) return res.status(404).json({ message: "Tidak ditemukan" });
      if (tpl.userId !== user.id && user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
      const { sections } = req.body;
      res.json(await storage.upsertTemplateSections(req.params.id, sections));
    } catch (err: any) { res.status(400).json({ message: err.message }); }
  });

  // Public access to user template (for rendering public invitation)
  app.get("/api/public/user-template/:id", async (req, res) => {
    try {
      const tpl = await storage.getUserTemplateById(req.params.id);
      if (!tpl) return res.status(404).json({ message: "Tidak ditemukan" });
      const sections = await storage.getTemplateSections(req.params.id);
      res.json({ ...tpl, sections });
    } catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  // ─── MUSIC TRACKS ─────────────────────────────────────────────────────────
  app.get("/api/public/music-tracks", async (req, res) => {
    try { res.json(await storage.getActiveMusicTracks()); }
    catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  app.get("/api/admin/music", requireAdmin, async (req, res) => {
    try { res.json(await storage.getAllMusicTracks()); }
    catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  app.post("/api/admin/music", requireAdmin, async (req, res) => {
    try {
      const user = req.user as any;
      const parsed = insertMusicTrackSchema.parse({ ...req.body, addedBy: user.id });
      res.json(await storage.createMusicTrack(parsed));
    } catch (err: any) { res.status(400).json({ message: err.message }); }
  });

  app.put("/api/admin/music/:id", requireAdmin, async (req, res) => {
    try { res.json(await storage.updateMusicTrack(req.params.id, req.body)); }
    catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  app.delete("/api/admin/music/:id", requireAdmin, async (req, res) => {
    try { await storage.deleteMusicTrack(req.params.id); res.json({ success: true }); }
    catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  // ─── GUEST CHECK-IN ───────────────────────────────────────────────────────
  app.post("/api/checkin", async (req, res) => {
    try {
      const parsed = insertGuestCheckinSchema.parse(req.body);
      const checkin = await storage.createCheckin(parsed);
      res.json(checkin);
    } catch (err: any) { res.status(400).json({ message: err.message }); }
  });

  app.get("/api/invitations/:id/checkins", requireAuth, async (req, res) => {
    try { res.json(await storage.getCheckinsByInvitation(req.params.id)); }
    catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  // ─── SHARE TRACKING ───────────────────────────────────────────────────────
  app.post("/api/track-share", async (req, res) => {
    try {
      const { invitationId, platform } = req.body;
      await storage.trackShare(invitationId, platform || "other");
      res.json({ success: true });
    } catch (err: any) { res.status(400).json({ message: err.message }); }
  });

  app.get("/api/invitations/:id/share-stats", requireAuth, async (req, res) => {
    try { res.json(await storage.getShareStatsByInvitation(req.params.id)); }
    catch (err: any) { res.status(500).json({ message: err.message }); }
  });

  return httpServer;
}
