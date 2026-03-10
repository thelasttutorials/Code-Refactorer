import { db } from "./db";
import { eq, desc, and, sql, avg, count, gte, lte, ilike, or } from "drizzle-orm";
import {
  users, invitations, rsvpResponses, guestMessages, digitalGifts, galleryImages,
  weddingThemes, themeBlocks, themeReviews, invitationViews, siteSettings,
  pricingPlans, bankAccounts, payments, subscriptions,
  weddingChecklists, budgetItems, vendorCategories, vendors,
  musicTracks, guestCheckins, shareTracking,
  type User, type InsertUser, type Invitation, type InsertInvitation,
  type RsvpResponse, type InsertRsvp, type GuestMessage, type InsertGuestMessage,
  type DigitalGift, type InsertDigitalGift, type GalleryImage, type InsertGalleryImage,
  type WeddingTheme, type InsertTheme, type ThemeBlock, type InsertThemeBlock,
  type ThemeReview, type InsertThemeReview, type InvitationView, type SiteSetting,
  type ThemeWithStats,
  type PricingPlan, type InsertPricingPlan,
  type BankAccount, type InsertBankAccount,
  type Payment, type InsertPayment,
  type Subscription, type InsertSubscription,
  type WeddingChecklist, type InsertChecklist,
  type BudgetItem, type InsertBudgetItem,
  type VendorCategory, type InsertVendorCategory,
  type Vendor, type InsertVendor,
  type MusicTrack, type InsertMusicTrack,
  type GuestCheckin, type InsertGuestCheckin,
  type ShareTracking,
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser & { role?: string }): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUser(id: string, data: Partial<User>): Promise<User | undefined>;

  // Invitations
  getInvitation(id: string): Promise<Invitation | undefined>;
  getInvitationBySlug(slug: string): Promise<Invitation | undefined>;
  getInvitationsByUser(userId: string): Promise<Invitation[]>;
  getAllInvitations(): Promise<Invitation[]>;
  createInvitation(inv: InsertInvitation): Promise<Invitation>;
  updateInvitation(id: string, data: Partial<Invitation>): Promise<Invitation | undefined>;
  deleteInvitation(id: string): Promise<void>;
  incrementOpenedCount(id: string): Promise<void>;

  // RSVP
  getRsvpByInvitation(invitationId: string): Promise<RsvpResponse[]>;
  createRsvp(rsvp: InsertRsvp): Promise<RsvpResponse>;

  // Guest Messages
  getMessagesByInvitation(invitationId: string): Promise<GuestMessage[]>;
  createGuestMessage(msg: InsertGuestMessage): Promise<GuestMessage>;

  // Digital Gifts
  getGiftsByInvitation(invitationId: string): Promise<DigitalGift[]>;
  createDigitalGift(gift: InsertDigitalGift): Promise<DigitalGift>;
  updateDigitalGift(id: string, data: Partial<DigitalGift>): Promise<DigitalGift | undefined>;
  deleteDigitalGift(id: string): Promise<void>;

  // Gallery
  getGalleryByInvitation(invitationId: string): Promise<GalleryImage[]>;
  createGalleryImage(img: InsertGalleryImage): Promise<GalleryImage>;
  deleteGalleryImage(id: string): Promise<void>;

  // Themes
  getTheme(id: string): Promise<WeddingTheme | undefined>;
  getThemeBySlug(slug: string): Promise<WeddingTheme | undefined>;
  getAllThemes(): Promise<WeddingTheme[]>;
  getPublishedThemes(): Promise<WeddingTheme[]>;
  createTheme(theme: InsertTheme): Promise<WeddingTheme>;
  updateTheme(id: string, data: Partial<WeddingTheme>): Promise<WeddingTheme | undefined>;
  deleteTheme(id: string): Promise<void>;

  // Theme Blocks
  getThemeBlocks(themeId: string): Promise<ThemeBlock[]>;
  createThemeBlock(block: InsertThemeBlock): Promise<ThemeBlock>;
  updateThemeBlock(id: string, data: Partial<ThemeBlock>): Promise<ThemeBlock | undefined>;
  deleteThemeBlock(id: string): Promise<void>;
  reorderThemeBlocks(themeId: string, blockIds: string[]): Promise<void>;

  // Theme Reviews
  getReviewsByTheme(themeId: string): Promise<ThemeReview[]>;
  createThemeReview(review: InsertThemeReview): Promise<ThemeReview>;
  getPublicThemesWithStats(): Promise<ThemeWithStats[]>;
  getPublicThemeBySlug(slug: string): Promise<ThemeWithStats | undefined>;

  // Invitation Views
  trackInvitationView(invitationId: string, ipAddress?: string, device?: string): Promise<void>;
  getViewCountByInvitation(invitationId: string): Promise<number>;

  // Site Settings
  getSetting(key: string): Promise<SiteSetting | undefined>;
  getAllSettings(): Promise<SiteSetting[]>;
  upsertSetting(key: string, value: unknown): Promise<SiteSetting>;

  // Pricing Plans
  getAllPricingPlans(): Promise<PricingPlan[]>;
  getPricingPlanById(id: string): Promise<PricingPlan | undefined>;
  createPricingPlan(plan: InsertPricingPlan): Promise<PricingPlan>;
  updatePricingPlan(id: string, data: Partial<PricingPlan>): Promise<PricingPlan | undefined>;

  // Bank Accounts
  getActiveBankAccounts(): Promise<BankAccount[]>;
  getAllBankAccounts(): Promise<BankAccount[]>;
  createBankAccount(account: InsertBankAccount): Promise<BankAccount>;
  updateBankAccount(id: string, data: Partial<BankAccount>): Promise<BankAccount | undefined>;

  // Payments
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPaymentsByUser(userId: string): Promise<Payment[]>;
  getPaymentById(id: string): Promise<Payment | undefined>;
  updatePaymentStatus(id: string, status: string, extra?: Partial<Payment>): Promise<Payment | undefined>;
  getAllPayments(): Promise<Payment[]>;

  // Subscriptions
  createSubscription(sub: InsertSubscription): Promise<Subscription>;
  getActiveSubscription(userId: string): Promise<Subscription | undefined>;
  getUserSubscription(userId: string): Promise<Subscription | undefined>;

  // Wedding Checklist
  getChecklistByUser(userId: string): Promise<WeddingChecklist[]>;
  createChecklistItem(item: InsertChecklist): Promise<WeddingChecklist>;
  updateChecklistItem(id: string, data: Partial<WeddingChecklist>): Promise<WeddingChecklist | undefined>;
  deleteChecklistItem(id: string): Promise<void>;
  bulkCreateChecklist(items: InsertChecklist[]): Promise<WeddingChecklist[]>;

  // Budget
  getBudgetByUser(userId: string): Promise<BudgetItem[]>;
  createBudgetItem(item: InsertBudgetItem): Promise<BudgetItem>;
  updateBudgetItem(id: string, data: Partial<BudgetItem>): Promise<BudgetItem | undefined>;
  deleteBudgetItem(id: string): Promise<void>;

  // Vendor Categories
  getAllVendorCategories(): Promise<VendorCategory[]>;
  createVendorCategory(cat: InsertVendorCategory): Promise<VendorCategory>;

  // Vendors
  getAllVendors(params?: { categorySlug?: string; search?: string }): Promise<Vendor[]>;
  getVendorBySlug(slug: string): Promise<Vendor | undefined>;
  createVendor(vendor: InsertVendor): Promise<Vendor>;
  updateVendor(id: string, data: Partial<Vendor>): Promise<Vendor | undefined>;

  // Music Tracks
  getActiveMusicTracks(): Promise<MusicTrack[]>;
  getAllMusicTracks(): Promise<MusicTrack[]>;
  createMusicTrack(track: InsertMusicTrack): Promise<MusicTrack>;
  updateMusicTrack(id: string, data: Partial<MusicTrack>): Promise<MusicTrack | undefined>;
  deleteMusicTrack(id: string): Promise<void>;

  // Guest Check-in
  createCheckin(checkin: InsertGuestCheckin): Promise<GuestCheckin>;
  getCheckinsByInvitation(invitationId: string): Promise<GuestCheckin[]>;

  // Share Tracking
  trackShare(invitationId: string, platform: string): Promise<void>;
  getShareStatsByInvitation(invitationId: string): Promise<{ platform: string; count: number }[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string) {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByUsername(username: string) {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser & { role?: string }) {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllUsers() {
    return db.select().from(users).orderBy(desc(users.createdAt));
  }

  async updateUser(id: string, data: Partial<User>) {
    const [user] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return user;
  }

  async getInvitation(id: string) {
    const [inv] = await db.select().from(invitations).where(eq(invitations.id, id));
    return inv;
  }

  async getInvitationBySlug(slug: string) {
    const [inv] = await db.select().from(invitations).where(eq(invitations.slug, slug));
    return inv;
  }

  async getInvitationsByUser(userId: string) {
    return db.select().from(invitations).where(eq(invitations.userId, userId)).orderBy(desc(invitations.createdAt));
  }

  async getAllInvitations() {
    return db.select().from(invitations).orderBy(desc(invitations.createdAt));
  }

  async createInvitation(inv: InsertInvitation) {
    const [created] = await db.insert(invitations).values(inv).returning();
    return created;
  }

  async updateInvitation(id: string, data: Partial<Invitation>) {
    const [updated] = await db.update(invitations)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(invitations.id, id))
      .returning();
    return updated;
  }

  async deleteInvitation(id: string) {
    await db.delete(rsvpResponses).where(eq(rsvpResponses.invitationId, id));
    await db.delete(guestMessages).where(eq(guestMessages.invitationId, id));
    await db.delete(digitalGifts).where(eq(digitalGifts.invitationId, id));
    await db.delete(galleryImages).where(eq(galleryImages.invitationId, id));
    await db.delete(invitationViews).where(eq(invitationViews.invitationId, id));
    await db.delete(invitations).where(eq(invitations.id, id));
  }

  async incrementOpenedCount(id: string) {
    await db.update(invitations)
      .set({ openedCount: sql`${invitations.openedCount} + 1` })
      .where(eq(invitations.id, id));
  }

  async getRsvpByInvitation(invitationId: string) {
    return db.select().from(rsvpResponses).where(eq(rsvpResponses.invitationId, invitationId)).orderBy(desc(rsvpResponses.createdAt));
  }

  async createRsvp(rsvp: InsertRsvp) {
    const [created] = await db.insert(rsvpResponses).values(rsvp).returning();
    return created;
  }

  async getMessagesByInvitation(invitationId: string) {
    return db.select().from(guestMessages).where(eq(guestMessages.invitationId, invitationId)).orderBy(desc(guestMessages.createdAt));
  }

  async createGuestMessage(msg: InsertGuestMessage) {
    const [created] = await db.insert(guestMessages).values(msg).returning();
    return created;
  }

  async getGiftsByInvitation(invitationId: string) {
    return db.select().from(digitalGifts).where(eq(digitalGifts.invitationId, invitationId)).orderBy(digitalGifts.sortOrder);
  }

  async createDigitalGift(gift: InsertDigitalGift) {
    const [created] = await db.insert(digitalGifts).values(gift).returning();
    return created;
  }

  async updateDigitalGift(id: string, data: Partial<DigitalGift>) {
    const [updated] = await db.update(digitalGifts).set(data).where(eq(digitalGifts.id, id)).returning();
    return updated;
  }

  async deleteDigitalGift(id: string) {
    await db.delete(digitalGifts).where(eq(digitalGifts.id, id));
  }

  async getGalleryByInvitation(invitationId: string) {
    return db.select().from(galleryImages).where(eq(galleryImages.invitationId, invitationId)).orderBy(galleryImages.sortOrder);
  }

  async createGalleryImage(img: InsertGalleryImage) {
    const [created] = await db.insert(galleryImages).values(img).returning();
    return created;
  }

  async deleteGalleryImage(id: string) {
    await db.delete(galleryImages).where(eq(galleryImages.id, id));
  }

  async getTheme(id: string) {
    const [theme] = await db.select().from(weddingThemes).where(eq(weddingThemes.id, id));
    return theme;
  }

  async getThemeBySlug(slug: string) {
    const [theme] = await db.select().from(weddingThemes).where(eq(weddingThemes.slug, slug));
    return theme;
  }

  async getAllThemes() {
    return db.select().from(weddingThemes).orderBy(desc(weddingThemes.createdAt));
  }

  async getPublishedThemes() {
    return db.select().from(weddingThemes).where(eq(weddingThemes.status, "published")).orderBy(desc(weddingThemes.createdAt));
  }

  async createTheme(theme: InsertTheme) {
    const [created] = await db.insert(weddingThemes).values(theme).returning();
    return created;
  }

  async updateTheme(id: string, data: Partial<WeddingTheme>) {
    const [updated] = await db.update(weddingThemes)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(weddingThemes.id, id))
      .returning();
    return updated;
  }

  async deleteTheme(id: string) {
    await db.delete(themeReviews).where(eq(themeReviews.themeId, id));
    await db.delete(themeBlocks).where(eq(themeBlocks.themeId, id));
    await db.delete(weddingThemes).where(eq(weddingThemes.id, id));
  }

  async getThemeBlocks(themeId: string) {
    return db.select().from(themeBlocks)
      .where(eq(themeBlocks.themeId, themeId))
      .orderBy(themeBlocks.sortOrder);
  }

  async createThemeBlock(block: InsertThemeBlock) {
    const [created] = await db.insert(themeBlocks).values(block).returning();
    return created;
  }

  async updateThemeBlock(id: string, data: Partial<ThemeBlock>) {
    const [updated] = await db.update(themeBlocks)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(themeBlocks.id, id))
      .returning();
    return updated;
  }

  async deleteThemeBlock(id: string) {
    await db.delete(themeBlocks).where(eq(themeBlocks.id, id));
  }

  async reorderThemeBlocks(themeId: string, blockIds: string[]) {
    for (let i = 0; i < blockIds.length; i++) {
      await db.update(themeBlocks)
        .set({ sortOrder: i, updatedAt: new Date() })
        .where(and(eq(themeBlocks.id, blockIds[i]), eq(themeBlocks.themeId, themeId)));
    }
  }

  async getReviewsByTheme(themeId: string) {
    return db.select().from(themeReviews)
      .where(and(eq(themeReviews.themeId, themeId), eq(themeReviews.isPublished, true)))
      .orderBy(desc(themeReviews.createdAt));
  }

  async createThemeReview(review: InsertThemeReview) {
    const [created] = await db.insert(themeReviews).values(review).returning();
    return created;
  }

  async getPublicThemesWithStats(): Promise<ThemeWithStats[]> {
    const themes = await db.select().from(weddingThemes)
      .where(eq(weddingThemes.status, "published"))
      .orderBy(desc(weddingThemes.createdAt));

    const statsRows = await db
      .select({
        themeId: themeReviews.themeId,
        avgRating: sql<number>`ROUND(AVG(${themeReviews.rating})::numeric, 1)`,
        reviewCount: sql<number>`COUNT(${themeReviews.id})::int`,
      })
      .from(themeReviews)
      .where(eq(themeReviews.isPublished, true))
      .groupBy(themeReviews.themeId);

    const statsMap = new Map(statsRows.map(s => [s.themeId, s]));
    return themes.map(t => ({
      ...t,
      avgRating: Number(statsMap.get(t.id)?.avgRating ?? 0),
      reviewCount: Number(statsMap.get(t.id)?.reviewCount ?? 0),
    }));
  }

  async getPublicThemeBySlug(slug: string): Promise<ThemeWithStats | undefined> {
    const [theme] = await db.select().from(weddingThemes)
      .where(and(eq(weddingThemes.slug, slug), eq(weddingThemes.status, "published")));
    if (!theme) return undefined;

    const reviews = await this.getReviewsByTheme(theme.id);
    const avgRating = reviews.length > 0
      ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
      : 0;

    return { ...theme, avgRating, reviewCount: reviews.length, reviews };
  }

  async trackInvitationView(invitationId: string, ipAddress?: string, device?: string) {
    await db.insert(invitationViews).values({ invitationId, ipAddress, device });
    await this.incrementOpenedCount(invitationId);
  }

  async getViewCountByInvitation(invitationId: string) {
    const [{ cnt }] = await db
      .select({ cnt: sql<number>`COUNT(*)::int` })
      .from(invitationViews)
      .where(eq(invitationViews.invitationId, invitationId));
    return Number(cnt);
  }

  async getSetting(key: string) {
    const [setting] = await db.select().from(siteSettings).where(eq(siteSettings.key, key));
    return setting;
  }

  async getAllSettings() {
    return db.select().from(siteSettings);
  }

  async upsertSetting(key: string, value: unknown) {
    const existing = await this.getSetting(key);
    if (existing) {
      const [updated] = await db.update(siteSettings)
        .set({ value, updatedAt: new Date() })
        .where(eq(siteSettings.key, key))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(siteSettings).values({ key, value }).returning();
      return created;
    }
  }

  // ─── Pricing Plans ─────────────────────────────────────────────────────────
  async getAllPricingPlans() {
    return db.select().from(pricingPlans).orderBy(pricingPlans.sortOrder);
  }
  async getPricingPlanById(id: string) {
    const [plan] = await db.select().from(pricingPlans).where(eq(pricingPlans.id, id));
    return plan;
  }
  async createPricingPlan(plan: InsertPricingPlan) {
    const [p] = await db.insert(pricingPlans).values(plan).returning();
    return p;
  }
  async updatePricingPlan(id: string, data: Partial<PricingPlan>) {
    const [p] = await db.update(pricingPlans).set(data).where(eq(pricingPlans.id, id)).returning();
    return p;
  }

  // ─── Bank Accounts ─────────────────────────────────────────────────────────
  async getActiveBankAccounts() {
    return db.select().from(bankAccounts).where(eq(bankAccounts.isActive, true));
  }
  async getAllBankAccounts() {
    return db.select().from(bankAccounts).orderBy(bankAccounts.bankName);
  }
  async createBankAccount(account: InsertBankAccount) {
    const [a] = await db.insert(bankAccounts).values(account).returning();
    return a;
  }
  async updateBankAccount(id: string, data: Partial<BankAccount>) {
    const [a] = await db.update(bankAccounts).set(data).where(eq(bankAccounts.id, id)).returning();
    return a;
  }

  // ─── Payments ──────────────────────────────────────────────────────────────
  async createPayment(payment: InsertPayment) {
    const [p] = await db.insert(payments).values(payment).returning();
    return p;
  }
  async getPaymentsByUser(userId: string) {
    return db.select().from(payments)
      .where(eq(payments.userId, userId))
      .orderBy(desc(payments.createdAt));
  }
  async getPaymentById(id: string) {
    const [p] = await db.select().from(payments).where(eq(payments.id, id));
    return p;
  }
  async updatePaymentStatus(id: string, status: string, extra?: Partial<Payment>) {
    const [p] = await db.update(payments)
      .set({ status, ...extra })
      .where(eq(payments.id, id))
      .returning();
    return p;
  }
  async getAllPayments() {
    return db.select().from(payments).orderBy(desc(payments.createdAt));
  }

  // ─── Subscriptions ─────────────────────────────────────────────────────────
  async createSubscription(sub: InsertSubscription) {
    const [s] = await db.insert(subscriptions).values(sub).returning();
    return s;
  }
  async getActiveSubscription(userId: string) {
    const [s] = await db.select().from(subscriptions)
      .where(and(eq(subscriptions.userId, userId), eq(subscriptions.status, "active")));
    return s;
  }
  async getUserSubscription(userId: string) {
    const [s] = await db.select().from(subscriptions)
      .where(eq(subscriptions.userId, userId))
      .orderBy(desc(subscriptions.createdAt));
    return s;
  }

  // ─── Wedding Checklist ─────────────────────────────────────────────────────
  async getChecklistByUser(userId: string) {
    return db.select().from(weddingChecklists)
      .where(eq(weddingChecklists.userId, userId))
      .orderBy(weddingChecklists.sortOrder);
  }
  async createChecklistItem(item: InsertChecklist) {
    const [c] = await db.insert(weddingChecklists).values(item).returning();
    return c;
  }
  async updateChecklistItem(id: string, data: Partial<WeddingChecklist>) {
    const [c] = await db.update(weddingChecklists).set(data).where(eq(weddingChecklists.id, id)).returning();
    return c;
  }
  async deleteChecklistItem(id: string) {
    await db.delete(weddingChecklists).where(eq(weddingChecklists.id, id));
  }
  async bulkCreateChecklist(items: InsertChecklist[]) {
    const created = await db.insert(weddingChecklists).values(items).returning();
    return created;
  }

  // ─── Budget ────────────────────────────────────────────────────────────────
  async getBudgetByUser(userId: string) {
    return db.select().from(budgetItems)
      .where(eq(budgetItems.userId, userId))
      .orderBy(desc(budgetItems.createdAt));
  }
  async createBudgetItem(item: InsertBudgetItem) {
    const [b] = await db.insert(budgetItems).values(item).returning();
    return b;
  }
  async updateBudgetItem(id: string, data: Partial<BudgetItem>) {
    const [b] = await db.update(budgetItems).set(data).where(eq(budgetItems.id, id)).returning();
    return b;
  }
  async deleteBudgetItem(id: string) {
    await db.delete(budgetItems).where(eq(budgetItems.id, id));
  }

  // ─── Vendor Categories ─────────────────────────────────────────────────────
  async getAllVendorCategories() {
    return db.select().from(vendorCategories).orderBy(vendorCategories.sortOrder);
  }
  async createVendorCategory(cat: InsertVendorCategory) {
    const [c] = await db.insert(vendorCategories).values(cat).returning();
    return c;
  }

  // ─── Vendors ───────────────────────────────────────────────────────────────
  async getAllVendors(params?: { categorySlug?: string; search?: string }) {
    const all = await db.select({
      vendor: vendors,
      category: vendorCategories,
    })
      .from(vendors)
      .leftJoin(vendorCategories, eq(vendors.categoryId, vendorCategories.id))
      .where(eq(vendors.isActive, true))
      .orderBy(vendors.name);

    let result = all.map(r => ({ ...r.vendor, category: r.category }));

    if (params?.categorySlug && params.categorySlug !== "all") {
      result = result.filter(v => (v as any).category?.slug === params.categorySlug);
    }
    if (params?.search) {
      const s = params.search.toLowerCase();
      result = result.filter(v =>
        v.name.toLowerCase().includes(s) ||
        (v.location ?? "").toLowerCase().includes(s)
      );
    }
    return result as any[];
  }
  async getVendorBySlug(slug: string) {
    const [v] = await db.select().from(vendors).where(eq(vendors.slug, slug));
    return v;
  }
  async createVendor(vendor: InsertVendor) {
    const [v] = await db.insert(vendors).values(vendor).returning();
    return v;
  }
  async updateVendor(id: string, data: Partial<Vendor>) {
    const [v] = await db.update(vendors).set(data).where(eq(vendors.id, id)).returning();
    return v;
  }

  // ─── Music Tracks ──────────────────────────────────────────────────────────
  async getActiveMusicTracks() {
    return db.select().from(musicTracks)
      .where(eq(musicTracks.isActive, true))
      .orderBy(musicTracks.title);
  }
  async getAllMusicTracks() {
    return db.select().from(musicTracks).orderBy(desc(musicTracks.createdAt));
  }
  async createMusicTrack(track: InsertMusicTrack) {
    const [t] = await db.insert(musicTracks).values(track).returning();
    return t;
  }
  async updateMusicTrack(id: string, data: Partial<MusicTrack>) {
    const [t] = await db.update(musicTracks).set(data).where(eq(musicTracks.id, id)).returning();
    return t;
  }
  async deleteMusicTrack(id: string) {
    await db.delete(musicTracks).where(eq(musicTracks.id, id));
  }

  // ─── Guest Check-in ────────────────────────────────────────────────────────
  async createCheckin(checkin: InsertGuestCheckin) {
    const [c] = await db.insert(guestCheckins).values(checkin).returning();
    return c;
  }
  async getCheckinsByInvitation(invitationId: string) {
    return db.select().from(guestCheckins)
      .where(eq(guestCheckins.invitationId, invitationId))
      .orderBy(desc(guestCheckins.checkinTime));
  }

  // ─── Share Tracking ────────────────────────────────────────────────────────
  async trackShare(invitationId: string, platform: string) {
    await db.insert(shareTracking).values({ invitationId, platform });
  }
  async getShareStatsByInvitation(invitationId: string) {
    const rows = await db.select({
      platform: shareTracking.platform,
      count: count(),
    })
      .from(shareTracking)
      .where(eq(shareTracking.invitationId, invitationId))
      .groupBy(shareTracking.platform);
    return rows.map(r => ({ platform: r.platform, count: Number(r.count) }));
  }
}

export const storage = new DatabaseStorage();
