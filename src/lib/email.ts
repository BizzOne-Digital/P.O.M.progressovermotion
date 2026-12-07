import "server-only";
import nodemailer from "nodemailer";

const configured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Sends email if SMTP is configured; otherwise no-op (logs subject only in development). Never throws to callers. */
export async function sendMail(to: string, subject: string, lines: string[]) {
  if (!configured()) {
    if (process.env.NODE_ENV !== "production") console.info(`[email:dev] to=${to} subject="${subject}"\n${lines.join("\n")}`);
    return false;
  }
  try {
    const t = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: Number(process.env.SMTP_PORT) === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } });
    await t.sendMail({
      from: process.env.FROM_EMAIL || "P.O.M. <info@wearpom.com>", to, subject,
      text: lines.join("\n\n"),
      html: `<div style="font-family:Arial,sans-serif;color:#111;max-width:560px"><p style="font-size:22px;letter-spacing:2px"><b>P.O.M.</b></p>${lines.map((l) => `<p>${esc(l)}</p>`).join("")}</div>`,
    });
    return true;
  } catch (e) {
    console.error("[email] send failed", (e as Error).message);
    return false;
  }
}
