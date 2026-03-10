# WedSaas — Platform Undangan Pernikahan Digital

## Overview
WedSaas is a comprehensive SaaS platform for creating and managing digital wedding invitations. Built with TypeScript, React, Express, and PostgreSQL. The UI is in Bahasa Indonesia.

## Architecture

### Stack
- **Frontend**: React + Vite + TypeScript + TanStack Query + shadcn/ui + Wouter routing + Framer Motion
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

### Public Theme Discovery
1. **Themes Listing** (`/themes`) — Grid of all published themes with ratings, preview/review/use CTAs
2. **Theme Detail** (`/themes/:slug`) — Hero mockup, description, suitedFor tags, features, reviews, sticky CTA, recommended themes
3. **Theme Preview Live Demo** (`/themes/:slug/preview`) — Full wedding invitation rendered with demo data (Ahmad & Sari, 12 Desember 2027), 4 distinct visual styles, mobile/desktop device toggle, share button

### User-Facing
1. **Landing page** — Hero, features, how-it-works, live theme cards from API, pricing, testimonials, FAQ
2. **Auth** — Login/register with session-based passport-local auth
3. **Dashboard** — Stats, invitation cards with share dialog (WhatsApp/Instagram/copy link), create/edit/delete
4. **Invitation Editor** — 6-tab editor: Basic, Events, Media, Gallery, Digital Gifts, Theme
5. **Public Invitation** (`/invite/:slug` OR `/invitation/:slug`) — Full page with cover/opening animation, countdown, couple info, RSVP form, guest messages, digital gifts, gallery, floating share button

### Admin Panel (`/admin/*`)
1. **Admin Dashboard** — Stats overview, quick actions, recent invitations
2. **User Management** — List all users, change roles
3. **Invitation Management** — List all invitations with view links
4. **Theme Library** — Grid view of all themes, publish/unpublish/delete
5. **Theme Builder** — Drag-and-drop canvas + block library + inspector + global settings
6. **Site Settings** — SEO meta, webmaster tools, landing page content

## Database Schema
- `users` — Auth + role (user/admin)
- `invitations` — Wedding invitation data + slug + status + settings + publishedAt
- `rsvp_responses` — Guest RSVP entries
- `guest_messages` — Guest messages/ucapan
- `digital_gifts` — Bank account / e-wallet entries
- `gallery_images` — Uploaded photo gallery
- `wedding_themes` — Theme templates with globalSettings (badge, subtitle, suitedFor, features, coverImage)
- `theme_blocks` — DnD-ordered blocks within a theme
- `theme_reviews` — User reviews per theme (rating, comment, weddingDateLabel)
- `invitation_views` — Per-view tracking (ip, device type, timestamp)
- `site_settings` — Key/value store for site-wide settings

## Seed Data (auto-created on first startup)
- Admin: `admin@wedsaas.com` / `admin123456`
- Demo user: `demo@wedsaas.com` / `demo123456`
- Sample theme "Eternal Rose" with full block set
- Sample invitation for demo user at `/invitation/reza-alya-2025`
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
