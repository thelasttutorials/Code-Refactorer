# WedSaas — Platform Undangan Pernikahan Digital

## Overview
WedSaas is a comprehensive SaaS platform for creating and managing digital wedding invitations. Built with TypeScript, React, Express, and PostgreSQL. The UI is in Bahasa Indonesia.

## Architecture

### Stack
- **Frontend**: React + Vite + TypeScript + TanStack Query + shadcn/ui + Wouter routing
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

### User-Facing
1. **Landing page** — Hero, features, pricing, FAQ sections
2. **Auth** — Login/register with session-based passport-local auth
3. **Dashboard** — Stats, invitation cards, create/edit/delete
4. **Invitation Editor** — 6-tab editor: Basic, Events, Media, Gallery, Digital Gifts, Theme
5. **Public Invitation page** (`/invite/:slug`) — Full page with cover/opening animation, countdown, couple info, RSVP form, guest messages, digital gifts, gallery

### Admin Panel (`/admin/*`)
1. **Admin Dashboard** — Stats overview, quick actions, recent invitations
2. **User Management** — List all users, change roles
3. **Invitation Management** — List all invitations with view links
4. **Theme Library** — Grid view of all themes, publish/unpublish/delete
5. **Theme Builder** — Drag-and-drop canvas + block library + inspector + global settings
6. **Site Settings** — SEO meta, webmaster tools, landing page content

## Database Schema
- `users` — Auth + role (user/admin)
- `invitations` — Wedding invitation data + slug + status + settings
- `rsvp_responses` — Guest RSVP entries
- `guest_messages` — Guest messages/ucapan
- `digital_gifts` — Bank account / e-wallet entries
- `gallery_images` — Uploaded photo gallery
- `wedding_themes` — Theme templates with globalSettings
- `theme_blocks` — DnD-ordered blocks within a theme
- `site_settings` — Key/value store for site-wide settings

## Seed Data (auto-created on first startup)
- Admin: `admin@wedsaas.com` / `admin123456`
- Demo user: `demo@wedsaas.com` / `demo123456`
- Sample theme "Eternal Rose" with full block set
- Sample invitation for demo user at `/invite/reza-alya-2025`
- Sample RSVP responses, guest messages, digital gifts

## API Routes
- `POST /api/auth/register` — Register
- `POST /api/auth/login` — Login
- `POST /api/auth/logout` — Logout
- `GET /api/auth/me` — Current user
- `GET/POST /api/invitations` — User's invitations
- `GET/PUT/DELETE /api/invitations/:id` — Single invitation
- `GET /api/public/invite/:slug` — Public invitation data (increments view count)
- `POST /api/public/invite/:slug/rsvp` — Submit RSVP
- `POST /api/public/invite/:slug/messages` — Post guest message
- `GET/POST/DELETE /api/invitations/:id/gifts` — Digital gifts
- `GET/POST/DELETE /api/invitations/:id/gallery` — Gallery images
- `GET /api/themes` — All themes (admin: all, user: published)
- `POST /api/themes` — Create theme (admin)
- `GET/PUT/DELETE /api/themes/:id` — Theme management (admin)
- `GET/POST /api/themes/:id/blocks` — Theme blocks
- `PUT/DELETE /api/themes/:id/blocks/:blockId` — Block management
- `POST /api/themes/:id/blocks/reorder` — Reorder blocks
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
