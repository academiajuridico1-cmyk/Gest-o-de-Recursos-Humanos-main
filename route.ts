import { google } from "googleapis";
import nodemailer from "nodemailer";

const oAuth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET
);

oAuth2Client.setCredentials({
  refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
});

export async function POST(req: Request) {
  const { to, subject, html } = await req.json();

  const accessToken = await oAuth2Client.getAccessToken();

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      type: "OAuth2",
      user: process.env.GMAIL_USER,
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
      accessToken: accessToken.token!,
    },
  });

  await transporter.sendMail({
    from: `"Sistema RH" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    html,
  });
await fetch("/api/send-email", {
  method: "POST",
  body: JSON.stringify({
    to: "usuario@email.com",
    subject: "Notificação de Frequência",
    html: "<p>Seu ponto foi registado com sucesso.</p>",
  }),
});


  return Response.json({ success: true });
}
