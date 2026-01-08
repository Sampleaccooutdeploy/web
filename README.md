# Lead Management System (LMS)

A production-grade, enterprise visitor management and lead tracking system.

## 🚀 Features

- **Visitor Management**: Secure form for visitor entry, including secondary phone number support.
- **Admin Dashboard**: Real-time tracking of visitor leads and status updates.
- **Security**: 
  - Admin session persistence with HTTP-only cookies.
  - Multi-layer tamper-resistant branding protection.
  - Secured API endpoints (anti-relay protection).
- **Communication**: Automated email forwarding with detailed visitor context.

## 🛠️ Getting Started

First, install dependencies:

```bash
npm install
```

Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

## 🔐 Admin Access

To access the admin panel:
1. Navigate to `/auth/login`
2. Use your admin credentials.

## 📦 Deployment

### Prerequisites
- **Supabase**: Ensure `SUPABASE_URL` and `SUPABASE_ANON_KEY` are set.
- **SMTP**: Configure SMTP variables (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`) for emails.

### Production Build
```bash
npm run build
npm start
```

## 🛡️ Identity & Integrity

This system includes a **Distributed Watermark** layer (`src/lib/integrity.ts`).
- **Do not remove or tamper** with the footer branding.
- Tampering triggers system warnings and logs.
- See `BRANDING_REMOVAL.md` for legitimate removal/white-labeling instructions.
