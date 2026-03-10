# WedSaas — Platform Undangan Pernikahan Digital

## Overview
WedSaas is a comprehensive SaaS platform for creating and managing digital wedding invitations. Built with TypeScript, React, Express, and PostgreSQL. The UI is in Bahasa Indonesia.

## Architecture

### Stack
- **Frontend**: React + Vite + TypeScript + TanStack Query + shadcn/ui + Wouter routing
- **Backend**: Express.js + Passport.js (session auth) + Drizzle ORM
- **Database**: PostgreSQL (Replit provisioned)
- **Styling**: Tailwind CSS + Playfair Display serif for wedding headings
- **Drag & Drop**: @dnd-kit for theme builder sections
- **File Upload**: multer (files stored in public/uploads/{userId}/, served at /uploads)

### Key Directories
- `client/src/pages/` — All React pages
- `client/src/components/` — Shared components (layout/dashboard-layout.tsx for sidebar, ai-copy-assistant.tsx)
- `server/` — Express backend
- `shared/schema.ts` — Drizzle schema + Zod types shared between client/server
- `public/uploads/` — User uploaded media files

## Features

### Public Pages
1. **Landing page** (`/`) — Hero, features, how-it-works, live theme cards from API, pricing, testimonials, FAQ. Reads CMS data from /api/settings with hardcoded fallbacks.
2. **Themes Listing** (`/themes`) — Grid of all published themes with ratings, preview/review/use CTAs
3. **Theme Detail** (`/themes/:slug`) — Hero mockup, description, suitedFor tags, features, reviews, sticky CTA
4. **Theme Preview** (`/themes/:slug/preview`) — Full demo with mobile/desktop toggle, 11 sections, share button
5. **Public Invitation** (`/invite/:slug` OR `/invitation/:slug`) — Full page with cover animation, countdown, RSVP, messages, gifts, gallery, love story timeline, share buttons, maps/waze/calendar buttons, watermark for free plan. Supports ?guest=token for personalized display.
6. **Guest Check-in** (`/checkin/:invitationId`) — Staff mobile-friendly check-in page with search and recent history

### User Dashboard (`/dashboard/*`)
1. **Dashboard** — Stats overview, invitation cards with duplicate/delete dropdown
2. **Invitation Editor** — Multi-tab editor: Basic (with AI Copy Assistant), Events (with maps URLs), Media (music library picker, music label), Gallery, Digital Gifts, RSVP & QR, Theme, Love Story (new tab), Save The Date toggle
3. **Guest Management** (`/dashboard/guests`) — Full CRUD for guests, stats, personalized link copy, WhatsApp share, category filters
4. **Media Library** (`/dashboard/media`) — Upload and manage images/audio files, copy URLs, filter by type
5. **My Templates** (`/dashboard/templates`) — List + duplicate user templates
6. **Template Builder** (`/dashboard/templates/:id/edit`) — Section-based editor
7. **Domain Settings** (`/dashboard/domain`) — Custom domain configuration with DNS guide and status tracking
8. **Billing/Subscription** (`/dashboard/billing`) — Plan cards, coupon code input with discount preview, referral code display + share, payment history
9. **Dark Mode** — Toggle in top header bar, persisted in localStorage

### Admin Panel (`/admin/*`)
1. **Admin Dashboard** — Stats overview, quick actions
2. **User Management** — List all users, change roles
3. **Invitation Management** — All invitations
4. **Theme Builder** — Drag-and-drop canvas + blocks + inspector
5. **Payment Management** — Search/filter, payment detail modal, status control
6. **Coupon Management** (`/admin/coupons`) — Create/edit/delete coupons with code generator, type (% or fixed), expiry, usage limits
7. **Referral Overview** (`/admin/referrals`) — View all referral codes and usage stats
8. **Domain Management** (`/admin/domains`) — Review and approve/reject user domain requests
9. **CMS Landing** (`/admin/cms`) — Edit hero, features, how-it-works, testimonials, FAQ, stats, section visibility
10. **Music Library** (`/admin/music`) — Add/edit/delete music tracks
11. **Site Settings** — SEO meta, landing content

## Database Schema

### Core Tables
- `users` — Auth + role (user/admin)
- `invitations` — Wedding invitation data + slug + status + publishedAt + userTemplateId + akadMapsUrl + receptionMapsUrl + saveTheDateEnabled
- `rsvp_responses` — Guest RSVP entries
- `guest_messages` — Guest messages
- `digital_gifts` — Bank/e-wallet entries
- `gallery_images` — Photo gallery
- `wedding_themes` — Theme templates with globalSettings
- `theme_blocks` — DnD blocks within themes
- `theme_reviews` — Theme ratings & reviews
- `invitation_views` — View tracking (ip, device, timestamp)
- `site_settings` — Key/value site settings (also used for CMS: cms_hero, cms_features, etc.)
- `pricing_plans` — Free/Premium/Business plans
- `bank_accounts` — Bank transfer targets
- `payments` — Invoice records with status (PENDING→WAITING_CONFIRMATION→PAID/REJECTED), discountAmount, couponCode
- `subscriptions` — Active user subscriptions
- `music_tracks` — Music tracks for invitation background
- `guest_checkins` — QR check-in records
- `share_tracking` — Share event tracking
- `user_templates` — User-created section templates
- `user_template_sections` — Sections per template

### New Tables (Phase 2)
- `guests` — Guest list with personalized token (guestToken), category, RSVP/check-in status
- `love_story_items` — Timeline items for couple's love story
- `media_assets` — Uploaded files (image/audio) per user
- `custom_domains` — Custom domain requests with status (pending/active/failed)
- `coupons` — Discount codes with type (percentage/fixed), usage limits, expiry
- `coupon_usages` — Coupon usage tracking per user/payment
- `referral_codes` — Per-user referral codes (auto-generated)
- `referral_usages` — Referral usage tracking
- `gift_confirmations` — Transfer confirmation submissions from invitation public page

## Seed Data (auto-created on first startup)
- Admin: `admin@wedsaas.com` / `admin123456`
- Demo user: `demo@wedsaas.com` / `demo123456`
- 4 demo themes: Classic Elegant, Minimal Modern, Romantic Floral, Luxury Gold
- Sample invitation for demo user at `/invitation/reza-alya-2025`
- 3 pricing plans: Gratis (free), Premium (Rp149k), Bisnis (Rp349k)
- 3 bank accounts: BCA, Mandiri, BNI
- 10 music tracks (wedding songs)

## Key API Routes

### New Phase 2 Routes
- `GET/POST/PUT/DELETE /api/invitations/:id/guests` — Guest CRUD
- `GET /api/invitations/:id/guest-stats` — Guest statistics
- `POST /api/guests/:guestId/checkin` — Staff check-in
- `POST /api/guests/checkin-public` — Public check-in by token
- `GET /api/public/guest/:token` — Guest info by token
- `GET/POST/PUT/DELETE /api/invitations/:id/love-story` — Love story CRUD
- `POST /api/media/upload` — File upload (multipart)
- `GET/DELETE /api/media/:id` — Media management
- `GET/PUT /api/domain` — User domain config
- `GET/PUT /api/admin/domains/:id/status` — Admin domain management
- `POST /api/coupons/validate` — Validate coupon code (public)
- `GET/POST/PUT/DELETE /api/admin/coupons` — Admin coupon management
- `GET /api/referral` — Get/create user's referral code
- `GET /api/admin/referrals` — Admin referral overview
- `POST /api/invitations/:id/duplicate` — Duplicate invitation
- `POST /api/user-templates/:id/duplicate` — Duplicate template
- `POST /api/public/invitation/:slug/gift-confirm` — Gift confirmation

## User Template System
- **12 section types**: opening, couple, quote, countdown, events, maps, gallery, rsvp, messages, gifts, closing, music
- When an invitation has `userTemplateId` set, the public invitation renderer uses the template's section visibility and global settings
- Public invitation includes: loveStory, showWatermark (true if no active subscription)

## Payment Flow
- PENDING → WAITING_CONFIRMATION (user uploads proof) → PAID (admin approve) or REJECTED
- Supports coupon discounts (discountAmount, couponCode fields on payments)
- Each payment has a unique 3-digit code for reconciliation

## Important Notes
- All currency/pricing in IDR (Indonesian Rupiah)
- UI language: Bahasa Indonesia throughout
- Session secret stored in SESSION_SECRET env variable
- date-fns with `id` locale for Indonesian date formatting
- Public invitation supports both `/invite/:slug` (legacy) and `/invitation/:slug` (new)
- `@dnd-kit/modifiers` is NOT installed — do not import from that package
- TypeScript errors in `routes.ts` for `req.params` are pre-existing Express type issues and do not affect runtime
- AI Copy Assistant is template-based (no API calls) and honest about this ("Dibuat dengan Template")
- Dark mode toggle in dashboard header, persisted in localStorage, toggles `dark` class on document.documentElement
