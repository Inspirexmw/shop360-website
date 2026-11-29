SHOP360 WEBSITE

The static marketing site includes Home, Features, Industries, About, and Contact.
For a visual-only local preview, serve the root directory as static files. The
form needs the Vercel Function at /api/demo-request; use Vercel for full testing.
Homepage product screenshots are from an isolated local Shop360 instance
(Inspirexmw/Shop360 at 867f4cc440f4708dac45493cd5837dcccdc7d7b6), with
synthetic inventory, sales and cashbook data. No customer records are shown.
The hero uses a crop of that dashboard. Product illustrations elsewhere on
this site remain illustrative.

Homepage photograph (Dar es Salaam, Tanzania):
https://unsplash.com/photos/a-woman-sitting-at-a-counter-in-a-store-EOkN2pRjFsg
https://unsplash.com/license
For review only until InspireX confirms model/marketing rights or supplies a
cleared replacement. The photograph does not depict a Shop360 customer or
endorsement. Do not replace that context with a customer or Malawi caption.

On the shop360-website Vercel project, set RESEND_API_KEY to a sending-only Resend
key and RESEND_FROM_EMAIL to a sender on a verified Resend domain (for example,
Shop360 <no-reply@shop360.africa> once verified). Set them for Preview and/or
Production as needed, then redeploy. Do not put keys in Git or the browser.
Requests are sent only to hello@shop360.africa. The sender's address is Reply-To.
Without these settings the form reports an error and preserves the entered details.
Before opening public traffic, test a real delivery and configure an edge rate limit
or challenge for POST /api/demo-request. The honeypot is not a rate limit.

Endpoint tests (provider mocked): node --test tests/demo-request.test.js
