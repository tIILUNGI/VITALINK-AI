import nodemailer from "nodemailer";
import { env } from "../config/env";

function smtpConfigured() {
  return Boolean(env.smtpHost && env.smtpFrom);
}

export async function sendPasswordResetEmail(to: string, name: string, resetUrl: string) {
  const subject = "VITALINK AI - Redefinição de palavra-passe / Password reset";
  const text = `Olá ${name},\n\nRecebemos um pedido para redefinir a sua palavra-passe.\nUse o link abaixo (válido por 1 hora):\n${resetUrl}\n\nSe não fez este pedido, ignore esta mensagem.\n\n---\n\nHello ${name},\n\nWe received a request to reset your password.\nUse the link below (valid for 1 hour):\n${resetUrl}\n\nIf you did not request this, ignore this message.`;
  const html = `
  <div style="font-family:Inter,Arial,sans-serif;background:#f4f2ec;padding:32px;color:#111318">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid rgba(17,19,24,.1);border-radius:20px;overflow:hidden">
      <div style="background:#05070d;padding:28px 32px">
        <div style="font-size:20px;font-weight:700;color:#fff;letter-spacing:-0.02em">VITALINK <span style="color:#2e7cff">AI</span></div>
        <div style="font-size:10px;letter-spacing:.24em;text-transform:uppercase;color:rgba(255,255,255,.45);margin-top:6px">Intelligence &amp; Response</div>
      </div>
      <div style="padding:32px">
        <p style="margin:0 0 16px;font-size:14px;line-height:1.7">Olá <strong>${escapeHtml(name)}</strong>,</p>
        <p style="margin:0 0 20px;font-size:14px;line-height:1.7;color:rgba(17,19,24,.7)">Recebemos um pedido para redefinir a sua palavra-passe. O link é válido por <strong>1 hora</strong>.</p>
        <p style="margin:0 0 20px"><a href="${resetUrl}" style="display:inline-block;background:#1d6bff;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-size:13px;font-weight:600">Redefinir palavra-passe</a></p>
        <p style="margin:0 0 24px;font-size:12px;line-height:1.7;color:rgba(17,19,24,.55)">Se não fez este pedido, ignore esta mensagem.</p>
        <hr style="border:none;border-top:1px solid rgba(17,19,24,.1);margin:24px 0" />
        <p style="margin:0 0 12px;font-size:13px;line-height:1.7;color:rgba(17,19,24,.7)">We received a request to reset your password. This link is valid for <strong>1 hour</strong>.</p>
        <p style="margin:0;font-size:12px;color:rgba(17,19,24,.45);word-break:break-all">${escapeHtml(resetUrl)}</p>
      </div>
    </div>
  </div>`;

  if (!smtpConfigured()) {
    console.log(`[mailer] SMTP not configured. Password reset link for ${to}: ${resetUrl}`);
    return { delivered: false, devResetUrl: env.nodeEnv !== "production" ? resetUrl : undefined };
  }

  const transporter = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    auth: env.smtpUser ? { user: env.smtpUser, pass: env.smtpPass } : undefined,
  });

  await transporter.sendMail({ from: env.smtpFrom, to, subject, text, html });
  return { delivered: true, devResetUrl: env.nodeEnv !== "production" ? resetUrl : undefined };
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
