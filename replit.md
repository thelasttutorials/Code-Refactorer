# WedSaas — Platform Undangan Pernikahan Digital

## Overview
WedSaas is a focused SaaS platform for creating and managing digital wedding invitations. Built with TypeScript, React, Express, and PostgreSQL. The UI is in Bahasa Indonesia.

## Architecture

### Stack
- **Frontend**: React + Vite + TypeScript + TanStack Query + shadcn/ui + Wouter routing
- **Backend**: Express.js + Passport.js (session auth) + Drizzle ORM
- **Database**: PostgreSQL (Replit provisioned)
- **Styling**: Tailwind CSS + Playfair Display serif for wedding headings
- **Drag & Drop**: @dnd-kit for theme builder sections

### Key Directories
- `client/src/pages/` — All React pages
- `client/src/components/` — Shared components (layout/dashboard-layout.tsx for sidebar)
- `server/` — Express backend
- `shared/schema.ts` — Drizzle schema + Zod types shared between client/server

## Features

### Public Pages
1. **Landing page** (`/`) — Hero, features, how-it-works, live theme cards from API, pricing, testimonials, FAQ
2. **Themes Listing** (`/themes`) — Grid of all published themes with ratings, preview/review/use CTAs
3. **Theme Detail** (`/themes/:slug`) — Hero mockup, description, suitedFor tags, features, reviews, sticky CTA
4. **Theme Preview** (`/themes/:slug/preview`) — Full demo with mobile/desktop toggle, 11 sections, share button
5. **Public Invitation** (`/invite/:slug` OR `/invitation/:slug`) — Full page with cover animation, countdown, RSVP, messages, gifts, gallery. Sections controlled by user template if set.
6. **Guest QR Check-in** (`/checkin/:invitationId/:rsvpId`) — Public page that logs guest check-in via QR code

### User Dashboard (`/dashboard/*`)
1. **Dashboard** — Stats overview, invitation cards, **subscription status banner** (free/pending/active/expired states)
2. **Invitation Editor** — 7-tab editor: Basic, Events, Media (with music library picker), Gallery, Digital Gifts, RSVP & QR, Theme (with user template selector)
3. **RSVP & QR Tab** — Per-guest QR codes for day-of check-in, RSVP attendance summary
4. **My Templates** (`/dashboard/templates`) — List of user-created section templates, create/edit/delete
5. **Template Builder** (`/dashboard/templates/:id/edit`) — Section-based editor: toggle visibility, reorder 12 section types, set global colors/fonts
6. **Billing/Subscription** (`/dashboard/billing`) — Plan cards (Gratis/Premium/Bisnis), bank transfer checkout flow, payment history with status badges

### Admin Panel (`/admin/*`)
1. **Admin Dashboard** — Stats overview, quick actions
2. **User Management** — List all users, change roles
3. **Invitation Management** — All invitations
4. **Theme Library** — Grid view, publish/unpublish/delete
5. **Theme Builder** — Drag-and-drop canvas + blocks + inspector
6. **Payment Management** (`/admin/payments`) — Search/filter by status tabs, payment detail modal with admin notes, status control (approve/reject/pending/expired)
7. **Music Library** (`/admin/music`) — Add/edit/delete music tracks, toggle active status
8. **Site Settings** — SEO meta, landing content

## Database Schema
- `users` — Auth + role (user/admin)
- `invitations` — Wedding invitation data + slug + status + publishedAt + userTemplateId (nullable)
- `rsvp_responses` — Guest RSVP entries
- `guest_messages` — Guest messages
- `digital_gifts` — Bank/e-wallet entries
- `gallery_images` — Photo gallery
- `wedding_themes` — Theme templates with globalSettings
- `theme_blocks` — DnD blocks within themes
- `theme_reviews` — Theme ratings & reviews
- `invitation_views` — View tracking (ip, device, timestamp)
- `site_settings` — Key/value site settings
- `pricing_plans` — Free/Premium/Business plans with features list
- `bank_accounts` — BCA/Mandiri/BNI bank transfer targets
- `payments` — Invoice records with unique code, status (PENDING→WAITING_CONFIRMATION→PAID/REJECTED), adminNotes
- `subscriptions` — Active user subscriptions with plan + date range
- `music_tracks` — YouTube/MP3 music tracks for invitation background music
- `guest_checkins` — QR check-in records per guest
- `share_tracking` — Share event tracking (whatsapp/copy_link/etc.)
- `user_templates` — User-created section templates (id, userId, name, baseThemeId, globalSettings jsonb)
- `user_template_sections` — Sections per template (sectionType, title, isVisible, sortOrder, content jsonb, style jsonb)
- **Note**: weddingChecklists, budgetItems, vendorCategories, vendors tables exist in DB but are not exposed via API

## Seed Data (auto-created on first startup)
- Admin: `admin@wedsaas.com` / `admin123456`
- Demo user: `demo@wedsaas.com` / demo123456`
- 4 demo themes: Classic Elegant, Minimal Modern, Romantic Floral, Luxury Gold
- Sample invitation for demo user at `/invitation/reza-alya-2025`
- 3 pricing plans: Gratis (free), Premium (Rp149k), Bisnis (Rp349k)
- 3 bank accounts: BCA, Mandiri, BNI
- 10 music tracks (wedding songs)
- **4 demo themes** with distinct visual styles + 4 reviews each:
  - `classic-elegant` — dark bg #0a0806, gold #c9a96e, Playfair Display (Premium)
  - `minimal-modern` — white bg, navy #1a1a2e, Poppins (Free)
  - `romantic-floral` — rose bg #fff0f5, deep rose #d4517a, Playfair Display (Premium)
  - `luxury-gold` — ultra dark bg #060402, rich gold #d4af37, Playfair Display (Premium)

## API Routes

### Auth
- `POST /api/auth/register` — Register
- `POST /api/auth/login` — Login
- `POST /api/auth/logout` — Logout
- `GET /api/auth/me` — Current user

### Invitations
- `GET/POST /api/invitations` — User's invitations
- `GET/PUT/DELETE /api/invitations/:id` — Single invitation
- `GET/POST/DELETE /api/invitations/:id/gifts` — Digital gifts
- `GET/POST/DELETE /api/invitations/:id/gallery` — Gallery images
- `GET/POST /api/invitations/:id/rsvp` — RSVP responses (admin-side)
- `GET/POST /api/invitations/:id/messages` — Guest messages

### Public
- `GET /api/public/invite/:slug` — Public invitation data (legacy, no view tracking)
- `GET /api/public/invitation/:slug` — Public invitation data (tracks view + device + user template)
- `POST /api/public/invitation/:slug/rsvp` — Submit RSVP
- `POST /api/public/invitation/:slug/messages` — Post guest message
- `GET /api/public/themes` — Published themes with avgRating + reviewCount
- `GET /api/public/themes/:slug` — Theme detail with reviews
- `GET /api/public/music-tracks` — Active music tracks for library picker
- `GET /api/public/user-template/:id` — User template + sections (for public invitation renderer)

### User Templates
- `GET /api/user-templates` — User's own templates
- `POST /api/user-templates` — Create template
- `GET/PUT/DELETE /api/user-templates/:id` — Single template
- `GET /api/user-templates/:id/sections` — Template sections
- `PUT /api/user-templates/:id/sections` — Upsert all sections

### Admin
- `GET /api/admin/stats` — Platform statistics
- `GET /api/admin/users` — All users
- `GET/PUT /api/admin/users/:id` — User management
- `GET /api/admin/invitations` — All invitations
- `GET /api/admin/payments` — All payments
- `PUT /api/admin/payments/:id/update-status` — Update payment status + adminNotes
- `GET/POST /api/themes` — Theme library
- `GET/PUT/DELETE /api/themes/:id` — Theme management
- `GET/POST /api/themes/:id/blocks` — Theme blocks
- `PUT/DELETE /api/themes/:id/blocks/:blockId` — Block management
- `POST /api/themes/:id/blocks/reorder` — Reorder blocks
- `GET/POST /api/themes/:id/reviews` — Theme reviews
- `GET/PUT /api/settings` — Site settings

### Subscription & Payments
- `GET /api/subscription` — Current user's subscription
- `GET /api/payments` — Current user's payments
- `POST /api/payments` — Create payment
- `GET /api/plans` — Pricing plans
- `GET /api/bank-accounts` — Bank accounts for transfer

## User Template System
- **12 section types**: opening, couple, quote, countdown, events, maps, gallery, rsvp, messages, gifts, closing, music
- Each section has: sectionType, title, isVisible (toggle), sortOrder, content (jsonb), style (jsonb)
- Global settings: primaryColor, backgroundColor, textColor, fontHeading, fontBody, accentColor, borderRadius, sectionSpacing
- When an invitation has `userTemplateId` set, the public invitation renderer uses the template's section visibility and global settings
- Theme selection in invitation editor: picking a user template sets `userTemplateId` and clears `themeId`; picking an admin theme clears `userTemplateId` and sets `themeId`
- In invitation editor, user templates appear as "Template Saya" section in the Tema tab

## Payment Flow
- PENDING → WAITING_CONFIRMATION (user uploads proof) → PAID (admin approve) or REJECTED
- Admin can add notes via adminNotes field
- Each payment has a unique 3-digit code added to transfer amount for reconciliation

## Important Notes
- All currency/pricing in IDR (Indonesian Rupiah)
- UI language: Bahasa Indonesia throughout
- Dark romantic theme for public invitation pages
- Session secret stored in SESSION_SECRET env variable
- date-fns with `id` locale for Indonesian date formatting
- Public invitation supports both `/invite/:slug` (legacy) and `/invitation/:slug` (new)
- `@dnd-kit/modifiers` is NOT installed — do not import from that package
- TypeScript errors in `routes.ts` for `req.params` are pre-existing Express type issues and do not affect runtime
