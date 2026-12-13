const chatHost = document.querySelector("[data-chat-widget]");
if (chatHost) {
  chatHost.innerHTML = `
    <button class="chat-launcher" type="button" aria-label="Chat with Jayden AI" aria-expanded="false" aria-controls="jayden-panel">
      <span class="chat-launcher-icon" aria-hidden="true">✦</span><span class="chat-launcher-label">Chat with Jayden</span>
    </button>
    <section class="chat-panel" id="jayden-panel" aria-label="Jayden AI chat" hidden>
      <header class="chat-header"><span class="chat-avatar">J<span>✦</span></span><span class="chat-heading"><strong>Jayden AI</strong><small><i></i> JayTech’s virtual assistant</small></span><button class="chat-close" type="button" aria-label="Close chat">×</button></header>
      <div class="chat-messages" role="log" aria-live="polite" aria-relevant="additions text"><div class="chat-message assistant-message">Hi! I’m Jayden, JayTech’s AI assistant. What can I help you with today?</div></div>
      <p class="chat-status" aria-live="polite"></p>
      <form class="chat-form"><label class="visually-hidden" for="jayden-input">Message Jayden AI</label><input id="jayden-input" name="message" maxlength="1000" autocomplete="off" placeholder="Ask us anything…" required><button type="submit" aria-label="Send message">↑</button></form>
      <p class="chat-disclaimer">AI can make mistakes. Don’t share sensitive information.</p>
    </section>`;

  const launcher = chatHost.querySelector(".chat-launcher");
  const panel = chatHost.querySelector(".chat-panel");
  const closeButton = chatHost.querySelector(".chat-close");
  const form = chatHost.querySelector(".chat-form");
  const input = chatHost.querySelector("#jayden-input");
  const messages = chatHost.querySelector(".chat-messages");
  const status = chatHost.querySelector(".chat-status");
  const history = [];
  let isSending = false;

  function setOpen(open) {
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    launcher.setAttribute("aria-label", open ? "Close Jayden AI chat" : "Chat with Jayden AI");
    if (open) input.focus();
  }

  function addMessage(text, role) {
    const message = document.createElement("div");
    message.className = `chat-message ${role === "user" ? "user-message" : "assistant-message"}`;
    message.textContent = text;
    messages.append(message);
    messages.scrollTop = messages.scrollHeight;
    return message;
  }

  function wait(milliseconds) {
    return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
  }

  async function typeAnswer(element, text) {
    for (let index = 0; index < text.length; index += 3) {
      element.textContent += text.slice(index, index + 3);
      messages.scrollTop = messages.scrollHeight;
      await wait(12);
    }
  }

  launcher.addEventListener("click", () => setOpen(panel.hidden));
  closeButton.addEventListener("click", () => setOpen(false));
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message || isSending) return;

    isSending = true;
    input.disabled = true;
    form.querySelector("button").disabled = true;
    input.value = "";
    addMessage(message, "user");
    status.textContent = "Jayden is thinking…";
    const thinkingDelay = wait(2000);

    try {
      const responsePromise = fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history: history.slice(-10) })
      });
      const [response] = await Promise.all([responsePromise, thinkingDelay]);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Jayden couldn’t respond right now.");

      history.push({ role: "user", text: message }, { role: "assistant", text: result.reply });
      status.textContent = "Jayden is typing…";
      const answer = addMessage("", "assistant");
      await typeAnswer(answer, result.reply);
      status.textContent = "";
    } catch (error) {
      await thinkingDelay;
      status.textContent = "";
      addMessage(error.message || "Sorry, Jayden is unavailable right now. Please try again or contact us directly.", "assistant");
    } finally {
      isSending = false;
      input.disabled = false;
      form.querySelector("button").disabled = false;
      input.focus();
    }
  });
}
