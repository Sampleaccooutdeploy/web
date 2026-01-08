# 🔐 Supabase Admin Setup Instructions

To resolve the "Invalid Credentials" error, you must create an admin user in your Supabase project and link it to the `admins` table.

## Step 1: Create User in Supabase Auth
1. Go to your **Supabase Dashboard** > **Authentication** > **Users**.
2. Click **Add User**.
3. Enter the email: `admin@kanchi-org.edu` (or your preferred admin email).
4. Enter a strong password.
5. Click **Create User**.
   - *Note: You can check "Auto Confirm User" to skip email verification.*

## Step 2: Grant Admin Access (SQL)
To pass the system's security checks (Row Level Security), your user must be in the `admins` table.

1. Go to **Supabase Dashboard** > **SQL Editor**.
2. Click **New Query**.
3. Paste and run the following script (replace the email with the one you just created):

```sql
-- Replace 'admin@kanchi-org.edu' with the EXACT email you created in Step 1
insert into public.admins (id, email, full_name)
select id, email, 'System Admin'
from auth.users
where email = 'admin@kanchi-org.edu'
on conflict (id) do nothing;
```

## Step 3: Login
1. Return to the app: `http://localhost:3000/auth/login`
2. Login with the credentials you just created.
3. You should now be redirected to the Admin Dashboard successfully!
