const API_BASE = window.APP_CONFIG?.API_BASE_URL || "http://localhost:5000/api";

const state = {
  user: JSON.parse(localStorage.getItem("gc_user") || "null"),
  wishlist: JSON.parse(localStorage.getItem("gc_wishlist") || "[]"),
};

const THEME_STORAGE_KEY = "gc_theme";

const getSavedTheme = () => {
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  return stored === "dark" ? "dark" : "light";
};

const applyTheme = (theme) => {
  document.documentElement.setAttribute("data-theme", theme);
};

const updateThemeToggleLabel = () => {
  const toggle = qs("#theme-toggle");
  if (!toggle) return;
  const isDark = document.documentElement.dataset.theme === "dark";
  toggle.textContent = isDark ? "Light" : "Dark";
  toggle.setAttribute("aria-pressed", String(isDark));
};

const NAV_MENU = [];

const chatReplies = {
  hello: "Namaste! How can I help you today?",
  order: "Track your order from the Dashboard page after login.",
  payment: "We support Razorpay and Cash on Delivery.",
  location: "Store location map is available at the bottom of the Home page.",
  default:
    "I can help with login, orders, payments, products, and delivery details.",
};

const qs = (selector) => document.querySelector(selector);

const qsAll = (selector) => Array.from(document.querySelectorAll(selector));

const formatINR = (value) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
    value,
  );

const showMessage = (target, text, type = "error") => {
  if (!target) return;
  target.innerHTML = `<div class="message ${type}">${text}</div>`;
};

const showToast = (text, type = "success") => {
  let root = document.getElementById("toast-root");
  if (!root) {
    root = document.createElement("div");
    root.id = "toast-root";
    document.body.appendChild(root);
  }

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = text;
  root.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add("show");
  });

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 220);
  }, 2500);
};

window.showToast = showToast;

const saveUser = (payload) => {
  state.user = payload;
  localStorage.setItem("gc_user", JSON.stringify(payload));
};

const logout = () => {
  localStorage.removeItem("gc_user");
  state.user = null;
  window.location.href = "index.html";
};

const toggleWishlist = (productId) => {
  const exists = state.wishlist.includes(productId);
  state.wishlist = exists
    ? state.wishlist.filter((id) => id !== productId)
    : [...state.wishlist, productId];

  localStorage.setItem("gc_wishlist", JSON.stringify(state.wishlist));
};

const goBack = (fallbackUrl = "index.html") => {
  const referrer = document.referrer || "";
  const canUseReferrer = (() => {
    if (!referrer) return false;
    try {
      return new URL(referrer).origin === window.location.origin;
    } catch {
      return false;
    }
  })();

  if (window.history.length > 1) {
    window.history.back();
    return;
  }

  if (canUseReferrer) {
    window.location.href = referrer;
    return;
  }

  window.location.href = fallbackUrl;
};

window.goBack = goBack;

const authHeader = () => {
  if (!state.user?.token) return {};
  return { Authorization: `Bearer ${state.user.token}` };
};

const api = async (path, options = {}) => {
  const { timeoutMs = 12000, headers = {}, ...fetchOptions } = options;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...authHeader(),
        ...headers,
      },
      signal: controller.signal,
      ...fetchOptions,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message = data.message || "Request failed";

      // If token is invalid/expired, clear local session and force re-login.
      if (
        response.status === 401 &&
        /invalid token|expired token|jwt|unauthorized/i.test(message)
      ) {
        localStorage.removeItem("gc_user");
        state.user = null;
        if (!window.location.pathname.endsWith("login.html")) {
          window.location.href = "login.html?reason=session-expired";
        }
        throw new Error("Session expired. Please login again.");
      }

      throw new Error(message);
    }

    return data;
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error("Request timed out. Please try again.");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
};

const renderNav = async () => {
  const nav = qs("#dynamic-nav");
  if (!nav) return;

  let cartCount = Number(localStorage.getItem("gc_cart_count") || 0);
  if (state.user?.token) {
    try {
      const cart = await api("/cart", { timeoutMs: 4000 });
      cartCount = (cart.items || []).reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0,
      );
      localStorage.setItem("gc_cart_count", String(cartCount));
    } catch {
      // Keep the last known cart count when cart API is unavailable.
    }
  }

  const utilityLinks = state.user
    ? [
        '<a href="index.html">Home</a>',
        '<a href="orders.html">Order</a>',
        '<a href="help.html">Help</a>',
        '<a href="dashboard.html">Profile</a>',
        state.user.role === "admin" ? '<a href="admin.html">Admin</a>' : "",
      ]
        .filter(Boolean)
        .join("")
    : '<a href="index.html">Home</a><a href="help.html">Help</a><a href="login.html">Sign / Register</a>';

  nav.innerHTML = `
    <div class="nav-shell">
      <div class="nav-primary-links" aria-label="Store sections">
        ${NAV_MENU.map(
          (menu) =>
            `<a href="index.html" class="primary-link">${menu.label}</a>`,
        ).join("")}
      </div>
      <div class="utility-links">
        ${utilityLinks}
        <button type="button" class="theme-toggle" id="theme-toggle" aria-label="Toggle dark mode" aria-pressed="false"></button>
        <a href="dashboard.html" class="icon-link" aria-label="Wishlist">
          <span>♡</span>
          <span class="count-badge">${state.wishlist.length}</span>
        </a>
        <a href="cart.html" class="icon-link" aria-label="Cart">
          <span>🛒</span>
          <span class="count-badge">${cartCount}</span>
        </a>
        ${
          state.user
            ? `
        <div class="user-account">
          <button class="account-toggle" title="Account Menu">👤</button>
          <div class="account-menu" style="display: none;">
            <div class="account-header">
              <strong>${state.user.name || "User"}</strong>
              <span>${state.user.email}</span>
            </div>
            <a href="orders.html" class="menu-item">Order</a>
            <a href="dashboard.html" class="menu-item">My Orders</a>
            <a href="dashboard.html" class="menu-item">Wishlist</a>
            <a href="#" id="logout-link" class="menu-item">Sign Out</a>
          </div>
        </div>`
            : ""
        }
      </div>
    </div>
  `;

  // Handle account menu toggle
  const accountToggle = qs(".account-toggle");
  const accountMenu = qs(".account-menu");
  if (accountToggle) {
    accountToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      accountMenu.style.display =
        accountMenu.style.display === "none" ? "block" : "none";
    });

    document.addEventListener("click", () => {
      accountMenu.style.display = "none";
    });
  }

  const logoutLink = qs("#logout-link");
  if (logoutLink) {
    logoutLink.addEventListener("click", (event) => {
      event.preventDefault();
      logout();
    });
  }

  const themeToggle = qs("#theme-toggle");
  if (themeToggle) {
    updateThemeToggleLabel();
    themeToggle.addEventListener("click", () => {
      const nextTheme =
        document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      applyTheme(nextTheme);
      updateThemeToggleLabel();
    });
  }
};

const mountChatbot = () => {
  const mount = qs("#chatbot-mount");
  if (!mount) return;

  mount.innerHTML = `
    <div class="chatbot">
      <header>NATURE MART Help Bot</header>
      <div class="chat-body" id="chat-body">
        <p><strong>Bot:</strong> Welcome to NATURE MART. Ask me about orders, payment, or products.</p>
      </div>
      <div class="chat-input">
        <input id="chat-input" type="text" placeholder="Ask a question..." />
        <button id="chat-send" type="button">Send</button>
      </div>
    </div>
  `;

  const chatBody = qs("#chat-body");
  const chatInput = qs("#chat-input");
  const chatSend = qs("#chat-send");

  const send = () => {
    const text = (chatInput.value || "").trim();
    if (!text) return;

    const key = Object.keys(chatReplies).find((entry) =>
      text.toLowerCase().includes(entry),
    );
    const response = chatReplies[key] || chatReplies.default;

    chatBody.innerHTML += `<p><strong>You:</strong> ${text}</p>`;
    chatBody.innerHTML += `<p><strong>Bot:</strong> ${response}</p>`;
    chatBody.scrollTop = chatBody.scrollHeight;
    chatInput.value = "";
  };

  chatSend.addEventListener("click", send);
  chatInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") send();
  });
};

const initBackNavigation = () => {
  const page = document.body?.dataset?.page;
  if (!page || page === "home" || page === "product") return;

  const main = qs(".app-main");
  if (!main || qs(".back-nav")) return;

  const labels = {
    cart: "Back to shopping",
    checkout: "Back to cart",
    dashboard: "Back to dashboard",
    admin: "Back to admin",
    "manage-products": "Back to admin",
    "manage-orders": "Back to admin",
    login: "Back to home",
  };

  const backNav = document.createElement("div");
  backNav.className = "back-nav";
  backNav.innerHTML = `
    <button type="button" class="back-button" aria-label="Go back">
      <span class="back-icon">←</span>
      <span>${labels[page] || "Back"}</span>
    </button>
  `;

  const backButton = backNav.querySelector("button");
  backButton.addEventListener("click", () => {
    const fallbackByPage = {
      cart: "index.html",
      checkout: "cart.html",
      dashboard: "index.html",
      admin: "index.html",
      "manage-products": "admin.html",
      "manage-orders": "admin.html",
      login: "index.html",
    };

    goBack(fallbackByPage[page] || "index.html");
  });

  main.prepend(backNav);
};

const requireAuth = () => {
  if (!state.user) {
    window.location.href = "login.html";
    return false;
  }
  return true;
};

const requireAdmin = () => {
  if (!requireAuth()) return false;
  if (state.user.role !== "admin") {
    alert("Admin access required");
    window.location.href = "index.html";
    return false;
  }
  return true;
};

const initAdminSessionGuard = () => {
  if (!state.user || state.user.role !== "admin") return;

  const IDLE_LIMIT_MS = 15 * 60 * 1000;
  const LAST_ACTIVE_KEY = "gc_admin_last_active";
  let warned = false;

  const updateActivity = () => {
    localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
    warned = false;
  };

  ["click", "keydown", "mousemove", "scroll", "touchstart"].forEach((evt) => {
    window.addEventListener(evt, updateActivity, { passive: true });
  });

  updateActivity();

  setInterval(() => {
    const lastActive = Number(
      localStorage.getItem(LAST_ACTIVE_KEY) || Date.now(),
    );
    const idleTime = Date.now() - lastActive;

    if (!warned && idleTime > IDLE_LIMIT_MS - 60 * 1000 && window.showToast) {
      warned = true;
      window.showToast("Admin session expiring in 1 minute", "error");
    }

    if (idleTime > IDLE_LIMIT_MS) {
      if (window.showToast) {
        window.showToast("Session expired due to inactivity", "error");
      }
      logout();
    }
  }, 15000);
};

const initNavbarScrollState = () => {
  const nav = qs(".navbar");
  if (!nav) return;

  const onScroll = () => {
    nav.classList.toggle("scrolled", window.scrollY > 8);
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
};

const initScrollReveal = () => {
  const targets = document.querySelectorAll(
    ".app-main > section, .panel, .popular-categories-grid article, .produce-tile",
  );
  if (!targets.length) return;

  targets.forEach((item) => item.classList.add("fade-in-section"));

  const observer = new IntersectionObserver(
    (entries, io) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");
        io.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
  );

  targets.forEach((item) => observer.observe(item));
};

applyTheme(getSavedTheme());
renderNav();
initBackNavigation();
mountChatbot();
initAdminSessionGuard();
initNavbarScrollState();
initScrollReveal();
