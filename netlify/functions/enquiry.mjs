import { allowRequest, fetchJson, jsonResponse, parseJsonBody } from "./_shared.mjs";

const requestCounts = new Map();
const allowedServices = [
  "Website Design & Development",
  "Web App Development",
  "Mobile App Development",
  "Graphic Design & Branding",
  "Digital Marketing & SEO",
  "Payments & API Integration",
  "AI Chatbots & Automation",
  "Hosting, Support & Maintenance",
  "Something else"
];
const allowedTimelines = ["Within a week", "Within two weeks", "Within a month", "1–3 months", "3+ months", "Flexible", "Specific date"];
const allowedBudgets = ["Below ₦30,000", "Below ₦50,000", "₦75,000+", "₦100,000+", "₦500,000+", "Prefer to discuss"];

function sendEmail(payload, timeoutMs = 4500) {
  return fetchJson("https://api.resend.com/emails", payload, {
    Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
    "Content-Type": "application/json"
  }, timeoutMs);
}

export const handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return jsonResponse(405, { error: "Use POST to submit an enquiry." }, { Allow: "POST" });
  }
  if (!allowRequest(event, requestCounts, 5)) {
    return jsonResponse(429, { error: "Too many enquiries were submitted. Please wait a moment and try again." });
  }

  let payload;
  try {
    payload = parseJsonBody(event);
  } catch (error) {
    return jsonResponse(error.status || 400, { error: error.message });
  }
  const form = payload && typeof payload === "object" ? payload : {};
  const field = (name, maxLength) => (
    typeof form[name] === "string"
      ? form[name].replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, maxLength)
      : ""
  );
  const name = field("name", 100);
  const email = field("email", 160);
  const phone = field("phone", 30);
  const audience = field("audience", 20);
  const business = field("business", 120);
  const service = field("service", 120);
  const details = field("details", 3000);
  const timeline = field("timeline", 100);
  const preferredDate = field("preferredDate", 10);
  const budget = field("budget", 100);

  if (!name || !email || !phone || !audience || !service || !timeline || !budget || details.length < 20) {
    return jsonResponse(400, { error: "Please complete the required fields and include at least 20 characters about your project." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse(400, { error: "Please enter a valid email address." });
  }
  if (!/^[\d+().\-\s]{7,30}$/.test(phone) || phone.replace(/\D/g, "").length < 7) {
    return jsonResponse(400, { error: "Please enter a valid phone number." });
  }
  if (!["school", "organization", "personal"].includes(audience)) {
    return jsonResponse(400, { error: "Please select who the enquiry is for." });
  }
  if (audience !== "personal" && !business) {
    return jsonResponse(400, { error: "Please enter the school or organisation name." });
  }
  if (!allowedServices.includes(service) || !allowedTimelines.includes(timeline) || !allowedBudgets.includes(budget)) {
    return jsonResponse(400, { error: "Please choose a valid service, timeline and budget." });
  }
  if (timeline === "Specific date") {
    const date = new Date(`${preferredDate}T00:00:00.000Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate) || Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== preferredDate || preferredDate < new Date().toISOString().slice(0, 10)) {
      return jsonResponse(400, { error: "Please choose a valid date that is not in the past." });
    }
  }
  if (!process.env.RESEND_API_KEY) {
    return jsonResponse(503, { error: "Email delivery is not configured yet. Please contact JayTech directly." });
  }

  const safeName = name.replace(/[\r\n]/g, " ");
  const audienceLabel = { school: "School", organization: "Organisation", personal: "Personal / other" }[audience];
  const text = [
    "New project enquiry from the JayTech Digitals website",
    "",
    `Name: ${safeName}`,
    `Email: ${email}`,
    `Phone: ${phone}`,
    `Enquiry for: ${audienceLabel}`,
    `School / organisation: ${business || "Not provided"}`,
    `Service: ${service}`,
    `Timeline: ${timeline === "Specific date" ? `Specific date — ${preferredDate}` : timeline}`,
    `Budget: ${budget}`,
    "",
    "Project details:",
    details
  ].join("\n");
  const from = process.env.RESEND_FROM_EMAIL || "JayTech Digitals <enquiries@jaytech.online>";

  try {
    const { response, result } = await sendEmail({
      from,
      to: ["admin.jaytech@gmail.com", "jahswill.ayokunle@gmail.com"],
      reply_to: email,
      subject: `New project enquiry — ${safeName}`,
      text
    });
    if (!response.ok || !result.id) {
      console.error(`Resend request failed with status ${response.status}.`);
      if (response.status === 401) {
        return jsonResponse(502, { error: "Email delivery could not authenticate with Resend. Check the configured API key." });
      }
      if ([403, 422].includes(response.status)) {
        return jsonResponse(502, { error: "Resend rejected the sender. Verify your sending domain and RESEND_FROM_EMAIL in Resend." });
      }
      return jsonResponse(502, { error: "Your enquiry could not be sent right now. Please try again or contact JayTech directly." });
    }

    try {
      const { response: receiptResponse, result: receiptResult } = await sendEmail({
        from,
        to: [email],
        subject: "We received your enquiry — JayTech Digitals",
        text: [
          `Hi ${safeName},`,
          "",
          "Your enquiry has been received by JayTech Digitals. Thank you for getting in touch.",
          "We’ll review the details and get back to you shortly.",
          "",
          `Service: ${service}`,
          "",
          "Warm regards,",
          "JayTech Digitals",
          "admin.jaytech@gmail.com"
        ].join("\n")
      }, 3500);
      if (!receiptResponse.ok || !receiptResult.id) {
        console.error(`Resend confirmation email failed with status ${receiptResponse.status}.`);
      }
    } catch (error) {
      console.error(`Resend confirmation email error: ${error.name === "TimeoutError" ? "timed out" : "network failure"}.`);
    }

    return jsonResponse(200, {
      message: "Your enquiry has been received by JayTech. We’ll get back to you shortly.",
      confirmationEmail: email
    });
  } catch (error) {
    console.error(`Resend request error: ${error.name === "TimeoutError" ? "timed out" : "network failure"}.`);
    return jsonResponse(502, { error: "Your enquiry could not be sent right now. Please try again or contact JayTech directly." });
  }
};
