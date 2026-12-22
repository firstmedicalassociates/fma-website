# FMA practice transition landing page

Landing route: `/sell-your-practice/`. Ad links may include `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, and `utm_term`; these appear in the internal notification only. Example: `https://drsfirst.com/sell-your-practice/?utm_source=facebook&utm_medium=paid_social&utm_campaign=practice_transition`.

The page reuses SiteHeader, SiteFooter, HeroEyebrow, Lucide icons, FMA colors, rounded surfaces, and the existing metadata helper. Copy is grounded in the About, Mission, and Partners pages. The EPIC reference informed the retirement/operational support themes only. Its valuation/numbers section, urgency section, contact information, testimonials, and acquisition promises are excluded. No acquisition price, closing time, employment arrangement, or confidentiality guarantee is asserted.

## Inquiry delivery

`POST /api/practice-inquiry` validates contact/practice details, explicit inquiry contact consent, option values, field lengths, and the existing free-text PHI guard. The route uses the existing rate limiter (shared Redis required in production), a honeypot, and the shared Amazon SES transport.

Required settings are `SES_REGION`, `SES_FROM_EMAIL`, server AWS credentials, and `CONTACT_TO_EMAILS`. Optional `PRACTICE_TO_EMAILS` overrides the practice recipient list; `SES_FROM_NAME` defaults to First Medical Associates. Production retains `CONTACT_FORM_VENDOR_REVIEWED=true` and the existing shared rate limiter settings. See [SES setup](amazon-ses.md).

The internal notification contains the practice profile, goals, contact preference, message, consent, and allowlisted campaign tags. Its reply-to is the visitor. Visitors receive on-page confirmation only. If delivery fails, the form keeps their entries and offers retry and call options. SES acceptance does not guarantee inbox delivery.

## Preview and verification

- `npm run dev` serves the actual page on port 3000.
- `node scripts/preview-practice-inquiry.mjs` runs a localhost-only preview on port 3002 with mocked inquiry mail. It writes `artifacts/practice-transition/team-notification.html` and serves it at `/team-notification.html`. The message `simulate team failure` exercises a failed send.
- `npm run check:forms` covers default and dedicated recipients, reply-to, validation, the bot field, malformed and oversized payloads, PHI rejection, rate limiting, missing configuration, escaping, campaign bounds and delivery failures.

## Generated photography

Built-in image generation was used. Optimized website asset: `public/images/practice-transition/physician-partnership.webp` (1536 × 1024, about 90 KB). Original: `artifacts/practice-transition/physician-partnership-source.png`. The photograph is illustrative, not a representation of actual FMA staff.

Final prompt:

> Use case: photorealistic-natural. Asset type: FMA medical practice acquisition landing page hero. Create a premium natural editorial photograph inspired by a healthcare ad of two physicians shaking hands in a bright modern clinic: an experienced silver-haired male physician and a middle-aged male physician with dark hair and olive skin, both wearing white coats over smart professional clothes and discreet stethoscopes. They face each other with warm, genuine expressions, handshake anatomically accurate and visible. Medium-wide landscape composition, waist-up, both people fully within frame with breathing room, subjects centered, suitable for a rounded rectangular website photo crop. Bright windows, soft blue-white clinic background, natural daylight, refined realistic skin and fabric texture. Optimistic professional partnership, respectful succession and continuity of care. No lettering, logos, watermarks, charts or graphic overlays. This is illustrative photography, not a depiction of actual FMA staff.
