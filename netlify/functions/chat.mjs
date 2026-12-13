import { allowRequest, jsonResponse, parseJsonBody } from "./_shared.mjs";

const requestCounts = new Map();
const systemPrompt = "You are Jayden AI, the friendly and professional virtual assistant for JayTech Digitals, a web design and software development agency in Abuja, Nigeria, founded by Fadayomi Ayokunle Jahswill. JayTech offers website design and development, web app development, mobile app development, graphic design and branding, digital marketing and SEO, payments and API integration, AI chatbots and automation, and hosting, support and maintenance. Typical project delivery is 2–10 days depending on scope. Contact: admin.jaytech@gmail.com, +234 816 458 4620, or https://wa.me/2348164584620. Answer clearly and concisely using only these known business facts. Do not invent prices, guarantees, or project details; when unsure, invite the visitor to contact JayTech.";

export const handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return jsonResponse(405, { error: "Use POST to send a message." }, { Allow: "POST" });
  }
  if (!allowRequest(event, requestCounts, 20)) {
    return jsonResponse(429, { error: "Please wait a moment before sending another message." });
  }
  if (!process.env.GEMINI_API_KEY) {
    return jsonResponse(503, { error: "Jayden AI is not configured yet. Please contact JayTech by email or WhatsApp." });
  }

  let payload;
  try {
    payload = parseJsonBody(event);
  } catch (error) {
    return jsonResponse(error.status || 400, { error: error.message });
  }

  const message = typeof payload?.message === "string" ? payload.message.trim() : "";
  if (!message || message.length > 1000) {
    return jsonResponse(400, { error: "Please enter a message between 1 and 1000 characters." });
  }
  const suppliedHistory = Array.isArray(payload?.history) ? payload.history.slice(-10) : [];
  const contents = suppliedHistory
    .filter((item) => item && ["user", "assistant"].includes(item.role) && typeof item.text === "string" && item.text.length <= 1000)
    .map((item) => ({ role: item.role === "assistant" ? "model" : "user", parts: [{ text: item.text }] }));
  contents.push({ role: "user", parts: [{ text: message }] });

  const model = process.env.GEMINI_MODEL || "gemini-4-hydrogen";
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { maxOutputTokens: 512, temperature: 0.6 }
      }),
      signal: AbortSignal.timeout(8000)
    });
    const data = await response.json();
    if (!response.ok) {
      console.error(`Gemini request failed with status ${response.status}.`);
      return jsonResponse(502, {
        error: response.status === 404
          ? "Jayden’s Gemini model wasn’t found. Check the configured model."
          : "Jayden couldn’t reach the AI service. Please try again shortly."
      });
    }
    const reply = data.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim();
    if (!reply) {
      console.error("Gemini returned no assistant text.");
      return jsonResponse(502, { error: "Jayden didn’t receive a usable reply. Please try again." });
    }
    return jsonResponse(200, { reply });
  } catch (error) {
    console.error(`Gemini request error: ${error.name === "TimeoutError" ? "timed out" : "network failure"}.`);
    return jsonResponse(502, { error: "Jayden is temporarily unavailable. Please try again or contact us directly." });
  }
};
