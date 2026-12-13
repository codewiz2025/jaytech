import { createServer } from "node:http";
import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const root = resolve(fileURLToPath(new URL(".", import.meta.url)));
try {
  const envFile = await readFile(new URL(".env", import.meta.url), "utf8");
  for (const line of envFile.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (match && process.env[match[1]] === undefined) {
      process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
    }
  }
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
if (process.platform === "win32") {
  for (const variable of ["GEMINI_API_KEY", "RESEND_API_KEY", "RESEND_FROM_EMAIL"]) {
    if (process.env[variable]) continue;
    try {
      const { stdout } = await promisify(execFile)(
        "reg.exe",
        ["query", "HKCU\\Environment", "/v", variable],
        { encoding: "utf8", windowsHide: true }
      );
      const match = stdout.match(new RegExp(`^\\s*${variable}\\s+REG_\\w+\\s+(.+)$`, "im"));
      if (match) process.env[variable] = match[1].trim();
    } catch (error) {
      if (error.code !== 1) console.error(`Could not read ${variable} from the Windows user environment.`);
    }
  }
}
const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || "127.0.0.1";
const model = process.env.GEMINI_MODEL || "gemini-4-hydrogen";
const resendFrom = process.env.RESEND_FROM_EMAIL || "JayTech Digitals <enquiries@jaytech.online>";
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp"
};
const chatRequestCounts = new Map();
const enquiryRequestCounts = new Map();
const maxBodyBytes = 12000;

function sendJson(response, status, data) {
  response.writeHead(status, {
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff"
  });
  response.end(JSON.stringify(data));
}

async function readJsonBody(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body) > maxBodyBytes) {
      const error = new Error("Request is too large.");
      error.status = 413;
      throw error;
    }
  }
  try {
    return JSON.parse(body);
  } catch {
    const error = new Error("Please submit a valid request.");
    error.status = 400;
    throw error;
  }
}

function allowRequest(request, requestCounts, limit) {
  const now = Date.now();
  const address = request.socket.remoteAddress || "unknown";
  const current = requestCounts.get(address);
  if (!current || now - current.startedAt >= 60000) {
    requestCounts.set(address, { startedAt: now, count: 1 });
    return true;
  }
  if (current.count >= limit) return false;
  current.count += 1;
  return true;
}

async function handleChat(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return sendJson(response, 405, { error: "Use POST to send a message." });
  }
  if (!allowRequest(request, chatRequestCounts, 20)) return sendJson(response, 429, { error: "Please wait a moment before sending another message." });
  if (!process.env.GEMINI_API_KEY) {
    return sendJson(response, 503, { error: "Jayden AI is not configured yet. Please contact JayTech by email or WhatsApp." });
  }

  let payload;
  try {
    payload = await readJsonBody(request);
  } catch (error) {
    return sendJson(response, error.status || 400, { error: error.message });
  }

  const message = typeof payload.message === "string" ? payload.message.trim() : "";
  if (!message || message.length > 1000) return sendJson(response, 400, { error: "Please enter a message between 1 and 1000 characters." });
  const suppliedHistory = Array.isArray(payload.history) ? payload.history.slice(-10) : [];
  const contents = suppliedHistory
    .filter((item) => item && ["user", "assistant"].includes(item.role) && typeof item.text === "string" && item.text.length <= 1000)
    .map((item) => ({ role: item.role === "assistant" ? "model" : "user", parts: [{ text: item.text }] }));
  contents.push({ role: "user", parts: [{ text: message }] });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: "You are Jayden AI, the friendly and professional virtual assistant for JayTech Digitals, a web design and software development agency in Abuja, Nigeria, founded by Fadayomi Ayokunle Jahswill. JayTech offers website design and development, web app development, mobile app development, graphic design and branding, digital marketing and SEO, payments and API integration, AI chatbots and automation, and hosting, support and maintenance. Typical project delivery is 2–10 days depending on scope. Contact: admin.jaytech@gmail.com, +234 816 458 4620, or https://wa.me/2348164584620. Answer clearly and concisely using only these known business facts. Do not invent prices, guarantees, or project details; when unsure, invite the visitor to contact JayTech." }]
        },
        contents,
        generationConfig: { maxOutputTokens: 512, temperature: 0.6 }
      }),
      signal: controller.signal
    });
    const data = await geminiResponse.json();
    if (!geminiResponse.ok) {
      console.error(`Gemini request failed with status ${geminiResponse.status}.`);
      const error = geminiResponse.status === 404
        ? "Jayden’s Gemini model wasn’t found. Restart the server to load the updated model."
        : "Jayden couldn’t reach the AI service. Please try again shortly.";
      return sendJson(response, 502, { error });
    }
    const reply = data.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim();
    if (!reply) {
      console.error("Gemini returned no assistant text.");
      return sendJson(response, 502, { error: "Jayden didn’t receive a usable reply. Please try again." });
    }
    return sendJson(response, 200, { reply });
  } catch (error) {
    console.error(`Gemini request error: ${error.name === "AbortError" ? "timed out" : "network failure"}.`);
    return sendJson(response, 502, { error: "Jayden is temporarily unavailable. Please try again or contact us directly." });
  } finally {
    clearTimeout(timeout);
  }
}

async function handleEnquiry(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return sendJson(response, 405, { error: "Use POST to submit an enquiry." });
  }
  if (!allowRequest(request, enquiryRequestCounts, 5)) {
    return sendJson(response, 429, { error: "Too many enquiries were submitted. Please wait a moment and try again." });
  }

  let payload;
  try {
    payload = await readJsonBody(request);
  } catch (error) {
    return sendJson(response, error.status || 400, { error: error.message });
  }

  const field = (name, maxLength) => (
    typeof payload[name] === "string"
      ? payload[name].replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, maxLength)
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
  if (!name || !email || !phone || !audience || !service || !timeline || !budget || details.length < 20) {
    return sendJson(response, 400, { error: "Please complete the required fields and include at least 20 characters about your project." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return sendJson(response, 400, { error: "Please enter a valid email address." });
  }
  if (!/^[\d+().\-\s]{7,30}$/.test(phone) || phone.replace(/\D/g, "").length < 7) {
    return sendJson(response, 400, { error: "Please enter a valid phone number." });
  }
  if (!["school", "organization", "personal"].includes(audience)) {
    return sendJson(response, 400, { error: "Please select who the enquiry is for." });
  }
  if (audience !== "personal" && !business) {
    return sendJson(response, 400, { error: "Please enter the school or organisation name." });
  }
  if (!allowedServices.includes(service) || !allowedTimelines.includes(timeline) || !allowedBudgets.includes(budget)) {
    return sendJson(response, 400, { error: "Please choose a valid service, timeline and budget." });
  }
  if (timeline === "Specific date") {
    const date = new Date(`${preferredDate}T00:00:00.000Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate) || Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== preferredDate || preferredDate < new Date().toISOString().slice(0, 10)) {
      return sendJson(response, 400, { error: "Please choose a valid date that is not in the past." });
    }
  }
  if (!process.env.RESEND_API_KEY) {
    return sendJson(response, 503, { error: "Email delivery is not configured yet. Please contact JayTech directly." });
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
  async function sendResendEmail(payload) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const emailResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      return { response: emailResponse, result: await emailResponse.json() };
    } finally {
      clearTimeout(timeout);
    }
  }

  try {
    const { response: resendResponse, result } = await sendResendEmail({
        from: resendFrom,
        to: ["admin.jaytech@gmail.com", "jahswill.ayokunle@gmail.com"],
        reply_to: email,
        subject: `New project enquiry — ${safeName}`,
        text
    });
    if (!resendResponse.ok) {
      console.error(`Resend request failed with status ${resendResponse.status}.`);
      if (resendResponse.status === 401) {
        return sendJson(response, 502, { error: "Email delivery could not authenticate with Resend. Check the configured API key." });
      }
      if (resendResponse.status === 403 || resendResponse.status === 422) {
        return sendJson(response, 502, { error: "Resend rejected the sender. Verify your sending domain and RESEND_FROM_EMAIL in Resend." });
      }
      return sendJson(response, 502, { error: "Your enquiry could not be sent right now. Please try again or contact JayTech directly." });
    }
    if (!result.id) {
      console.error("Resend accepted no email ID for the enquiry.");
      return sendJson(response, 502, { error: "We couldn’t confirm delivery. Please try again or contact JayTech directly." });
    }

    sendResendEmail({
        from: resendFrom,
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
      })
      .then(({ response: confirmationResponse, result: confirmationResult }) => {
        if (!confirmationResponse.ok || !confirmationResult.id) {
          console.error(`Resend confirmation email failed with status ${confirmationResponse.status}.`);
        }
      })
      .catch((error) => {
        console.error(`Resend confirmation email error: ${error.name === "AbortError" ? "timed out" : "network failure"}.`);
      });
    return sendJson(response, 200, {
      message: "Your enquiry has been received by JayTech. We’ll get back to you shortly.",
      confirmationEmail: email
    });
  } catch (error) {
    console.error(`Resend request error: ${error.name === "AbortError" ? "timed out" : "network failure"}.`);
    return sendJson(response, 502, { error: "Your enquiry could not be sent right now. Please try again or contact JayTech directly." });
  }
}

const server = createServer(async (request, response) => {
  const requestUrl = new URL(request.url, `http://${request.headers.host || "localhost"}`);
  if (requestUrl.pathname === "/api/chat") return handleChat(request, response);
  if (requestUrl.pathname === "/api/enquiry") return handleEnquiry(request, response);
  if (!["GET", "HEAD"].includes(request.method)) {
    response.setHeader("Allow", "GET, HEAD");
    response.writeHead(405).end();
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(requestUrl.pathname);
  } catch {
    response.writeHead(400).end("Bad request");
    return;
  }
  if (pathname === "/") pathname = "/index.html";
  const filePath = resolve(root, `.${pathname}`);
  if (filePath !== root && !filePath.startsWith(`${root}${sep}`)) {
    response.writeHead(403).end("Forbidden");
    return;
  }
  if (!mimeTypes[extname(filePath).toLowerCase()]) {
    response.writeHead(404).end("Not found");
    return;
  }
  try {
    const content = await readFile(filePath);
    const extension = extname(filePath).toLowerCase();
    response.writeHead(200, {
      "Cache-Control": [".css", ".html", ".js"].includes(extension) ? "no-cache" : "public, max-age=3600",
      "Content-Type": mimeTypes[extension],
      "X-Content-Type-Options": "nosniff"
    });
    response.end(request.method === "HEAD" ? undefined : content);
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "EISDIR") {
      response.writeHead(404).end("Not found");
      return;
    }
    console.error("Unable to serve website file.", error);
    response.writeHead(500).end("Unable to load this page.");
  }
});

server.listen(port, host, () => {
  console.log(`JayTech Digitals is running at http://${host}:${port}`);
  console.log(process.env.GEMINI_API_KEY ? "Gemini API credential detected." : "Gemini API key missing; Jayden AI is disabled.");
  console.log(`Gemini model: ${model}`);
  console.log(process.env.RESEND_API_KEY ? "Resend API credential detected." : "Resend API key missing; enquiry email is disabled.");
  console.log(`Resend sender: ${resendFrom}`);
});
