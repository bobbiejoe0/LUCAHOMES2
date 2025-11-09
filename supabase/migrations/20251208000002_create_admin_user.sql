/*
  # Create Admin User

  1. Insert admin user into profiles table
    - Email: admin@lucahomes.com
    - Role: admin
    
  Note: This assumes the admin user already exists in auth.users
  If not, you'll need to create it through Supabase Auth first
*/

-- Insert admin user profile (this will work if the auth user exists)
INSERT INTO profiles (id, email, role)
SELECT 
  id,
  'admin@lucahomes.com',
  'admin'
FROM auth.users 
WHERE email = 'admin@lucahomes.com'
ON CONFLICT (email) DO UPDATE SET
  role = 'admin',
  updated_at = now();

-- If no auth user exists, we'll create a placeholder that can be updated later
-- This is a fallback - ideally the auth user should be created first
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'admin@lucahomes.com') THEN
    -- Create a temporary UUID for the admin user
    -- This should be replaced when the actual auth user is created
    INSERT INTO profiles (id, email, role)
    VALUES (
      gen_random_uuid(),
      'admin@lucahomes.com',
      'admin'
    )
    ON CONFLICT (email) DO NOTHING;
    
    RAISE NOTICE 'Admin profile created with temporary ID. Please create auth user and update profile.';
  END IF;
END $$;