const initChatbot = () => {
  const mount = document.getElementById("chatbot-mount");
  if (!mount) return;

  mount.innerHTML = `
    <div class="chatbot closed" id="chatbot-widget">
      <button class="chatbot-toggle" id="chatbot-toggle" title="Open Chat">💬</button>
      <header id="chatbot-header" style="display: none;">
        <span>Customer Support</span>
        <button class="close-btn" id="chatbot-close">✕</button>
      </header>
      <div class="chat-body" id="chat-body" style="display: none;"></div>
      <div class="chat-suggestions" id="chat-suggestions" style="display: none;"></div>
      <div class="chat-input" id="chat-input" style="display: none;">
        <input type="text" id="message-input" placeholder="Type your question..." />
        <button type="button" id="send-btn">➤</button>
      </div>
    </div>
  `;

  const chatbot = document.getElementById("chatbot-widget");
  const toggle = document.getElementById("chatbot-toggle");
  const closeBtn = document.getElementById("chatbot-close");
  const header = document.getElementById("chatbot-header");
  const body = document.getElementById("chat-body");
  const suggestions = document.getElementById("chat-suggestions");
  const input = document.getElementById("chat-input");
  const messageInput = document.getElementById("message-input");
  const sendBtn = document.getElementById("send-btn");

  // Common questions and answers
  const qaDatabase = {
    "hi|hello|greetings":
      "Hello! Welcome to NATURE MART. How can I assist you today?",
    "price|cost|rates":
      "Our products have various price points. Please check the product page for specific pricing or ask about a particular item.",
    "delivery|shipping|where":
      "We deliver across India! You can enter your address during checkout to see delivery options.",
    "return|exchange|refund":
      "You can return any product within 7 days of purchase. Please contact us for assistance.",
    "payment|razorpay|card":
      "We accept multiple payment methods: Cash on Delivery (COD) and Credit/Debit Cards through Razorpay.",
    "order|order status|track":
      "You can view all your orders and their status in your Dashboard.",
    "product|item|fresh produce|packaged foods|kitchen staples|dairy|beverages|personal care|home care":
      "We offer a wide range of grocery items including Fresh Produce, Packaged Foods, Kitchen Staples, Dairy & Bakery, Beverages, Personal Care, and Home Care.",
    "help|support|contact":
      "You can find our store location on the home page. Feel free to reach out with any questions!",
    "thanks|thank you":
      "You're welcome! Feel free to ask if you have any other questions. 😊",
    "bye|goodbye": "Thank you for shopping with us! Visit us again soon!",
    "account|login|signup":
      "You can create an account or log in from the Login page.",
    "categories|what":
      "We have categories for Fresh Produce, Packaged Foods, Kitchen Staples, Dairy & Bakery, Beverages, Personal Care, Home Care, and Everyday Needs.",
  };

  const findAnswer = (message) => {
    const msg = message.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const intentRules = [
      [/\b(order|orders|track|tracking|cancel|delayed|delivery status)\b/, qaDatabase["order|order status|track"]],
      [/\b(cart|basket|add to cart|remove from cart|checkout)\b/, "You can add products to Cart, change quantity, remove items, and continue to Checkout."],
      [/\b(coupon|promo|discount|offer|welcome10|fresh20|save150)\b/, "Available coupons: WELCOME10 (10% off above INR 299), FRESH20 (20% off above INR 599), and SAVE150 (INR 150 off above INR 999)."],
      [/\b(payment|pay|razorpay|card|cod|cash)\b/, qaDatabase["payment|razorpay|card"]],
      [/\b(delivery|shipping|slot|address|area)\b/, qaDatabase["delivery|shipping|where"]],
      [/\b(price|cost|rate|rates)\b/, qaDatabase["price|cost|rates"]],
      [/\b(return|exchange|refund)\b/, qaDatabase["return|exchange|refund"]],
      [/\b(product|item|fruit|fruits|vegetable|vegetables|grocery|category|categories)\b/, qaDatabase["product|item|fresh produce|packaged foods|kitchen staples|dairy|beverages|personal care|home care"]],
      [/\b(login|log in|signup|sign up|account)\b/, qaDatabase["account|login|signup"]],
      [/\b(hi|hello|hey|greetings)\b/, qaDatabase["hi|hello|greetings"]],
      [/\b(thanks|thank you)\b/, qaDatabase["thanks|thank you"]],
      [/\b(bye|goodbye)\b/, qaDatabase["bye|goodbye"]],
    ];

    const match = intentRules.find(([pattern]) => pattern.test(msg));
    if (match) return match[1];

    return "I didn't quite understand that. Could you rephrase your question? I'm here to help! 😊";
  };

  const suggestionSets = {
    default: [
      "How do I track my order?",
      "What payment methods do you support?",
      "Tell me about delivery timing.",
      "What is your return policy?",
      "Show me fresh fruits and vegetables.",
    ],
    delivery: [
      "How fast is delivery?",
      "Do you deliver to my area?",
      "What are the delivery charges?",
      "Can I schedule a delivery slot?",
      "How do I change my address?",
    ],
    order: [
      "Track my order status.",
      "Where do I see my orders?",
      "Can I cancel my order?",
      "My order is delayed.",
      "How do I contact support?",
    ],
    payment: [
      "Do you accept card payments?",
      "Can I pay cash on delivery?",
      "Which cards are supported?",
      "Is online payment safe?",
      "How do I get a refund?",
    ],
    products: [
      "Show fruits and vegetables.",
      "What are the bestsellers?",
      "Do you have organic items?",
      "What categories are available?",
      "Recommend daily essentials.",
    ],
  };

  const getSuggestionSet = (message = "") => {
    const text = message.toLowerCase();
    if (/(delivery|shipping|where|slot|address|area)/.test(text))
      return suggestionSets.delivery;
    if (/(order|track|cancel|status)/.test(text)) return suggestionSets.order;
    if (/(pay|payment|card|razorpay|refund|cash)/.test(text))
      return suggestionSets.payment;
    if (/(product|fresh|fruit|vegetable|category|grocery|organic)/.test(text))
      return suggestionSets.products;
    return suggestionSets.default;
  };

  const renderSuggestions = (message = "") => {
    if (!suggestions) return;

    const chips = getSuggestionSet(message).slice(0, 5);
    suggestions.innerHTML = `
      <div class="chat-suggestions-label">Quick replies</div>
      <div class="chat-suggestions-row">
        ${chips
          .map(
            (chip) => `
              <button type="button" class="chat-suggestion-chip" data-suggestion="${chip.replace(/"/g, "&quot;")}">
                ${chip}
              </button>
            `,
          )
          .join("")}
      </div>
    `;

    suggestions.querySelectorAll("[data-suggestion]").forEach((button) => {
      button.addEventListener("click", () => {
        messageInput.value = button.dataset.suggestion || "";
        sendMessage();
      });
    });
  };

  const addMessage = (text, sender) => {
    const msg = document.createElement("div");
    msg.className = `chat-message ${sender}`;
    msg.textContent = text;
    body.appendChild(msg);
    body.scrollTop = body.scrollHeight;
  };

  // Toggle open/close
  toggle.addEventListener("click", () => {
    chatbot.classList.toggle("closed");
    chatbot.classList.toggle("open");

    if (chatbot.classList.contains("open")) {
      toggle.style.display = "none";
      header.style.display = "flex";
      body.style.display = "flex";
      suggestions.style.display = "block";
      input.style.display = "flex";
      messageInput.focus();

      // Welcome message
      if (body.children.length === 0) {
        addMessage("Hello! Welcome to NATURE MART grocery store. 👋", "bot");
        addMessage("How can I help you today?", "bot");
        renderSuggestions();
      }
    }
  });

  // Close button
  closeBtn.addEventListener("click", () => {
    chatbot.classList.add("closed");
    chatbot.classList.remove("open");
    toggle.style.display = "flex";
    header.style.display = "none";
    body.style.display = "none";
    suggestions.style.display = "none";
    input.style.display = "none";
  });

  // Send message
  const sendMessage = () => {
    const text = messageInput.value.trim();
    if (!text) return;

    addMessage(text, "user");
    messageInput.value = "";

    // Simulate typing...
    setTimeout(() => {
      const reply = findAnswer(text);
      addMessage(reply, "bot");
      renderSuggestions(text);
    }, 300);
  };

  sendBtn.addEventListener("click", sendMessage);
  messageInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
  });
};

// Initialize when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initChatbot);
} else {
  initChatbot();
}
