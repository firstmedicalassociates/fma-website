import { isValidInquiryEmail } from "./email-config.mjs";
import { emailFrame, escapeHtml, paragraphStyle } from "./practice-inquiry.mjs";
import { PARTNERSHIP_LIMITS, PARTNERSHIP_TYPES } from "./partnership-options.mjs";

// These inquiries belong to the partnership team, independent of patient/practice routing.
export const PARTNERSHIP_RECIPIENTS = ["Partnerships@drsfirst.com", "citryn.contactforms@gmail.com"];
const REQUIRED = ["firstName", "lastName", "email", "phone", "organization", "partnershipType", "message"];

export function validatePartnershipInquiry(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { error: "Please provide your organization and contact details." };
  }
  const data = {};
  for (const [key, max] of Object.entries(PARTNERSHIP_LIMITS)) {
    if (payload[key] != null && typeof payload[key] !== "string") {
      return { error: "Please check your contact and organization details." };
    }
    const value = (payload[key] || "").trim();
    if (value.length > max) return { error: "Please shorten your contact details or message." };
    data[key] = key === "message" ? value : value.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ");
  }
  data.email = data.email.toLowerCase();
  if (REQUIRED.some(key => !data[key])) return { error: "Please complete all required fields." };
  if (!isValidInquiryEmail(data.email)) return { error: "Please provide a valid email address." };
  if (!/^[+\d\s().x-]+$/i.test(data.phone) || data.phone.replace(/\D/g, "").length < 10) {
    return { error: "Please provide a valid phone number, including area code." };
  }
  if (!PARTNERSHIP_TYPES.includes(data.partnershipType)) return { error: "Please choose one of the listed partnership types." };
  if (payload.consent !== true) return { error: "Please confirm that FMA may contact you about your partnership inquiry." };
  return { data };
}

export function buildPartnershipTeamEmail(data) {
  const fields = [
    ["Name", `${data.firstName} ${data.lastName}`],
    ["Email", data.email],
    ["Phone", data.phone],
    ["Organization", data.organization],
    ["Role / title", data.role || "Not specified"],
    ["Partnership type", data.partnershipType],
    ["Source page", "/partner-with-us/"],
    ["Contact consent", "Yes, for this partnership inquiry"],
  ];
  return {
    subject: "New partnership inquiry | First Medical Associates",
    html: emailFrame({
      eyebrow: "Partnerships &amp; collaboration",
      title: "A new partnership conversation.",
      preheader: "A prospective partner has reached out to First Medical Associates.",
      body: `<p style="${paragraphStyle}">A new partnership inquiry has been submitted. Please review the introduction below and reply to the sender to continue the conversation.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;table-layout:fixed;">${fields.map(([label, value]) => `<tr><td width="38%" style="vertical-align:top;padding:10px 8px 10px 0;border-bottom:1px solid #e5edf5;color:#53647a;font-size:13px;">${escapeHtml(label)}</td><td style="vertical-align:top;padding:10px 0;border-bottom:1px solid #e5edf5;font-size:14px;color:#18355a;overflow-wrap:anywhere;">${escapeHtml(value)}</td></tr>`).join("")}</table>
        <h2 style="font-size:17px;color:#001c55;margin:26px 0 10px;">Partnership goals</h2>
        <p style="${paragraphStyle}overflow-wrap:anywhere;">${escapeHtml(data.message).replace(/\n/g, "<br>")}</p>`,
    }),
    text: ["New FMA partnership inquiry", ...fields.map(([label, value]) => `${label}: ${value}`), "", "Partnership goals:", data.message].join("\n"),
  };
}
