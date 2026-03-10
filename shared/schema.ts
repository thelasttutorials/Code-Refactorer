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
  receptionDate: text("reception_date"),
  receptionTime: text("reception_time"),
  receptionVenue: text("reception_venue"),
  receptionAddress: text("reception_address"),
  mapsUrl: text("maps_url"),
  musicUrl: text("music_url"),
  status: text("status").notNull().default("draft"),
  publishedAt: timestamp("published_at"),
  themeId: varchar("theme_id"),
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
