-- ============================================================
-- PEP-UP Research — Supabase Setup (CORRECTED VERSION)
-- Run this entire script in your Supabase SQL Editor.
-- If you ran the previous version, run this to replace it.
-- ============================================================

-- Drop old policies if they exist from the previous version
DROP POLICY IF EXISTS "admin_write" ON pepup_storage;
DROP POLICY IF EXISTS "public_read" ON pepup_storage;
DROP POLICY IF EXISTS "anon_write" ON pepup_storage;

-- 1. Create the storage table (safe to re-run)
CREATE TABLE IF NOT EXISTS pepup_storage (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Enable Row Level Security
ALTER TABLE pepup_storage ENABLE ROW LEVEL SECURITY;

-- 3. Allow anyone to READ
CREATE POLICY "public_read"
  ON pepup_storage
  FOR SELECT
  USING (true);

-- 4. Allow anyone to WRITE using the anon key
CREATE POLICY "anon_write"
  ON pepup_storage
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- 5. Enable real-time
ALTER PUBLICATION supabase_realtime ADD TABLE pepup_storage;

-- ============================================================
-- Done. No tokens needed anywhere.
-- In your HTML files you only need:
--   SUPABASE_URL      = your Project URL (from Settings > API)
--   SUPABASE_ANON_KEY = your anon/public key (from Settings > API)
--   ADMIN_PASSWORD    = any password you choose for the login screen
-- The ADMIN_TOKEN lines in the HTML files can be deleted or ignored.
-- ============================================================
