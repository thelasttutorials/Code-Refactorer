import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("user"),
  fullName: text("full_name"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const invitations = pgTable("invitations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  slug: text("slug").notNull().unique(),
  brideName: text("bride_name").notNull(),
  groomName: text("groom_name").notNull(),
  bridePhoto: text("bride_photo"),
  groomPhoto: text("groom_photo"),
  coverImage: text("cover_image"),
  quote: text("quote"),
  quoteAuthor: text("quote_author"),
  akadDate: text("akad_date"),
  akadTime: text("akad_time"),
  akadVenue: text("akad_venue"),
  akadAddress: text("akad_address"),
  akadMapsUrl: text("akad_maps_url"),
  receptionDate: text("reception_date"),
  receptionTime: text("reception_time"),
  receptionVenue: text("reception_venue"),
  receptionAddress: text("reception_address"),
  receptionMapsUrl: text("reception_maps_url"),
  mapsUrl: text("maps_url"),
  musicUrl: text("music_url"),
  musicLabel: text("music_label"),
  saveTheDateEnabled: boolean("save_the_date_enabled").default(false),
  status: text("status").notNull().default("draft"),
  publishedAt: timestamp("published_at"),
  themeId: varchar("theme_id"),
  userTemplateId: varchar("user_template_id"),
  settings: jsonb("settings").default({}),
  openedCount: integer("opened_count").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const rsvpResponses = pgTable("rsvp_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invitationId: varchar("invitation_id").notNull().references(() => invitations.id),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  attending: text("attending").notNull(),
  guestCount: integer("guest_count").default(1),
  message: text("message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const guestMessages = pgTable("guest_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invitationId: varchar("invitation_id").notNull().references(() => invitations.id),
  name: text("name").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const digitalGifts = pgTable("digital_gifts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invitationId: varchar("invitation_id").notNull().references(() => invitations.id),
  type: text("type").notNull(),
  provider: text("provider").notNull(),
  accountNumber: text("account_number").notNull(),
  accountName: text("account_name").notNull(),
  sortOrder: integer("sort_order").default(0),
});

export const galleryImages = pgTable("gallery_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invitationId: varchar("invitation_id").notNull().references(() => invitations.id),
  url: text("url").notNull(),
  caption: text("caption"),
  sortOrder: integer("sort_order").default(0),
});

export const weddingThemes = pgTable("wedding_themes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  status: text("status").notNull().default("draft"),
  thumbnailUrl: text("thumbnail_url"),
  globalSettings: jsonb("global_settings").default({}),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const themeBlocks = pgTable("theme_blocks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  themeId: varchar("theme_id").notNull().references(() => weddingThemes.id),
  blockType: text("block_type").notNull(),
  sortOrder: integer("sort_order").default(0),
  content: jsonb("content").default({}),
  style: jsonb("style").default({}),
  isVisible: boolean("is_visible").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const themeReviews = pgTable("theme_reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  themeId: varchar("theme_id").notNull().references(() => weddingThemes.id),
  reviewerName: text("reviewer_name").notNull(),
  reviewerAvatar: text("reviewer_avatar"),
  rating: integer("rating").notNull().default(5),
  comment: text("comment").notNull(),
  weddingDateLabel: text("wedding_date_label"),
  isPublished: boolean("is_published").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const invitationViews = pgTable("invitation_views", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invitationId: varchar("invitation_id").notNull().references(() => invitations.id),
  ipAddress: text("ip_address"),
  device: text("device"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const siteSettings = pgTable("site_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: jsonb("value"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ─── PRICING & PAYMENT ────────────────────────────────────────────────────────
export const pricingPlans = pgTable("pricing_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  price: integer("price").notNull().default(0),
  maxInvitations: integer("max_invitations").default(1),
  features: jsonb("features").default([]),
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bankAccounts = pgTable("bank_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bankName: text("bank_name").notNull(),
  accountName: text("account_name").notNull(),
  accountNumber: text("account_number").notNull(),
  logoUrl: text("logo_url"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  pricingPlanId: varchar("pricing_plan_id").notNull().references(() => pricingPlans.id),
  invoiceNumber: text("invoice_number").notNull().unique(),
  amount: integer("amount").notNull(),
  uniqueCode: integer("unique_code").notNull().default(0),
  finalAmount: integer("final_amount").notNull(),
  discountAmount: integer("discount_amount").default(0),
  couponCode: text("coupon_code"),
  paymentMethod: text("payment_method").notNull().default("BANK_TRANSFER"),
  status: text("status").notNull().default("PENDING"),
  bankAccountId: varchar("bank_account_id").references(() => bankAccounts.id),
  transferProofUrl: text("transfer_proof_url"),
  paidAt: timestamp("paid_at"),
  rejectedReason: text("rejected_reason"),
  adminNotes: text("admin_notes"),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const subscriptions = pgTable("subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  pricingPlanId: varchar("pricing_plan_id").notNull().references(() => pricingPlans.id),
  paymentId: varchar("payment_id").references(() => payments.id),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── MUSIC ────────────────────────────────────────────────────────────────────
export const musicTracks = pgTable("music_tracks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  artist: text("artist").notNull(),
  sourceType: text("source_type").notNull().default("mp3"),
  audioUrl: text("audio_url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  duration: integer("duration"),
  isActive: boolean("is_active").default(true),
  addedBy: varchar("added_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── QR CHECK-IN ──────────────────────────────────────────────────────────────
export const guestCheckins = pgTable("guest_checkins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invitationId: varchar("invitation_id").notNull().references(() => invitations.id),
  rsvpId: varchar("rsvp_id").references(() => rsvpResponses.id),
  guestName: text("guest_name").notNull(),
  checkinTime: timestamp("checkin_time").defaultNow().notNull(),
  notes: text("notes"),
});

// ─── SHARE TRACKING ───────────────────────────────────────────────────────────
export const shareTracking = pgTable("share_tracking", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invitationId: varchar("invitation_id").notNull().references(() => invitations.id),
  platform: text("platform").notNull().default("other"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── USER TEMPLATES ───────────────────────────────────────────────────────────
export const userTemplates = pgTable("user_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  baseThemeId: varchar("base_theme_id"),
  globalSettings: jsonb("global_settings").default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const userTemplateSections = pgTable("user_template_sections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  templateId: varchar("template_id").notNull().references(() => userTemplates.id),
  sectionType: text("section_type").notNull(),
  title: text("title"),
  isVisible: boolean("is_visible").default(true),
  sortOrder: integer("sort_order").default(0),
  content: jsonb("content").default({}),
  style: jsonb("style").default({}),
});

// ─── GUESTS ───────────────────────────────────────────────────────────────────
export const guests = pgTable("guests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invitationId: varchar("invitation_id").notNull().references(() => invitations.id),
  name: text("name").notNull(),
  phone: text("phone"),
  email: text("email"),
  category: text("category").notNull().default("lainnya"),
  guestCount: integer("guest_count").default(1),
  notes: text("notes"),
  guestToken: varchar("guest_token").unique().default(sql`gen_random_uuid()`),
  invitedStatus: text("invited_status").notNull().default("not_invited"),
  rsvpStatus: text("rsvp_status").notNull().default("pending"),
  checkedIn: boolean("checked_in").default(false),
  checkedInAt: timestamp("checked_in_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ─── LOVE STORY ───────────────────────────────────────────────────────────────
export const loveStoryItems = pgTable("love_story_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invitationId: varchar("invitation_id").notNull().references(() => invitations.id),
  title: text("title").notNull(),
  dateLabel: text("date_label"),
  description: text("description"),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── MEDIA ASSETS ─────────────────────────────────────────────────────────────
export const mediaAssets = pgTable("media_assets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  filename: text("filename").notNull(),
  originalName: text("original_name"),
  fileUrl: text("file_url").notNull(),
  fileType: text("file_type").notNull().default("image"),
  fileSize: integer("file_size"),
  mimeType: text("mime_type"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── CUSTOM DOMAINS ───────────────────────────────────────────────────────────
export const customDomains = pgTable("custom_domains", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id),
  domain: text("domain").notNull(),
  status: text("status").notNull().default("pending"),
  verificationToken: varchar("verification_token").default(sql`gen_random_uuid()`),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ─── COUPONS ──────────────────────────────────────────────────────────────────
export const coupons = pgTable("coupons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  discountType: text("discount_type").notNull().default("percentage"),
  discountValue: integer("discount_value").notNull(),
  maxUsage: integer("max_usage"),
  usageCount: integer("usage_count").default(0),
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").default(true),
  appliesTo: text("applies_to").default("all"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const couponUsages = pgTable("coupon_usages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  couponId: varchar("coupon_id").notNull().references(() => coupons.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  paymentId: varchar("payment_id"),
  discountAmount: integer("discount_amount").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── REFERRALS ────────────────────────────────────────────────────────────────
export const referralCodes = pgTable("referral_codes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id),
  code: text("code").notNull().unique(),
  totalReferrals: integer("total_referrals").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const referralUsages = pgTable("referral_usages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  referralCodeId: varchar("referral_code_id").notNull().references(() => referralCodes.id),
  referredUserId: varchar("referred_user_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── GIFT CONFIRMATIONS ───────────────────────────────────────────────────────
export const giftConfirmations = pgTable("gift_confirmations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invitationId: varchar("invitation_id").notNull().references(() => invitations.id),
  giftId: varchar("gift_id"),
  senderName: text("sender_name").notNull(),
  amount: integer("amount"),
  message: text("message"),
  method: text("method").notNull().default("transfer"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── WEDDING PLANNER (kept for DB compat, not exposed in UI) ─────────────────
export const weddingChecklists = pgTable("wedding_checklists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  invitationId: varchar("invitation_id").references(() => invitations.id),
  title: text("title").notNull(),
  category: text("category").notNull().default("Lainnya"),
  isDone: boolean("is_done").default(false),
  dueDate: text("due_date"),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const budgetItems = pgTable("budget_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  invitationId: varchar("invitation_id").references(() => invitations.id),
  category: text("category").notNull().default("Lainnya"),
  itemName: text("item_name").notNull(),
  plannedAmount: integer("planned_amount").notNull().default(0),
  actualAmount: integer("actual_amount").default(0),
  isPaid: boolean("is_paid").default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── VENDORS (kept for DB compat, not exposed in UI) ─────────────────────────
export const vendorCategories = pgTable("vendor_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  icon: text("icon").default("📸"),
  description: text("description"),
  sortOrder: integer("sort_order").default(0),
});

export const vendors = pgTable("vendors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  categoryId: varchar("category_id").references(() => vendorCategories.id),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  location: text("location"),
  bio: text("bio"),
  coverImage: text("cover_image"),
  portfolioUrls: jsonb("portfolio_urls").default([]),
  priceMin: integer("price_min").default(0),
  priceMax: integer("price_max").default(0),
  priceUnit: text("price_unit").default("package"),
  phone: text("phone"),
  instagram: text("instagram"),
  website: text("website"),
  isVerified: boolean("is_verified").default(false),
  isActive: boolean("is_active").default(true),
  avgRating: integer("avg_rating").default(0),
  reviewCount: integer("review_count").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── INSERT SCHEMAS ───────────────────────────────────────────────────────────
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  username: true,
  password: true,
  fullName: true,
});

export const insertInvitationSchema = createInsertSchema(invitations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  openedCount: true,
  publishedAt: true,
});

export const insertRsvpSchema = createInsertSchema(rsvpResponses).omit({
  id: true,
  createdAt: true,
});

export const insertGuestMessageSchema = createInsertSchema(guestMessages).omit({
  id: true,
  createdAt: true,
});

export const insertDigitalGiftSchema = createInsertSchema(digitalGifts).omit({
  id: true,
});

export const insertGalleryImageSchema = createInsertSchema(galleryImages).omit({
  id: true,
});

export const insertThemeSchema = createInsertSchema(weddingThemes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertThemeBlockSchema = createInsertSchema(themeBlocks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertThemeReviewSchema = createInsertSchema(themeReviews).omit({
  id: true,
  createdAt: true,
});

export const insertPricingPlanSchema = createInsertSchema(pricingPlans).omit({ id: true, createdAt: true });
export const insertBankAccountSchema = createInsertSchema(bankAccounts).omit({ id: true, createdAt: true });
export const insertPaymentSchema = createInsertSchema(payments).omit({ id: true, createdAt: true });
export const insertSubscriptionSchema = createInsertSchema(subscriptions).omit({ id: true, createdAt: true });
export const insertMusicTrackSchema = createInsertSchema(musicTracks).omit({ id: true, createdAt: true });
export const insertGuestCheckinSchema = createInsertSchema(guestCheckins).omit({ id: true, checkinTime: true });
export const insertShareTrackingSchema = createInsertSchema(shareTracking).omit({ id: true, createdAt: true });
export const insertUserTemplateSchema = createInsertSchema(userTemplates).omit({ id: true, createdAt: true, updatedAt: true });
export const insertUserTemplateSectionSchema = createInsertSchema(userTemplateSections).omit({ id: true });
export const insertGuestSchema = createInsertSchema(guests).omit({ id: true, guestToken: true, createdAt: true, updatedAt: true });
export const insertLoveStoryItemSchema = createInsertSchema(loveStoryItems).omit({ id: true, createdAt: true });
export const insertMediaAssetSchema = createInsertSchema(mediaAssets).omit({ id: true, createdAt: true });
export const insertCustomDomainSchema = createInsertSchema(customDomains).omit({ id: true, verificationToken: true, createdAt: true, updatedAt: true });
export const insertCouponSchema = createInsertSchema(coupons).omit({ id: true, usageCount: true, createdAt: true });
export const insertCouponUsageSchema = createInsertSchema(couponUsages).omit({ id: true, createdAt: true });
export const insertReferralCodeSchema = createInsertSchema(referralCodes).omit({ id: true, totalReferrals: true, createdAt: true });
export const insertReferralUsageSchema = createInsertSchema(referralUsages).omit({ id: true, createdAt: true });
export const insertGiftConfirmationSchema = createInsertSchema(giftConfirmations).omit({ id: true, createdAt: true });

// ─── TYPES ────────────────────────────────────────────────────────────────────
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Invitation = typeof invitations.$inferSelect;
export type InsertInvitation = z.infer<typeof insertInvitationSchema>;
export type RsvpResponse = typeof rsvpResponses.$inferSelect;
export type InsertRsvp = z.infer<typeof insertRsvpSchema>;
export type GuestMessage = typeof guestMessages.$inferSelect;
export type InsertGuestMessage = z.infer<typeof insertGuestMessageSchema>;
export type DigitalGift = typeof digitalGifts.$inferSelect;
export type InsertDigitalGift = z.infer<typeof insertDigitalGiftSchema>;
export type GalleryImage = typeof galleryImages.$inferSelect;
export type InsertGalleryImage = z.infer<typeof insertGalleryImageSchema>;
export type WeddingTheme = typeof weddingThemes.$inferSelect;
export type InsertTheme = z.infer<typeof insertThemeSchema>;
export type ThemeBlock = typeof themeBlocks.$inferSelect;
export type InsertThemeBlock = z.infer<typeof insertThemeBlockSchema>;
export type ThemeReview = typeof themeReviews.$inferSelect;
export type InsertThemeReview = z.infer<typeof insertThemeReviewSchema>;
export type InvitationView = typeof invitationViews.$inferSelect;
export type SiteSetting = typeof siteSettings.$inferSelect;
export type PricingPlan = typeof pricingPlans.$inferSelect;
export type InsertPricingPlan = z.infer<typeof insertPricingPlanSchema>;
export type BankAccount = typeof bankAccounts.$inferSelect;
export type InsertBankAccount = z.infer<typeof insertBankAccountSchema>;
export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
export type MusicTrack = typeof musicTracks.$inferSelect;
export type InsertMusicTrack = z.infer<typeof insertMusicTrackSchema>;
export type GuestCheckin = typeof guestCheckins.$inferSelect;
export type InsertGuestCheckin = z.infer<typeof insertGuestCheckinSchema>;
export type ShareTracking = typeof shareTracking.$inferSelect;
export type UserTemplate = typeof userTemplates.$inferSelect;
export type InsertUserTemplate = z.infer<typeof insertUserTemplateSchema>;
export type UserTemplateSection = typeof userTemplateSections.$inferSelect;
export type InsertUserTemplateSection = z.infer<typeof insertUserTemplateSectionSchema>;
export type Guest = typeof guests.$inferSelect;
export type InsertGuest = z.infer<typeof insertGuestSchema>;
export type LoveStoryItem = typeof loveStoryItems.$inferSelect;
export type InsertLoveStoryItem = z.infer<typeof insertLoveStoryItemSchema>;
export type MediaAsset = typeof mediaAssets.$inferSelect;
export type InsertMediaAsset = z.infer<typeof insertMediaAssetSchema>;
export type CustomDomain = typeof customDomains.$inferSelect;
export type InsertCustomDomain = z.infer<typeof insertCustomDomainSchema>;
export type Coupon = typeof coupons.$inferSelect;
export type InsertCoupon = z.infer<typeof insertCouponSchema>;
export type CouponUsage = typeof couponUsages.$inferSelect;
export type ReferralCode = typeof referralCodes.$inferSelect;
export type ReferralUsage = typeof referralUsages.$inferSelect;
export type GiftConfirmation = typeof giftConfirmations.$inferSelect;
export type InsertGiftConfirmation = z.infer<typeof insertGiftConfirmationSchema>;

export type ThemeGlobalSettings = {
  fontHeading?: string;
  fontBody?: string;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  backgroundColor?: string;
  textColor?: string;
  borderRadius?: string;
  sectionSpacing?: string;
  overlayOpacity?: number;
  animationStyle?: string;
  badge?: string;
  subtitle?: string;
  suitedFor?: string[];
  features?: string[];
  coverImage?: string;
};

export type BlockContent = {
  heading?: string;
  subheading?: string;
  body?: string;
  buttonText?: string;
  buttonLink?: string;
  imageUrl?: string;
  [key: string]: unknown;
};

export type BlockStyle = {
  backgroundColor?: string;
  backgroundImage?: string;
  textColor?: string;
  padding?: string;
  textAlign?: string;
  overlayOpacity?: number;
  [key: string]: unknown;
};

export type ThemeWithStats = WeddingTheme & {
  avgRating: number;
  reviewCount: number;
  reviews?: ThemeReview[];
};
