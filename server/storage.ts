import { db } from "./db";
import { eq, desc, and, sql, avg, count, gte, lte, ilike, or } from "drizzle-orm";
import {
  users, invitations, rsvpResponses, guestMessages, digitalGifts, galleryImages,
  weddingThemes, themeBlocks, themeReviews, invitationViews, siteSettings,
  pricingPlans, bankAccounts, payments, subscriptions,
  musicTracks, guestCheckins, shareTracking,
  userTemplates, userTemplateSections,
  guests, loveStoryItems, mediaAssets, customDomains,
  coupons, couponUsages, referralCodes, referralUsages, giftConfirmations,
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
  type MusicTrack, type InsertMusicTrack,
  type GuestCheckin, type InsertGuestCheckin,
  type ShareTracking,
  type UserTemplate, type InsertUserTemplate,
  type UserTemplateSection, type InsertUserTemplateSection,
  type Guest, type InsertGuest,
  type LoveStoryItem, type InsertLoveStoryItem,
  type MediaAsset, type InsertMediaAsset,
  type CustomDomain,
  type Coupon, type InsertCoupon,
  type CouponUsage,
  type ReferralCode,
  type GiftConfirmation, type InsertGiftConfirmation,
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

  // Media Assets
  getMediaAssets(userId: string): Promise<MediaAsset[]>;
  getMediaAssetById(id: string): Promise<MediaAsset | undefined>;
  createMediaAsset(data: InsertMediaAsset): Promise<MediaAsset>;
  deleteMediaAsset(id: string): Promise<MediaAsset | undefined>;

  // User Templates
  getUserTemplates(userId: string): Promise<UserTemplate[]>;
  getUserTemplateById(id: string): Promise<UserTemplate | undefined>;
  createUserTemplate(data: InsertUserTemplate): Promise<UserTemplate>;
  updateUserTemplate(id: string, data: Partial<UserTemplate>): Promise<UserTemplate | undefined>;
  deleteUserTemplate(id: string): Promise<void>;
  getTemplateSections(templateId: string): Promise<UserTemplateSection[]>;
  upsertTemplateSections(templateId: string, sections: Omit<InsertUserTemplateSection, "templateId">[]): Promise<UserTemplateSection[]>;
  // Custom Domains
  getCustomDomain(userId: string): Promise<CustomDomain | undefined>;
  createCustomDomain(data: any): Promise<CustomDomain>;
  updateCustomDomain(userId: string, data: Partial<CustomDomain>): Promise<CustomDomain | undefined>;
  getAllCustomDomains(): Promise<(CustomDomain & { userEmail: string; userName: string })[]>;
  updateCustomDomainStatus(id: string, status: string, adminNotes?: string): Promise<CustomDomain | undefined>;

  // Coupons
  getCoupons(): Promise<Coupon[]>;
  getCoupon(id: string): Promise<Coupon | undefined>;
  getCouponByCode(code: string): Promise<Coupon | undefined>;
  createCoupon(coupon: InsertCoupon): Promise<Coupon>;
  updateCoupon(id: string, data: Partial<Coupon>): Promise<Coupon | undefined>;
  deleteCoupon(id: string): Promise<void>;

  // Referrals
  getAllReferralCodes(): Promise<(ReferralCode & { userEmail: string; userName: string })[]>;
}

export class DatabaseStorage implements IStorage {
  async getCustomDomain(userId: string) {
    const [cd] = await db.select().from(customDomains).where(eq(customDomains.userId, userId));
    return cd;
  }

  async createCustomDomain(data: any) {
    const [cd] = await db.insert(customDomains).values(data).returning();
    return cd;
  }

  async updateCustomDomain(userId: string, data: Partial<CustomDomain>) {
    const [cd] = await db.update(customDomains)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(customDomains.userId, userId))
      .returning();
    return cd;
  }

  async getAllCustomDomains() {
    return db.select({
      id: customDomains.id,
      userId: customDomains.userId,
      domain: customDomains.domain,
      status: customDomains.status,
      verificationToken: customDomains.verificationToken,
      adminNotes: customDomains.adminNotes,
      createdAt: customDomains.createdAt,
      updatedAt: customDomains.updatedAt,
      userEmail: users.email,
      userName: users.fullName,
    })
      .from(customDomains)
      .innerJoin(users, eq(customDomains.userId, users.id))
      .orderBy(desc(customDomains.createdAt));
  }

  async updateCustomDomainStatus(id: string, status: string, adminNotes?: string) {
    const [cd] = await db.update(customDomains)
      .set({ status, adminNotes, updatedAt: new Date() })
      .where(eq(customDomains.id, id))
      .returning();
    return cd;
  }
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

  async createCheckin(checkin: InsertGuestCheckin) {
    const [c] = await db.insert(guestCheckins).values(checkin).returning();
    return c;
  }
  async getCheckinsByInvitation(invitationId: string) {
    return db.select().from(guestCheckins)
      .where(eq(guestCheckins.invitationId, invitationId))
      .orderBy(desc(guestCheckins.checkinTime));
  }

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

  // ─── User Templates ────────────────────────────────────────────────────────
  async getUserTemplates(userId: string) {
    return db.select().from(userTemplates)
      .where(eq(userTemplates.userId, userId))
      .orderBy(desc(userTemplates.createdAt));
  }

  async getUserTemplateById(id: string) {
    const [t] = await db.select().from(userTemplates).where(eq(userTemplates.id, id));
    return t;
  }

  async createUserTemplate(data: InsertUserTemplate) {
    const [t] = await db.insert(userTemplates).values(data).returning();
    return t;
  }

  async updateUserTemplate(id: string, data: Partial<UserTemplate>) {
    const [t] = await db.update(userTemplates)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(userTemplates.id, id))
      .returning();
    return t;
  }

  async deleteUserTemplate(id: string) {
    await db.delete(userTemplateSections).where(eq(userTemplateSections.templateId, id));
    await db.delete(userTemplates).where(eq(userTemplates.id, id));
  }

  async getTemplateSections(templateId: string) {
    return db.select().from(userTemplateSections)
      .where(eq(userTemplateSections.templateId, templateId))
      .orderBy(userTemplateSections.sortOrder);
  }

  async upsertTemplateSections(templateId: string, sections: Omit<InsertUserTemplateSection, "templateId">[]) {
    await db.delete(userTemplateSections).where(eq(userTemplateSections.templateId, templateId));
    if (sections.length === 0) return [];
    const inserted = await db.insert(userTemplateSections)
      .values(sections.map((s, i) => ({ ...s, templateId, sortOrder: i })))
      .returning();
    return inserted;
  }

  async duplicateUserTemplate(id: string, userId: string) {
    const original = await this.getUserTemplateById(id);
    if (!original) throw new Error("Template not found");
    const sections = await this.getTemplateSections(id);
    const [newTemplate] = await db.insert(userTemplates).values({
      userId,
      name: `Salinan dari ${original.name}`,
      baseThemeId: original.baseThemeId,
      globalSettings: original.globalSettings,
    }).returning();
    if (sections.length > 0) {
      await db.insert(userTemplateSections).values(
        sections.map(s => ({ ...s, id: undefined as any, templateId: newTemplate.id }))
      );
    }
    return newTemplate;
  }

  async duplicateInvitation(id: string, userId: string) {
    const original = await this.getInvitation(id);
    if (!original) throw new Error("Invitation not found");
    const baseSlug = original.slug + "-copy";
    let slug = baseSlug;
    let counter = 1;
    while (await this.getInvitationBySlug(slug)) {
      slug = `${baseSlug}-${counter++}`;
    }
    const { id: _id, createdAt: _c, updatedAt: _u, publishedAt: _p, openedCount: _oc, ...rest } = original;
    const [newInv] = await db.insert(invitations).values({
      ...rest,
      userId,
      slug,
      status: "draft",
      brideName: original.brideName,
      groomName: original.groomName,
    }).returning();
    return newInv;
  }

  // ─── GUESTS ──────────────────────────────────────────────────────────────────
  async getGuestsByInvitation(invitationId: string) {
    return db.select().from(guests)
      .where(eq(guests.invitationId, invitationId))
      .orderBy(guests.name);
  }

  async getGuestByToken(token: string) {
    const [g] = await db.select().from(guests).where(eq(guests.guestToken, token));
    return g;
  }

  async getGuestById(id: string) {
    const [g] = await db.select().from(guests).where(eq(guests.id, id));
    return g;
  }

  async createGuest(data: InsertGuest) {
    const [g] = await db.insert(guests).values(data).returning();
    return g;
  }

  async updateGuest(id: string, data: Partial<Guest>) {
    const [g] = await db.update(guests)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(guests.id, id))
      .returning();
    return g;
  }

  async deleteGuest(id: string) {
    await db.delete(guests).where(eq(guests.id, id));
  }

  async checkInGuest(guestId: string) {
    const [g] = await db.update(guests)
      .set({ checkedIn: true, checkedInAt: new Date(), updatedAt: new Date() })
      .where(eq(guests.id, guestId))
      .returning();
    return g;
  }

  async getGuestStats(invitationId: string) {
    const all = await db.select().from(guests).where(eq(guests.invitationId, invitationId));
    return {
      total: all.length,
      invited: all.filter(g => g.invitedStatus === "invited").length,
      rsvpConfirmed: all.filter(g => g.rsvpStatus === "confirmed").length,
      rsvpDeclined: all.filter(g => g.rsvpStatus === "declined").length,
      checkedIn: all.filter(g => g.checkedIn).length,
    };
  }

  // ─── LOVE STORY ──────────────────────────────────────────────────────────────
  async getLoveStoryItems(invitationId: string) {
    return db.select().from(loveStoryItems)
      .where(eq(loveStoryItems.invitationId, invitationId))
      .orderBy(loveStoryItems.sortOrder);
  }

  async createLoveStoryItem(data: InsertLoveStoryItem) {
    const [item] = await db.insert(loveStoryItems).values(data).returning();
    return item;
  }

  async updateLoveStoryItem(id: string, data: Partial<LoveStoryItem>) {
    const [item] = await db.update(loveStoryItems).set(data).where(eq(loveStoryItems.id, id)).returning();
    return item;
  }

  async deleteLoveStoryItem(id: string) {
    await db.delete(loveStoryItems).where(eq(loveStoryItems.id, id));
  }

  // ─── MEDIA ASSETS ────────────────────────────────────────────────────────────
  async getMediaAssets(userId: string) {
    return db.select().from(mediaAssets)
      .where(eq(mediaAssets.userId, userId))
      .orderBy(desc(mediaAssets.createdAt));
  }

  async createMediaAsset(data: InsertMediaAsset) {
    const [asset] = await db.insert(mediaAssets).values(data).returning();
    return asset;
  }

  async deleteMediaAsset(id: string) {
    const [asset] = await db.delete(mediaAssets).where(eq(mediaAssets.id, id)).returning();
    return asset;
  }

  async getMediaAssetById(id: string) {
    const [asset] = await db.select().from(mediaAssets).where(eq(mediaAssets.id, id));
    return asset;
  }

  // ─── CUSTOM DOMAINS ──────────────────────────────────────────────────────────
  async getUserDomain(userId: string) {
    const [d] = await db.select().from(customDomains).where(eq(customDomains.userId, userId));
    return d;
  }

  async upsertUserDomain(userId: string, domain: string) {
    const existing = await this.getUserDomain(userId);
    if (existing) {
      const [d] = await db.update(customDomains)
        .set({ domain, status: "pending", updatedAt: new Date() })
        .where(eq(customDomains.userId, userId))
        .returning();
      return d;
    }
    const [d] = await db.insert(customDomains).values({ userId, domain }).returning();
    return d;
  }

  async getAllDomains() {
    return db.select({
      id: customDomains.id,
      userId: customDomains.userId,
      domain: customDomains.domain,
      status: customDomains.status,
      verificationToken: customDomains.verificationToken,
      adminNotes: customDomains.adminNotes,
      createdAt: customDomains.createdAt,
      updatedAt: customDomains.updatedAt,
      userEmail: users.email,
      userName: users.username,
    })
      .from(customDomains)
      .leftJoin(users, eq(customDomains.userId, users.id))
      .orderBy(desc(customDomains.createdAt));
  }

  async updateDomainStatus(id: string, status: string, adminNotes?: string) {
    const [d] = await db.update(customDomains)
      .set({ status, adminNotes: adminNotes ?? undefined, updatedAt: new Date() })
      .where(eq(customDomains.id, id))
      .returning();
    return d;
  }

  // ─── COUPONS ─────────────────────────────────────────────────────────────────
  async getAllCoupons() {
    return db.select().from(coupons).orderBy(desc(coupons.createdAt));
  }

  async getCouponByCode(code: string) {
    const [c] = await db.select().from(coupons)
      .where(and(eq(coupons.code, code.toUpperCase()), eq(coupons.isActive, true)));
    return c;
  }

  async createCoupon(data: InsertCoupon) {
    const [c] = await db.insert(coupons).values({ ...data, code: data.code.toUpperCase() }).returning();
    return c;
  }

  async updateCoupon(id: string, data: Partial<Coupon>) {
    const [c] = await db.update(coupons).set(data).where(eq(coupons.id, id)).returning();
    return c;
  }

  async deleteCoupon(id: string) {
    await db.delete(coupons).where(eq(coupons.id, id));
  }

  async applyCoupon(couponId: string, userId: string, paymentId: string, discountAmount: number) {
    await db.update(coupons).set({ usageCount: sql`usage_count + 1` }).where(eq(coupons.id, couponId));
    const [usage] = await db.insert(couponUsages).values({ couponId, userId, paymentId, discountAmount }).returning();
    return usage;
  }

  // ─── REFERRALS ────────────────────────────────────────────────────────────────
  async getReferralCode(userId: string) {
    const [r] = await db.select().from(referralCodes).where(eq(referralCodes.userId, userId));
    return r;
  }

  async createReferralCode(userId: string) {
    const user = await this.getUser(userId);
    const base = (user?.username || "user").substring(0, 8).toUpperCase();
    const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const code = `${base}${suffix}`;
    const [r] = await db.insert(referralCodes).values({ userId, code }).returning();
    return r;
  }

  async getOrCreateReferralCode(userId: string) {
    const existing = await this.getReferralCode(userId);
    if (existing) return existing;
    return this.createReferralCode(userId);
  }

  async getReferralStats(userId: string) {
    const code = await this.getReferralCode(userId);
    if (!code) return { code: null, totalReferrals: 0, referrals: [] };
    const usages = await db.select({
      id: referralUsages.id,
      createdAt: referralUsages.createdAt,
      userEmail: users.email,
    })
      .from(referralUsages)
      .leftJoin(users, eq(referralUsages.referredUserId, users.id))
      .where(eq(referralUsages.referralCodeId, code.id));
    return { code: code.code, totalReferrals: code.totalReferrals, referrals: usages };
  }

  async getAllReferralCodes() {
    return db.select({
      id: referralCodes.id,
      code: referralCodes.code,
      totalReferrals: referralCodes.totalReferrals,
      createdAt: referralCodes.createdAt,
      userEmail: users.email,
      userName: users.username,
    })
      .from(referralCodes)
      .leftJoin(users, eq(referralCodes.userId, users.id))
      .orderBy(desc(referralCodes.totalReferrals));
  }

  async recordReferralUsage(referralCodeId: string, referredUserId: string) {
    await db.update(referralCodes)
      .set({ totalReferrals: sql`total_referrals + 1` })
      .where(eq(referralCodes.id, referralCodeId));
    const [r] = await db.insert(referralUsages).values({ referralCodeId, referredUserId }).returning();
    return r;
  }

  // ─── GIFT CONFIRMATIONS ───────────────────────────────────────────────────────
  async getGiftConfirmations(invitationId: string) {
    return db.select().from(giftConfirmations)
      .where(eq(giftConfirmations.invitationId, invitationId))
      .orderBy(desc(giftConfirmations.createdAt));
  }

  async createGiftConfirmation(data: InsertGiftConfirmation) {
    const [g] = await db.insert(giftConfirmations).values(data).returning();
    return g;
  }
}

export const storage = new DatabaseStorage();
