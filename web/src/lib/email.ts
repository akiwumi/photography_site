import { Resend } from "resend";
import type { Order } from "@/types/database";

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

export async function sendOrderConfirmationEmail(order: Order) {
  const resend = getResend();
  const from = process.env.EMAIL_FROM_ORDERS || "orders@example.com";
  if (!resend) {
    console.warn("Resend not configured; skip order email");
    return;
  }
  const itemsHtml = order.items
    .map(
      (i) =>
        `<li>${i.photoTitle || "Print"} — ${i.size} — ${i.editionNumber != null ? `Edition #${i.editionNumber}` : ""} — $${(i.price / 100).toFixed(0)}</li>`
    )
    .join("");
  await resend.emails.send({
    from,
    to: order.customer_email,
    subject: `Your print — order ${order.order_number}`,
    html: `
      <p>Thank you — your print is on its way to becoming part of your collection.</p>
      <p><strong>Order ${order.order_number}</strong></p>
      <ul>${itemsHtml}</ul>
      <p><strong>Total:</strong> $${(order.total / 100).toFixed(2)}</p>
      <p>Questions? Reply to this email.</p>
    `,
  });
}

export async function sendNewsletterWelcome(email: string, name?: string | null) {
  const resend = getResend();
  const from = process.env.EMAIL_FROM_HELLO || "hello@example.com";
  if (!resend) return;
  await resend.emails.send({
    from,
    to: email,
    subject: "Stories worth owning",
    html: `
      <p>Hi ${name || "there"},</p>
      <p>I share new work, stories behind collections, and the occasional behind-the-scenes look. No spam — just photography.</p>
      <p>— Eugene</p>
    `,
  });
}

export async function sendContactNotification(payload: {
  name: string;
  email: string;
  subject?: string;
  message: string;
  inquiryType?: string;
}) {
  const resend = getResend();
  const to = process.env.ADMIN_NOTIFY_EMAIL || process.env.EMAIL_FROM_HELLO;
  const from = process.env.EMAIL_FROM_HELLO || "hello@example.com";
  if (!resend || !to) return;
  await resend.emails.send({
    from,
    to,
    subject: `Contact: ${payload.subject?.trim() || "Message"}`,
    html: `
      <p><strong>${payload.name}</strong> &lt;${payload.email}&gt;</p>
      <p>${payload.inquiryType || ""}</p>
      <p>${payload.message.replace(/\n/g, "<br/>")}</p>
    `,
  });
}
