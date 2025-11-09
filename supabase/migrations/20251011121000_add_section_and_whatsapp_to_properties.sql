-- Migration: Add section and whatsapp_number to properties
-- Description: Introduces categorization via `section` and contact `whatsapp_number`
-- Note: `section` is constrained to allowed values; `whatsapp_number` is optional

BEGIN;

-- Add `section` with allowed values and default
ALTER TABLE IF EXISTS public.properties
  ADD COLUMN IF NOT EXISTS section text NOT NULL DEFAULT 'property';

-- Ensure constraint exists (create uniquely named constraint)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'properties_section_check'
  ) THEN
    ALTER TABLE public.properties
      ADD CONSTRAINT properties_section_check
      CHECK (section IN ('property', 'car'));
  END IF;
END $$;

-- Add `whatsapp_number` (optional)
ALTER TABLE IF EXISTS public.properties
  ADD COLUMN IF NOT EXISTS whatsapp_number text;

-- Comments for clarity
COMMENT ON COLUMN public.properties.section IS 'Categorization of listing: "property" or "car"';
COMMENT ON COLUMN public.properties.whatsapp_number IS 'WhatsApp contact number for the host or listing';

COMMIT;