SHOP360 WEBSITE

The static marketing site includes Home, Features, Industries, About, and Contact.
For a visual-only local preview, serve the root directory as static files. The
form needs the Vercel Function at /api/demo-request; use Vercel for full testing.
The product illustrations contain sample data, not live Shop360 screenshots.

On the shop360-website Vercel project, set RESEND_API_KEY to a sending-only Resend
key and RESEND_FROM_EMAIL to a sender on a verified Resend domain (for example,
Shop360 <no-reply@shop360.africa> once verified). Set them for Preview and/or
Production as needed, then redeploy. Do not put keys in Git or the browser.
Requests are sent only to hello@shop360.africa. The sender's address is Reply-To.
Without these settings the form reports an error and preserves the entered details.
Before opening public traffic, test a real delivery and configure an edge rate limit
or challenge for POST /api/demo-request. The honeypot is not a rate limit.

Endpoint tests (provider mocked): node --test tests/demo-request.test.js
