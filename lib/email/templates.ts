// Plain, dependable email markup: inline styles only, one link, and a
// plain-text twin for clients that block HTML.

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function magicLinkEmail(url: string, minutes: number) {
  const subject = "Your sign-in link for the Mountain High admin";
  const text = [
    "Open this link, then press Sign in on the page that opens:",
    "",
    url,
    "",
    `It works once and expires in ${minutes} minutes.`,
    "If you didn't ask for it, you can ignore this email.",
  ].join("\n");
  const html = `<!doctype html>
<html><body style="margin:0;padding:24px;background:#f5f5f4;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#1c1917">
  <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px">
    <p style="margin:0 0 8px;font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:#57534e">Mountain High admin</p>
    <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3">Sign in to edit the website</h1>
    <p style="margin:0 0 24px;font-size:15px;line-height:1.6">Tap the button, then press Sign in on the page that opens. The link works once and expires in ${minutes} minutes.</p>
    <a href="${escape(url)}" style="display:inline-block;background:#1c1917;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-size:15px;font-weight:600">Sign in</a>
    <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#57534e">If you didn't ask for this, you can ignore this email. Nobody can sign in without the link.</p>
  </div>
</body></html>`;
  return { subject, text, html };
}
