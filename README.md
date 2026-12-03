# UITS Poets Society — Bulletin Board & Multi-Author CMS

A self-contained literary bulletin website stored in the temporary root folder `uits-poets-society/`, built using the attached **UITS Poets Society** artwork (`assets/hero-banner.webp` & `assets/emblem-square.webp`) and modeled on the authentication, login-gated CMS, and multi-author stacked entry workflow of **UITS Event Raiders**.

## Features
- **Hero Section**: Features the UITS Poets Society emblem crest and banner artwork, quick actions, and live board metrics.
- **Bulletin Board (Vertical Cadences, Horizontal Chronology)**:
  - **Weekly**, **Monthly**, and **Semester-wise** sections arranged vertically.
  - Each section scrolls horizontally from **latest to oldest, left to right**, with arrow scroll controls.
- **Login-Gated Multi-Author Stacked CMS**:
  - Accessing the **Bulletin CMS** requires signing in (Supabase Email/Password, Google OAuth, or the Demo Member tab for instant offline/local multi-author testing).
  - Authors can publish a new Bulletin Issue or **stack their entry onto an existing bulletin** (matching the Event Writeups CMS mechanism), with local draft auto-save and personal entry management.
  - Clicking any bulletin card opens the **Bulletin Reader**, featuring an author filter chip strip and vertically stacked expandable author entries.
- **Single-PDF Export**:
  - Clicking **Export PDF** compiles all Weekly, Monthly, and Semester-wise bulletins and every stacked author entry into a single formatted `.pdf` download (`UITS-Poets-Society-Bulletins-YYYY-MM-DD.pdf`) using `jsPDF` with a zero-dependency pure-JS PDF 1.4 binary fallback.

## Running Locally
Open `uits-poets-society/index.html` via a local HTTP server (e.g., `python -m http.server 8080` or VS Code Live Server).

## Optional Supabase Database Setup
Run [`schema.sql`](schema.sql) in your Supabase SQL Editor to enable live multi-user persistence in `public.poets_bulletin_entries`. Without that table, the site automatically runs in **Local Preview Storage** (`localStorage`) seeded with sample bulletins.
