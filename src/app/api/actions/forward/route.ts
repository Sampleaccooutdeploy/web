import { createClient, checkAuth } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

export async function POST(request: Request) {
  try {
    const { entryId, recipients, manualEmails, note } = await request.json()

    // 1. Fetch visitor entry details
    const supabase = await createClient()

    // Check authentication
    const user = await checkAuth()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: entry, error: entryError } = await supabase
      .from('visitor_entries')
      .select('*')
      .eq('id', entryId)
      .single()

    if (entryError || !entry) {
      return NextResponse.json({ error: "Visitor entry not found" }, { status: 404 })
    }

    // 2. Validate SMTP Config
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })

    // 3. Prepare Recipients
    // recipients is array of { name, email }, manualEmails is array of strings
    const allRecipients = [
      ...(recipients || []).map((r: any) => ({ name: r.name, email: r.email })),
      ...(manualEmails || []).map((email: string) => ({ name: 'External Recipient', email }))
    ]

    if (allRecipients.length === 0) {
      return NextResponse.json({ error: "No recipients provided" }, { status: 400 })
    }

    const recipientEmails = allRecipients.map(r => r.email).join(', ')

    // Helper to escape HTML characters
    const escapeHtml = (unsafe: string | null | undefined) => {
      if (!unsafe) return '';
      return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    }

    const safeNote = escapeHtml(note);
    const safeVisitorName = escapeHtml(entry.visitor_name);
    const safeOrganization = escapeHtml(entry.organization || 'N/A');
    const safeEmail = escapeHtml(entry.visitor_email);
    const safePhone = escapeHtml(entry.visitor_phone);
    const safeSecondaryPhone = entry.secondary_phone ? escapeHtml(entry.secondary_phone) : null;
    const safePurpose = escapeHtml(entry.purpose);
    const safeMotivation = escapeHtml(entry.detailed_motivation || 'None provided.');
    const safePreviousVisit = entry.details?.previous_visit ? 'Yes' : 'No';

    // 4. Compose Email
    // Common mail options
    const mailOptions = {
      from: process.env.SMTP_FROM || '"Visitor System" <no-reply@schoolquiz.com>',
      // Send to all recipients at once or individually? 
      // Usually internal forwarding is fine to see others, but let's send individually or BCC if preferred.
      // Requirement says "Forward to...". Let's simply put all in TO or CC. 
      // For simplicity and transparency, putting all in TO.
      to: recipientEmails,
      subject: `Visitor Lead Forwarded: ${safeVisitorName}`,
      html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Visitor Lead Forwarded</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f6f8; font-family: Arial, Helvetica, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6f8; padding:30px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff; border:1px solid #e0e0e0; border-radius:6px;">
          <tr>
            <td style="padding:20px 24px; border-bottom:1px solid #eaeaea; background-color: #FF9933;">
              <h2 style="margin:0; font-size:18px; color:#ffffff;">
                Visitor Lead Forwarded
              </h2>
            </td>
          </tr>
          <tr>
            <td style="padding:24px; color:#333333; font-size:14px; line-height:1.6;">
              <p style="margin-top:0;"><strong>Attention Required,</strong></p>
              <p>The following visitor entry has been forwarded to you${safeNote ? ' with a note:' : '.'}</p>
              
              ${safeNote ? `<div style="background-color:#FFF1E0; color:#E67E22; padding:12px; border:1px solid #FF9933; border-radius:4px; margin-bottom:16px;"><strong>Note:</strong> ${safeNote}</div>` : ''}
              
              <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse; margin-top:16px;">
                <tr>
                  <td style="padding:10px; border:1px solid #dddddd; background:#f9f9f9; width:30%;"><strong>Visitor Name</strong></td>
                  <td style="padding:10px; border:1px solid #dddddd;">${safeVisitorName}</td>
                </tr>
                <tr>
                  <td style="padding:10px; border:1px solid #dddddd; background:#f9f9f9;"><strong>Organization</strong></td>
                  <td style="padding:10px; border:1px solid #dddddd;">${safeOrganization}</td>
                </tr>
                <tr>
                  <td style="padding:10px; border:1px solid #dddddd; background:#f9f9f9;"><strong>Email</strong></td>
                  <td style="padding:10px; border:1px solid #dddddd;">${safeEmail}</td>
                </tr>
                <tr>
                  <td style="padding:10px; border:1px solid #dddddd; background:#f9f9f9;"><strong>Phone</strong></td>
                  <td style="padding:10px; border:1px solid #dddddd;">
                    ${safePhone}
                    ${safeSecondaryPhone ? `<br/><span style="font-size:12px; color:#555;">Alt: ${safeSecondaryPhone}</span>` : ''}
                  </td>
                </tr>
                <tr>
                  <td style="padding:10px; border:1px solid #dddddd; background:#f9f9f9;"><strong>Purpose</strong></td>
                  <td style="padding:10px; border:1px solid #dddddd;">${safePurpose}</td>
                </tr>
                 <tr>
                  <td style="padding:10px; border:1px solid #dddddd; background:#f9f9f9;"><strong>Previous Visit</strong></td>
                  <td style="padding:10px; border:1px solid #dddddd;">${safePreviousVisit}</td>
                </tr>
              </table>

              <div style="margin-top:20px; background-color: #FFF1E0; padding: 15px; border-left: 4px solid #FF9933;">
                 <strong>Detailed Motivation:</strong><br/>
                 ${safeMotivation}
              </div>

              <p style="margin-top:24px; font-size:12px; color:#888;">
                This email was sent via the Visitor Management System.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
            `
    }

    // 5. Send Email
    try {
      await transporter.sendMail(mailOptions)
    } catch (emailErr) {
      console.error("SMTP Error:", emailErr)
      return NextResponse.json({ error: "Failed to send email via SMTP" }, { status: 500 })
    }

    // 6. Update Visitor Status
    const { error: updateError } = await supabase
      .from('visitor_entries')
      .update({ status: 'forwarded' })
      .eq('id', entryId)

    if (updateError) {
      console.error("Status Update Error:", updateError)
      // Non-critical, but good to log
    }

    // 7. Insert Audit Log
    // Columns: timestamp, action, context, recipient, status
    const { error: auditError } = await supabase
      .from('audit_logs')
      .insert({
        action: 'Forwarded Visitor Entry',
        context: `Visitor: ${entry.visitor_name}`,
        recipient: recipientEmails,
        status: 'Sent',
        // Keeping existing columns for backward compat if needed, or null
        visitor_entry_id: entryId,
        action_type: 'FORWARD',
        details: { recipients: allRecipients, note }
      })

    if (auditError) {
      console.error("Audit Log Error:", auditError)
    }

    return NextResponse.json({ success: true })

  } catch (error: any) {
    console.error("Server Error:", error)
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 })
  }
}
