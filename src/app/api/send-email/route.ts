import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

// Create a transporter using SMTP
// NOTE: For 'gmail', you might need App Password if 2FA is on.
// Recommended to use a tailored service like AWS SES, SendGrid, or Resend for production, but SMTP works for generic/Gmail.
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

import { checkAuth } from '@/lib/supabase/server';

export async function POST(request: Request) {
    // 1. Check Authentication
    const user = await checkAuth();
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { to, subject, html } = await request.json();

        if (!to || !subject || !html) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const info = await transporter.sendMail({
            from: process.env.SMTP_FROM_EMAIL || '"College Lead System" <no-reply@kanchi-org.edu>', // sender address
            to: to, // list of receivers
            subject: subject, // Subject line
            html: html, // html body
        });

        console.log("Message sent: %s", info.messageId);

        return NextResponse.json({ success: true, messageId: info.messageId });
    } catch (error: any) {
        console.error("Error sending email:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
