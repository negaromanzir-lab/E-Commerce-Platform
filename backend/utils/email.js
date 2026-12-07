import { BrevoClient } from "@getbrevo/brevo";

const apiKey = process.env.BREVO_API_KEY;
const senderEmail = process.env.BREVO_SENDER_EMAIL || "no-reply@nagomd.local";
const senderName = process.env.BREVO_SENDER_NAME || "NagoMD";

let client = null;

function getClient() {
  if (!apiKey) return null;
  if (!client) client = new BrevoClient({ apiKey });
  return client;
}

export async function sendVerificationOTP(email, name, otp) {
  const brevo = getClient();

  if (!brevo) {
    console.log(
      `[email disabled] Password reset OTP for ${email} (${name || "customer"}): ${otp}`,
    );
    return { skipped: true };
  }

  return brevo.transactionalEmails.sendTransacEmail({
    subject: "Your NagoMD password reset code",
    textContent: `Hello ${name || "there"}, your NagoMD password reset code is ${otp}. It expires in 5 minutes.`,
    htmlContent: `<p>Hello ${name || "there"},</p><p>Your NagoMD password reset code is <strong>${otp}</strong>.</p><p>This code expires in 5 minutes.</p>`,
    sender: { name: senderName, email: senderEmail },
    to: [{ email }],
  });
}
