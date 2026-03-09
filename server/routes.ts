import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import passport from "passport";
import { setupAuth, hashPassword } from "./auth";
import { storage } from "./storage";
import { insertUserSchema, insertInvitationSchema, insertRsvpSchema, insertGuestMessageSchema, insertDigitalGiftSchema, insertThemeSchema, insertThemeBlockSchema } from "@shared/schema";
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
    req.logout(() => {
      res.json({ message: "Logged out" });
    });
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
      const rawSlug = req.body.slug || `${req.body.brideName}-${req.body.groomName}`;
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
      const updated = await storage.updateInvitation(req.params.id, req.body);
      res.json(updated);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.delete("/api/invitations/:id", requireAuth, async (req, res) => {
    try {
      const inv = await storage.getInvitation(req.params.id);
      if (!inv) return res.status(404).json({ message: "Not found" });
      const userId = (req.user as any).id;
      const role = (req.user as any).role;
      if (inv.userId !== userId && role !== "admin") return res.status(403).json({ message: "Forbidden" });
      await storage.deleteInvitation(req.params.id);
      res.json({ message: "Deleted" });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ─── PUBLIC INVITATION ────────────────────────────────────────────────────
  app.get("/api/public/invite/:slug", async (req, res) => {
    try {
      const inv = await storage.getInvitationBySlug(req.params.slug);
      if (!inv) return res.status(404).json({ message: "Not found" });
      if (inv.status !== "published") return res.status(404).json({ message: "Not found" });
      await storage.incrementOpenedCount(inv.id);
      const [rsvp, messages, gifts, gallery] = await Promise.all([
        storage.getRsvpByInvitation(inv.id),
        storage.getMessagesByInvitation(inv.id),
        storage.getGiftsByInvitation(inv.id),
        storage.getGalleryByInvitation(inv.id),
      ]);
      let theme = null;
      let blocks: any[] = [];
      if (inv.themeId) {
        theme = await storage.getTheme(inv.themeId);
        if (theme) blocks = await storage.getThemeBlocks(inv.themeId);
      }
      res.json({ invitation: inv, rsvp, messages, gifts, gallery, theme, blocks });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  // ─── RSVP ─────────────────────────────────────────────────────────────────
  app.get("/api/invitations/:id/rsvp", requireAuth, async (req, res) => {
    try {
      const inv = await storage.getInvitation(req.params.id);
      if (!inv) return res.status(404).json({ message: "Not found" });
      const userId = (req.user as any).id;
      const role = (req.user as any).role;
      if (inv.userId !== userId && role !== "admin") return res.status(403).json({ message: "Forbidden" });
      const rsvp = await storage.getRsvpByInvitation(req.params.id);
      res.json(rsvp);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/public/invite/:slug/rsvp", async (req, res) => {
    try {
      const inv = await storage.getInvitationBySlug(req.params.slug);
      if (!inv || inv.status !== "published") return res.status(404).json({ message: "Not found" });
      const data = insertRsvpSchema.parse({ ...req.body, invitationId: inv.id });
      const rsvp = await storage.createRsvp(data);
      res.json(rsvp);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  // ─── GUEST MESSAGES ───────────────────────────────────────────────────────
  app.get("/api/invitations/:id/messages", requireAuth, async (req, res) => {
    try {
      const msgs = await storage.getMessagesByInvitation(req.params.id);
      res.json(msgs);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/public/invite/:slug/messages", async (req, res) => {
    try {
      const inv = await storage.getInvitationBySlug(req.params.slug);
      if (!inv || inv.status !== "published") return res.status(404).json({ message: "Not found" });
      const data = insertGuestMessageSchema.parse({ ...req.body, invitationId: inv.id });
      const msg = await storage.createGuestMessage(data);
      res.json(msg);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  // ─── DIGITAL GIFTS ────────────────────────────────────────────────────────
  app.get("/api/invitations/:id/gifts", requireAuth, async (req, res) => {
    try {
      const gifts = await storage.getGiftsByInvitation(req.params.id);
      res.json(gifts);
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
      const gift = await storage.createDigitalGift(data);
      res.json(gift);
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
      const gallery = await storage.getGalleryByInvitation(req.params.id);
      res.json(gallery);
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
      const img = await storage.createGalleryImage({ invitationId: req.params.id, url, caption, sortOrder: sortOrder || 0 });
      res.json(img);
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

  // ─── THEMES ───────────────────────────────────────────────────────────────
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
      const theme = await storage.createTheme(data);
      res.json(theme);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.put("/api/themes/:id", requireAdmin, async (req, res) => {
    try {
      const updated = await storage.updateTheme(req.params.id, req.body);
      res.json(updated);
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

  // ─── THEME BLOCKS ─────────────────────────────────────────────────────────
  app.get("/api/themes/:id/blocks", async (req, res) => {
    try {
      const blocks = await storage.getThemeBlocks(req.params.id);
      res.json(blocks);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/themes/:id/blocks", requireAdmin, async (req, res) => {
    try {
      const blocks = await storage.getThemeBlocks(req.params.id);
      const maxOrder = blocks.length > 0 ? Math.max(...blocks.map(b => b.sortOrder || 0)) : -1;
      const data = insertThemeBlockSchema.parse({ ...req.body, themeId: req.params.id, sortOrder: maxOrder + 1 });
      const block = await storage.createThemeBlock(data);
      res.json(block);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.put("/api/themes/:id/blocks/:blockId", requireAdmin, async (req, res) => {
    try {
      const updated = await storage.updateThemeBlock(req.params.blockId, req.body);
      res.json(updated);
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
      const safe = allUsers.map(({ password: _, ...u }) => u);
      res.json(safe);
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
      const invs = await storage.getAllInvitations();
      res.json(invs);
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
      res.json({
        totalUsers: allUsers.length,
        totalInvitations: allInvitations.length,
        publishedInvitations: published,
        totalThemes: allThemes.length,
        totalOpened,
      });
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

  return httpServer;
}
