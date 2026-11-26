type Email = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

// Sends through Resend's HTTP API, so there's no extra SDK to install.
// Without a key (local dev) the email is printed to the terminal instead.
export async function sendEmail(email: Email) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    if (process.env.NODE_ENV === "production") {
      console.error("RESEND_API_KEY is not set, email not sent:", email.subject);
    } else {
      console.log(`\n📧 Email to ${email.to}: ${email.subject}\n${email.text}\n`);
    }
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? "JobTrack <onboarding@resend.dev>",
      to: email.to,
      subject: email.subject,
      html: email.html,
      text: email.text,
    }),
  });

  if (!response.ok) {
    console.error("Sending email failed", response.status, await response.text());
  }
}

export function resetPasswordEmail(name: string, url: string): Omit<Email, "to"> {
  return {
    subject: "Reset your JobTrack password",
    text: `Hi ${name},\n\nOpen this link to choose a new password:\n${url}\n\nThe link works for 1 hour. If you didn't ask for this, you can ignore this email.`,
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 480px; margin: auto; color: #111">
        <h2>Reset your password</h2>
        <p>Hi ${escapeHtml(name)},</p>
        <p>Click the button to choose a new password. The link works for 1 hour.</p>
        <p style="margin: 28px 0">
          <a href="${url}" style="background: #111; color: #fff; padding: 10px 18px; border-radius: 8px; text-decoration: none">
            Choose a new password
          </a>
        </p>
        <p style="color: #666; font-size: 14px">If you didn't ask for this, you can ignore this email.</p>
      </div>
    `,
  };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}
