# PEP-UP Research — GitHub + Supabase Setup Guide

## What you're setting up
- **`index.html`** — researcher-facing page. Shows your catalog live. Auto-updates the moment you save a change on the admin side. Has the 21+ disclaimer gate. Anyone with the URL can view this.
- **`admin/index.html`** — admin page (password-protected). You and Heather use this to manage products, prices, batches, vendors, and admin notes. Changes save to Supabase and appear on the researcher page within seconds.

---

## Step 1 — Supabase setup (5 minutes)

1. Go to **[supabase.com](https://supabase.com)** and create a free account.
2. Click **New project**. Give it a name (e.g. "pepup-research"), set a database password, pick any region.
3. Once the project is ready, click **SQL Editor** in the left sidebar.
4. Paste the contents of **`supabase-setup.sql`** into the editor.
5. **Before running it**, replace `CHANGE_THIS_ADMIN_TOKEN` with your own long random string (e.g. a UUID like `f47ac10b-58cc-4372-a567-0e02b2c3d479`). Keep this secret.
6. Click **Run**.

---

## Step 2 — Get your Supabase keys

1. In your Supabase project, go to **Settings → API**.
2. Copy two values:
   - **Project URL** — looks like `https://xxxxxxxxxxxx.supabase.co`
   - **anon (public) key** — a long JWT string (safe to put in public HTML)

---

## Step 3 — Fill in both HTML files

Open `admin/index.html` in a text editor. Find this section near the top:

```javascript
const SUPABASE_URL      = 'YOUR_PROJECT_URL_HERE';
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY_HERE';
const ADMIN_TOKEN       = 'CHANGE_THIS_ADMIN_TOKEN';
const ADMIN_PASSWORD    = 'CHANGE_THIS_PASSWORD';
```

Replace all four values:
- **SUPABASE_URL** — your Project URL from Step 2
- **SUPABASE_ANON_KEY** — your anon key from Step 2
- **ADMIN_TOKEN** — the same token you put in the SQL (keep it secret)
- **ADMIN_PASSWORD** — a password you'll use to log into the admin page (your choice)

Then open `index.html` (the researcher file). Find:

```javascript
const SUPABASE_URL      = 'YOUR_PROJECT_URL_HERE';
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY_HERE';
```

Replace these two with the same values.

---

## Step 4 — GitHub Pages setup (5 minutes)

1. Go to **[github.com](https://github.com)** and create a free account if you don't have one.
2. Click **New repository**. Name it something like `pepup-research`. Set it to **Public**.
3. Upload your files — the structure should be:
   ```
   index.html          ← researcher page (at the root)
   admin/
     index.html        ← admin page
   supabase-setup.sql  ← (optional, just for reference)
   README.md           ← (optional)
   ```
4. Go to **Settings → Pages** in your repo.
5. Under **Source**, select **Deploy from a branch** → **main** → **/ (root)**.
6. Click **Save**. GitHub will give you a URL like `https://yourusername.github.io/pepup-research/`.

---

## Step 5 — First run

1. Open your **admin URL**: `https://yourusername.github.io/pepup-research/admin/`
2. Enter your admin password.
3. The page will show "No data yet" or load existing data. Make any change (edit a price, save admin notes) and click **Save admin copy** or let any save action fire.
4. Open your **researcher URL**: `https://yourusername.github.io/pepup-research/`
5. Complete the 21+ disclaimer gate.
6. You should see your catalog. Open the admin page in a second tab, make a change — the researcher page updates automatically within a few seconds.

---

## How the sync works

```
You (admin page) → saves product/price change
        ↓
    Supabase database stores new catalog JSON
        ↓
    Supabase real-time pushes update to all connected researcher pages
        ↓
Researcher pages update automatically (no reload needed)
```

---

## URLs to share

- **Researcher link** (share publicly): `https://yourusername.github.io/pepup-research/`
- **Admin link** (keep private, share only with Heather): `https://yourusername.github.io/pepup-research/admin/`

---

## Supabase free tier limits

The free tier gives you:
- 500 MB database storage (you'll use a tiny fraction of this)
- 50,000 monthly active users
- 2 million real-time messages per month

More than enough for your use case.

---

## Troubleshooting

**"Could not connect to Supabase"** — double-check that your URL and anon key are pasted correctly in both HTML files, and that the SQL script ran without errors.

**Admin password not working** — check that `ADMIN_PASSWORD` in `admin/index.html` matches what you're typing.

**Researcher page not updating** — make sure real-time is enabled in Supabase: Project Settings → Realtime → confirm `pepup_storage` table is enabled.

**Changes not saving** — check the Supabase SQL editor and confirm the `pepup_storage` table exists and has the RLS policies.
