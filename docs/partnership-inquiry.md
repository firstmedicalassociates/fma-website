# Partnership inquiry

The `/partner-with-us/` page reuses the contact page's layout, header, footer, and form styles. Both partnership calls to action on `/about/partners/` now lead here. The earlier `/contact-partner/` URL permanently redirects here so existing links also reach the dedicated partnership email flow. The page has its own canonical metadata and sitemap entry.

The form collects first and last name, email, phone, organization, optional role/title, partnership type, business goals, and permission to follow up. Categories match the partners landing page, with an additional option for other opportunities.

## Delivery

`POST /api/partnership-inquiry` sends the internal notification to both `Partnerships@drsfirst.com` and `citryn.contactforms@gmail.com`. These recipients are fixed on the server and are independent of the patient contact and practice transition recipient settings. The internal email's reply-to is the visitor.

The team email includes HTML and plain text. Visitors receive on-page confirmation only. The server never sends a welcome email to the submitted address.

The route uses the shared Amazon SES adapter (`SES_REGION`, `SES_FROM_EMAIL`, optional `SES_FROM_NAME`, and server AWS credentials). Production retains `CONTACT_FORM_VENDOR_REVIEWED=true` and the shared rate limiter requirements (`UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`). Its two designated recipient addresses remain fixed. See [SES setup](amazon-ses.md).

Validation, length bounds, contact consent, a honeypot, the existing message PHI guard, and a five-request-per-minute rate limit run before delivery. A team-send failure returns an error and preserves the form. SES acceptance does not guarantee inbox delivery.

## Preview and verification

- Run the website on port 3000, then `node scripts/preview-partnership-inquiry.mjs` for a localhost-only preview at `http://127.0.0.1:3003/partner-with-us/`.
- The preview mocks delivery. Inspect the sample notification at `/team-notification.html` and the last mock delivery at `/__qa/last-delivery` on port 3003.
- Use `simulate team failure` as the message to check the error state.
- Run `npm run check:forms` to check recipient routing, validation, rate-limit responses and delivery failures.
