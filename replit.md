# WedSaas — Platform Undangan Pernikahan Digital

## Overview
WedSaas is a comprehensive SaaS platform for creating and managing digital wedding invitations. Built with TypeScript, React, Express, and PostgreSQL. The UI is in Bahasa Indonesia.

## Architecture

### Stack
- **Frontend**: React + Vite + TypeScript + TanStack Query + shadcn/ui + Wouter routing + Recharts + qrcode.react
- **Backend**: Express.js + Passport.js (session auth) + Drizzle ORM
- **Database**: PostgreSQL (Replit provisioned)
- **Styling**: Tailwind CSS + Playfair Display serif for wedding headings
- **Drag & Drop**: @dnd-kit for theme builder

### Key Directories
- `client/src/pages/` — All React pages
- `client/src/components/` — Shared components
- `server/` — Express backend
- `shared/schema.ts` — Drizzle schema + Zod types shared between client/server

## Features

### Public Pages
1. **Landing page** (`/`) — Hero, features, how-it-works, live theme cards from API, pricing, testimonials, FAQ; nav includes Tema + Vendor links
2. **Themes Listing** (`/themes`) — Grid of all published themes with ratings, preview/review/use CTAs
3. **Theme Detail** (`/themes/:slug`) — Hero mockup, description, suitedFor tags, features, reviews, sticky CTA
4. **Theme Preview** (`/themes/:slug/preview`) — Full demo with mobile/desktop toggle, 11 sections, share button
5. **Vendor Marketplace** (`/vendors`) — Filter by category (photographer/makeup/venue/etc.), search, vendor cards
6. **Vendor Detail** (`/vendors/:slug`) — Cover image, bio, portfolio gallery, price range, WhatsApp/Instagram contact
7. **Public Invitation** (`/invite/:slug` OR `/invitation/:slug`) — Full page with cover animation, countdown, RSVP, messages, gifts, gallery, share tracking
8. **Guest QR Check-in** (`/checkin/:invitationId/:rsvpId`) — Public page that logs guest check-in via QR code

### User Dashboard (`/dashboard/*`)
1. **Dashboard** — Stats overview, invitation cards with share dialog
2. **Invitation Editor** — 7-tab editor: Basic, Events, Media, Gallery, Digital Gifts, RSVP & QR codes, Theme
3. **RSVP & QR Tab** — Per-guest QR codes for day-of check-in, RSVP attendance summary
4. **Wedding Planner** (`/dashboard/planner`) — Checklist (20 default items, categorized, progress bar) + Budget tracker (planned vs actual, bar chart, per-category)
5. **Analytics** (`/dashboard/analytics`) — Invitation views chart, RSVP pie chart, share stats bar chart
6. **Billing/Subscription** (`/dashboard/billing`) — Plan cards (Gratis/Premium/Bisnis), bank transfer checkout flow, payment history with status badges

### Admin Panel (`/admin/*`)
1. **Admin Dashboard** — Stats overview, quick actions
2. **User Management** — List all users, change roles
3. **Invitation Management** — All invitations
4. **Theme Library** — Grid view, publish/unpublish/delete
5. **Theme Builder** — Drag-and-drop canvas + blocks + inspector
6. **Payment Management** (`/admin/payments`) — All payments table, approve/reject with reason, stats cards
7. **Music Library** (`/admin/music`) — Add/edit/delete music tracks, toggle active status
8. **Site Settings** — SEO meta, landing content

## Database Schema
- `users` — Auth + role (user/admin)
- `invitations` — Wedding invitation data + slug + status + publishedAt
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
- `payments` — Invoice records with unique code, status (PENDING→WAITING_CONFIRMATION→PAID/REJECTED)
- `subscriptions` — Active user subscriptions with plan + date range
- `wedding_checklists` — Per-user checklist items with categories + due dates
- `budget_items` — Per-user budget items with planned vs actual amounts
- `vendor_categories` — Photographer/Videographer/Makeup/Dekorasi/Catering/Band/Venue
- `vendors` — Vendor profiles with portfolio, pricing, contact, verified badge
- `music_tracks` — YouTube/MP3 music tracks for invitation background music
- `guest_checkins` — QR check-in records per guest
- `share_tracking` — Share event tracking (whatsapp/copy_link/etc.)

## Seed Data (auto-created on first startup)
- Admin: `admin@wedsaas.com` / `admin123456`
- Demo user: `demo@wedsaas.com` / `demo123456`
- 4 demo themes: Classic Elegant, Minimal Modern, Romantic Floral, Luxury Gold
- Sample invitation for demo user at `/invitation/reza-alya-2025`
- 3 pricing plans: Gratis (free), Premium (Rp149k), Bisnis (Rp349k)
- 3 bank accounts: BCA, Mandiri, BNI
- 7 vendor categories + 6 sample vendors
- 10 music tracks (wedding songs)
- **4 demo themes** with distinct visual styles + 4 reviews each:
  - `classic-elegant` — dark bg #0a0806, gold #c9a96e, Playfair Display (Premium)
  - `minimal-modern` — white bg, navy #1a1a2e, Poppins (Free)
  - `romantic-floral` — rose bg #fff0f5, deep rose #d4517a, Playfair Display (Premium)
  - `luxury-gold` — ultra dark bg #060402, rich gold #d4af37, Playfair Display (Premium)

## API Routes
- `POST /api/auth/register` — Register
- `POST /api/auth/login` — Login
- `POST /api/auth/logout` — Logout
- `GET /api/auth/me` — Current user
- `GET/POST /api/invitations` — User's invitations
- `GET/PUT/DELETE /api/invitations/:id` — Single invitation
- `GET /api/public/invite/:slug` — Public invitation data (legacy)
- `GET /api/public/invitation/:slug` — Public invitation data (tracks view + device)
- `POST /api/public/invitation/:slug/rsvp` — Submit RSVP
- `POST /api/public/invitation/:slug/messages` — Post guest message
- `GET /api/public/themes` — Published themes with avgRating + reviewCount
- `GET /api/public/themes/:slug` — Theme detail with reviews
- `GET/POST/DELETE /api/invitations/:id/gifts` — Digital gifts
- `GET/POST/DELETE /api/invitations/:id/gallery` — Gallery images
- `GET /api/themes` — All themes (admin: all, user: published)
- `POST /api/themes` — Create theme (admin)
- `GET/PUT/DELETE /api/themes/:id` — Theme management (admin)
- `GET/POST /api/themes/:id/blocks` — Theme blocks
- `PUT/DELETE /api/themes/:id/blocks/:blockId` — Block management
- `POST /api/themes/:id/blocks/reorder` — Reorder blocks
- `GET/POST /api/themes/:id/reviews` — Theme reviews
- `GET/PUT /api/settings` — Site settings (PUT requires admin)
- `GET/PUT /api/admin/users/:id` — Admin user management
- `GET /api/admin/stats` — Platform statistics
- `GET /api/admin/invitations` — All invitations (admin)

## Important Notes
- All currency/pricing in IDR (Indonesian Rupiah)
- UI language: Bahasa Indonesia throughout
- Dark romantic theme for public invitation pages
- Theme builder uses @dnd-kit for drag-and-drop block reordering
- Session secret stored in SESSION_SECRET env variable
- date-fns with `id` locale for Indonesian date formatting
- Public invitation supports both `/invite/:slug` (legacy) and `/invitation/:slug` (new)
- Theme preview uses Unsplash placeholder images for demo data
