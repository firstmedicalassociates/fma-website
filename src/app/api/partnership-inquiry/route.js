import { sendFormEmail } from "../../lib/ses-email.mjs";
import { checkRateLimit, getRateLimitHeaders, getRateLimitIdentity } from "../../lib/rate-limit";
import { hasPotentialPhi } from "../../lib/no-phi-guard";
import { createPartnershipInquiryHandler } from "../../lib/partnership-inquiry-handler.mjs";

export const runtime = "nodejs";

export const POST = createPartnershipInquiryHandler({
  hasPotentialPhi,
  async checkLimit(request) {
    const identity = getRateLimitIdentity(request, "api-partnership-inquiry", { includeUserAgent: false });
    const limit = await checkRateLimit(identity, {
      windowMs: 60 * 1000, max: 5, requireShared: process.env.NODE_ENV === "production",
    });
    if (limit.ok) return null;
    return Response.json({ ok: false, error: limit.unavailable ? "The inquiry form is temporarily unavailable. Please email Partnerships@drsfirst.com." : "Too many inquiries. Please wait a minute and try again." }, {
      status: limit.unavailable ? 503 : 429, headers: getRateLimitHeaders(limit),
    });
  },
  send: sendFormEmail,
});
