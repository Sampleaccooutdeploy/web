# ☁️ How to Deploy to Vercel

**IMPORTANT**: This application is **DYNAMIC** and fully optimized for Vercel (the creators of Next.js).

> ⛔ **DO NOT** include your `.env` or `.env.local` file in your git repository or upload it manually. This is insecure.

---

## ✅ Step 1: Push to GitHub
1. Create a repository on GitHub.
2. Push this project to the repository.

```bash
git add .
git commit -m "Ready for Vercel deployment"
git push origin main
```

## 🚀 Step 2: Connect to Vercel
1. Log in to [Vercel](https://vercel.com/signup).
2. Click **"Add New..."** -> **"Project"**.
3. Select **"Import"** next to your GitHub repository.

## ⚙️ Step 3: Configure Project
Vercel will auto-detect Next.js settings.

- **Root Directory**: Ensure this points to the `web` folder if that's where `package.json` is located. Click "Edit" if needed.
- **Build Command**: `next build` (Default)
- **Output Directory**: `.next` (Default)

## 🔑 Step 4: Environment Variables (CRITICAL)
In the **"Environment Variables"** section of the deployment screen, you **MUST** add the following keys. 
Copy the values from your local `.env.local` file.

| Variable Key | Notes |
|--------------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Check Supabase Settings |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Check Supabase Settings |
| `SMTP_HOST` | e.g. `smtp.gmail.com` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | Your email address |
| `SMTP_PASS` | Your App Password |
| `SMTP_FROM_EMAIL` | Same as user or verified sender |

> **Why?** Vercel securely injects these into your app server-side. Uploading a `.env` file exposes your secrets to anyone with access to the repo.

## 🏁 Step 5: Deploy
Click **"Deploy"**. 
Vercel will build the application, run optimizations, and give you a live URL within seconds.
