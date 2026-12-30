import { getTransporter, isMailerConfigured } from "../config/mailer.js";
import { env } from "../config/env.js";

const escapeHtml = (value) =>
  String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const sendContactNotification = async (contactMessage) => {
  if (!isMailerConfigured() || !env.smtp.receiverEmail) {
    console.log(
      `[Mailer] SMTP not configured. Stored message from ${contactMessage.email} (${contactMessage.subject}) in MongoDB.`
    );
    return false;
  }

  const transporter = getTransporter();
  const safeName = escapeHtml(contactMessage.name);
  const safeEmail = escapeHtml(contactMessage.email);
  const safeSubject = escapeHtml(contactMessage.subject);
  const safeMessage = escapeHtml(contactMessage.message).replace(/\n/g, "<br/>");

  try {
    await transporter.sendMail({
      from: `"Portfolio Contact" <${env.smtp.user}>`,
      to: env.smtp.receiverEmail,
      replyTo: contactMessage.email,
      subject: `[Portfolio] ${contactMessage.subject}`,
      text: `New contact message from ${contactMessage.name} (${contactMessage.email})\n\nSubject: ${contactMessage.subject}\n\n${contactMessage.message}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f1018; color: #f1f5f9; padding: 24px; border-radius: 12px; border: 1px solid #27273a;">
          <h2 style="margin-top: 0; color: #a78bfa;">New Portfolio Contact Message</h2>
          <p><strong>Name:</strong> ${safeName}</p>
          <p><strong>Email:</strong> ${safeEmail}</p>
          <p><strong>Subject:</strong> ${safeSubject}</p>
          <hr style="border: none; border-top: 1px solid #27273a; margin: 16px 0;" />
          <p style="line-height: 1.6; color: #cbd5e1;">${safeMessage}</p>
        </div>
      `,
    });
    return true;
  } catch (err) {
    console.error("[Mailer] Failed to send contact email:", err.message);
    return false;
  }
};
