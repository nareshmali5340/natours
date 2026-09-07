const page = document.body.dataset.page;

const renderStars = (rating = 0) => {
  const filled = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  return `
    <span class="stars" aria-label="${filled} out of 5 stars">
      ${"★".repeat(filled)}${"☆".repeat(5 - filled)}
    </span>
  `;
};

const buildProductFallbackImage = (product, variantSeed = 0) => {
  const name = String(product?.name || "Product").trim();
  const category = String(product?.category || "Grocery").trim();
  const label = `${name.slice(0, 26)}${name.length > 26 ? "..." : ""}`;
  const palette = [
    ["#0f766e", "#5eead4"],
    ["#b45309", "#fcd34d"],
    ["#1d4ed8", "#93c5fd"],
    ["#be123c", "#fda4af"],
    ["#166534", "#86efac"],
    ["#7c3aed", "#c4b5fd"],
  ];

  const hashSource = `${name}|${category}|${variantSeed}`;
  const hash = Array.from(hashSource).reduce(
    (acc, char) => acc + char.charCodeAt(0),
    0,
  );
  const [fromColor, toColor] = palette[hash % palette.length];

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="900" height="720" viewBox="0 0 900 720">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${fromColor}"/>
          <stop offset="100%" stop-color="${toColor}"/>
        </linearGradient>
      </defs>
      <rect width="900" height="720" fill="url(#g)"/>
      <circle cx="760" cy="130" r="110" fill="rgba(255,255,255,0.16)"/>
      <circle cx="130" cy="610" r="90" fill="rgba(255,255,255,0.14)"/>
      <text x="60" y="560" fill="#ffffff" font-family="Poppins, Arial, sans-serif" font-size="50" font-weight="700">${label}</text>
      <text x="60" y="620" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="32" opacity="0.9">${category}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const IMAGE_BLOCKLIST_PATTERN =
  /cat|kitten|via\.placeholder|placekitten|dummyimage|picsum|unsplash/i;

const CATEGORY_IMAGE_QUERIES = {
  fruits: "fresh fruits grocery market",
  vegetables: "fresh vegetables grocery market",
  location: "grocery store location storefront",
  healthcare: "healthcare personal care products shelf",
  dairy: "milk yogurt dairy products grocery",
  snacks: "healthy snacks grocery shelf",
  beverages: "juice tea coffee grocery items",
  staples: "rice pulses flour spices grocery",
  homecare: "home care cleaning products grocery",
  general: "real grocery items supermarket",
};

const CATEGORY_IMAGE_ASSETS = {
  fruits: "assets/images/fruits.svg",
  vegetables: "assets/images/vegetables.svg",
  location: "assets/images/location.svg",
  healthcare: "assets/images/healthcare.svg",
  dairy: "assets/images/healthcare.svg",
  snacks: "assets/images/fruits.svg",
  beverages: "assets/images/location.svg",
  staples: "assets/images/vegetables.svg",
  homecare: "assets/images/healthcare.svg",
  general: "assets/images/fruits.svg",
};

const getStableSeed = (value) =>
  Array.from(String(value || "grocery")).reduce(
    (acc, char) => acc + char.charCodeAt(0),
    0,
  );

const detectImageType = (seedText = "") => {
  const text = String(seedText || "").toLowerCase();

  if (/fruit|fruits|apple|banana|kiwi|orange|mango|pomegranate/.test(text)) {
    return "fruits";
  }

  if (
    /vegetable|vegetables|tomato|potato|onion|carrot|leafy|produce/.test(text)
  ) {
    return "vegetables";
  }

  if (/location|store|shop|address|map/.test(text)) {
    return "location";
  }

  if (
    /health|healthcare|personal care|wellness|pharmacy|hygiene|beauty/.test(
      text,
    )
  ) {
    return "healthcare";
  }

  if (/dairy|milk|curd|paneer|butter|yogurt/.test(text)) {
    return "dairy";
  }

  if (/snack|cookies|chips|biscuits|nuts/.test(text)) {
    return "snacks";
  }

  if (/beverage|tea|coffee|juice|drink/.test(text)) {
    return "beverages";
  }

  if (/staple|spice|atta|flour|rice|dal|pulse/.test(text)) {
    return "staples";
  }

  if (/home care|cleaner|detergent|dishwash/.test(text)) {
    return "homecare";
  }

  return "general";
};

const buildRealGroceryImage = (seedText = "grocery") => {
  const imageType = detectImageType(seedText);
  return CATEGORY_IMAGE_ASSETS[imageType] || CATEGORY_IMAGE_ASSETS.general;
};

const resolveShowcaseImage = (imageUrl, seedText = "grocery") => {
  const url = String(imageUrl || "").trim();
  if (!url || IMAGE_BLOCKLIST_PATTERN.test(url)) {
    return buildRealGroceryImage(seedText);
  }
  return url;
};

const resolveProductImageAt = (product, index = 0) => {
  const sources = Array.isArray(product?.images)
    ? product.images
    : product?.image
      ? [product.image]
      : [];
  const source = sources[index] || sources[0] || "";
  const imageUrl = String(source || "").trim();

  if (!imageUrl || IMAGE_BLOCKLIST_PATTERN.test(imageUrl)) {
    return buildProductFallbackImage(product, index);
  }

  return imageUrl;
};

const resolveProductImage = (product) => resolveProductImageAt(product, 0);

const resolveProductImages = (product, minCount = 1) => {
  const sourceCount = Array.isArray(product?.images)
    ? product.images.length
    : 0;
  const count = Math.max(minCount, sourceCount || 1);
  return Array.from({ length: count }, (_, index) =>
    resolveProductImageAt(product, index),
  );
};

const renderQtyControl = (productId, defaultQty = 1) => `
  <div class="qty-stepper" data-qty-stepper="${productId}">
    <button type="button" class="qty-btn" data-qty-dec="${productId}">−</button>
    <input type="number" min="1" value="${defaultQty}" data-qty-value="${productId}" />
    <button type="button" class="qty-btn" data-qty-inc="${productId}">+</button>
  </div>
`;
const renderReviewItems = (reviews, product) => {
  const defaultReviews = [
    {
      user: { name: "Demo Reviewer 1" },
      rating: 5,
      comment: `${product.name}: Great quality and very good packaging.`,
    },
    {
      user: { name: "Demo Reviewer 2" },
      rating: 4,
      comment: `${product.name}: Fresh product and value for money.`,
    },
  ];

  const entries = reviews.length ? reviews : defaultReviews;

  return entries
    .map(
      (review) =>
        `<p><strong>${review.user?.name || "User"}</strong> (${review.rating}/5): ${review.comment}</p>`,
    )
    .join("");
};

const ORDER_RECEIPT_KEY = "gc_last_order_receipt";
const ORDER_RECEIPTS_KEY = "gc_order_receipts";
const CART_COUPON_KEY = "gc_cart_coupon";

const safeParseJSON = (value, fallback) => {
  try {
    const parsed = JSON.parse(value);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
};

const getStoredReceipts = () => {
  const receipts = safeParseJSON(localStorage.getItem(ORDER_RECEIPTS_KEY), []);
  return Array.isArray(receipts) ? receipts : [];
};

const getStoredReceiptById = (orderId) => {
  if (!orderId) return null;

  const lastReceipt = safeParseJSON(
    localStorage.getItem(ORDER_RECEIPT_KEY),
    null,
  );
  if (lastReceipt && String(lastReceipt.orderId) === String(orderId)) {
    return lastReceipt;
  }

  const receipts = getStoredReceipts();
  return (
    receipts.find((entry) => String(entry?.orderId) === String(orderId)) || null
  );
};

const saveOrderReceipt = (receipt) => {
  if (!receipt?.orderId) return;

  localStorage.setItem(ORDER_RECEIPT_KEY, JSON.stringify(receipt));

  const receipts = getStoredReceipts().filter(
    (entry) => String(entry?.orderId) !== String(receipt.orderId),
  );
  receipts.unshift(receipt);
  localStorage.setItem(
    ORDER_RECEIPTS_KEY,
    JSON.stringify(receipts.slice(0, 20)),
  );
};

const readStoredCartCoupon = () => {
  const coupon = safeParseJSON(localStorage.getItem(CART_COUPON_KEY), null);
  if (!coupon?.code) return null;

  return {
    code: String(coupon.code || "")
      .trim()
      .toUpperCase(),
    discountAmount: Number(coupon.discountAmount || 0),
    description: String(coupon.description || ""),
  };
};

const saveStoredCartCoupon = (coupon) => {
  if (!coupon?.code) {
    localStorage.removeItem(CART_COUPON_KEY);
    return;
  }

  localStorage.setItem(
    CART_COUPON_KEY,
    JSON.stringify({
      code: String(coupon.code || "")
        .trim()
        .toUpperCase(),
      discountAmount: Number(coupon.discountAmount || 0),
      description: String(coupon.description || ""),
    }),
  );
};

const clearStoredCartCoupon = () => {
  localStorage.removeItem(CART_COUPON_KEY);
};

const toReceiptFromOrder = (order) => {
  if (!order?._id) return null;

  const items = (order.orderItems || []).map((item) => ({
    name: item.name || item.product?.name || "Item",
    price: Number(item.price || item.product?.price || 0),
    quantity: Number(item.quantity || 1),
    size: item.size || item.product?.size || "",
  }));
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  );
  const shippingCharge = subtotal >= 500 ? 0 : 30;
  const gstAmount = subtotal * 0.05;
  const computedGrandTotal = subtotal + shippingCharge + gstAmount;

  return {
    orderId: order._id,
    status: order.status || "Placed",
    paymentMethod: order.paymentMethod || "N/A",
    createdAt: order.createdAt || new Date().toISOString(),
    paymentStatus: order.paymentStatus || "pending",
    paymentId: order.razorpayPaymentId || "N/A",
    estimatedDelivery: getEstimatedDeliveryText(
      order.createdAt || new Date().toISOString(),
    ),
    shippingAddress: order.shippingAddress || null,
    subtotal: Number(order.subtotal ?? subtotal),
    shippingCharge: Number(order.shippingCharge ?? shippingCharge),
    gstAmount: Number(order.gstAmount ?? gstAmount),
    discountAmount: Number(order.discountAmount || 0),
    couponCode: String(order.couponCode || ""),
    grandTotal: Number(order.totalPrice || computedGrandTotal),
    items,
  };
};

const getDisplayOrderId = (orderId) => {
  const raw = String(orderId || "").trim();
  if (!raw) return `GC-${Date.now().toString().slice(-8)}`;
  return `GC-${raw.slice(-8).toUpperCase()}`;
};

const getEstimatedDeliveryText = (createdAt) => {
  const base = createdAt ? new Date(createdAt) : new Date();
  const start = new Date(base);
  const end = new Date(base);
  start.setDate(start.getDate() + 2);
  end.setDate(end.getDate() + 3);

  return `${start.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  })} - ${end.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  })} (2-3 days)`;
};

const renderFlowTracker = (activeStep = 0, subtitle = "") => {
  const steps = [
    { label: "Order", href: "order-confirmation.html" },
    { label: "Cart", href: "cart.html" },
    { label: "Payment", href: "checkout.html" },
  ];
  const currentIndex = Math.max(
    0,
    Math.min(steps.length - 1, Number(activeStep) || 0),
  );

  return `
    <section class="flow-tracker panel">
      <div class="flow-tracker-head">
        <div>
          <p class="flow-tracker-kicker">Order Flow</p>
          <h2>Checkout Progress</h2>
        </div>
        ${subtitle ? `<p class="flow-tracker-subtitle">${subtitle}</p>` : ""}
      </div>
      <div class="flow-tracker-steps" role="list" aria-label="Checkout progress">
        ${steps
          .map((step, index) => {
            const state =
              index < currentIndex
                ? "completed"
                : index === currentIndex
                  ? "active"
                  : "pending";
            return `
              <a class="flow-tracker-step ${state}" href="${step.href}" role="listitem" aria-current="${index === currentIndex ? "step" : "false"}">
                <span class="flow-tracker-step-index">${index + 1}</span>
                <span class="flow-tracker-step-label">${step.label}</span>
              </a>
            `;
          })
          .join("")}
      </div>
    </section>
  `;
};

const defaultQuantityOptions = ["100gm", "250gm", "500gm", "1kg"];

const getReceiptFromQuery = (orderId) => {
  if (!orderId) return null;
  return getStoredReceiptById(orderId);
};

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatItemDisplayName = (item) => {
  const name = String(item?.name || item?.product?.name || "Item");
  const size = String(item?.size || item?.variant || "").trim();
  return size ? `${name} (${size})` : name;
};

const normalizeReceiptForInvoice = (receipt) => {
  const items = (receipt?.items || []).map((item) => ({
    name: item?.name || item?.product?.name || "Item",
    price: Number(item?.price || item?.product?.price || 0),
    quantity: Number(item?.quantity || 1),
    size: item?.size || item?.product?.size || "",
  }));

  const computedSubtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  );
  const subtotal =
    typeof receipt?.subtotal === "number"
      ? Number(receipt.subtotal || 0)
      : computedSubtotal;
  const discountAmount =
    typeof receipt?.discountAmount === "number"
      ? Number(receipt.discountAmount || 0)
      : 0;
  const shippingCharge =
    typeof receipt?.shippingCharge === "number"
      ? receipt.shippingCharge
      : subtotal >= 500
        ? 0
        : 30;
  const gstAmount =
    typeof receipt?.gstAmount === "number"
      ? receipt.gstAmount
      : Math.max(0, (subtotal - discountAmount) * 0.05);
  const grandTotal =
    typeof receipt?.grandTotal === "number"
      ? receipt.grandTotal
      : subtotal - discountAmount + shippingCharge + gstAmount;

  return {
    ...receipt,
    orderId: receipt?.orderId || `ORDER-${Date.now()}`,
    status: receipt?.status || "Placed",
    paymentMethod: receipt?.paymentMethod || "N/A",
    paymentStatus: receipt?.paymentStatus || "pending",
    paymentId: receipt?.paymentId || "N/A",
    createdAt: receipt?.createdAt || new Date().toISOString(),
    estimatedDelivery:
      receipt?.estimatedDelivery ||
      getEstimatedDeliveryText(receipt?.createdAt || new Date().toISOString()),
    shippingAddress: receipt?.shippingAddress || null,
    subtotal,
    shippingCharge,
    gstAmount,
    discountAmount,
    couponCode: String(receipt?.couponCode || ""),
    grandTotal,
    items,
  };
};

const formatShippingAddress = (shippingAddress) => {
  if (!shippingAddress) return "N/A";

  const segments = [
    shippingAddress.fullName,
    shippingAddress.phone,
    shippingAddress.addressLine,
    shippingAddress.city,
    shippingAddress.state,
    shippingAddress.pincode,
  ].filter(Boolean);

  return segments.length ? segments.join(", ") : "N/A";
};

const getShippingAddressLines = (shippingAddress) => {
  if (!shippingAddress) return [];

  const line1 = [shippingAddress.fullName, shippingAddress.phone]
    .filter(Boolean)
    .join(" | ");
  const line2 = shippingAddress.addressLine || "";
  const line3 = [
    shippingAddress.city,
    shippingAddress.state,
    shippingAddress.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  return [line1, line2, line3].filter(Boolean);
};

const formatInvoiceAmount = (value) => {
  const amount = Number(value || 0);
  return `INR ${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const loadScriptOnce = (src, id) =>
  new Promise((resolve, reject) => {
    if (id && document.getElementById(id)) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    if (id) script.id = id;
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
    document.head.appendChild(script);
  });

const ensurePdfLibraries = async () => {
  const hasJsPdf = Boolean(window.jspdf?.jsPDF);
  const hasAutoTable = Boolean(window.jspdf?.jsPDF?.API?.autoTable);

  if (!hasJsPdf) {
    await loadScriptOnce(
      "https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js",
      "gc-jspdf-lib",
    );
  }

  if (!window.jspdf?.jsPDF) {
    throw new Error("Unable to initialize PDF library");
  }

  if (!hasAutoTable) {
    await loadScriptOnce(
      "https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js",
      "gc-jspdf-autotable-lib",
    );
  }
};

const getInvoiceHtml = (receipt) => {
  const normalized = normalizeReceiptForInvoice(receipt);
  const customerAddress = formatShippingAddress(normalized.shippingAddress);
  const rows = (normalized.items || [])
    .map(
      (item) => `
        <tr>
          <td>${escapeHtml(formatItemDisplayName(item))}</td>
          <td style="text-align:center;">${Number(item.quantity || 1)}</td>
          <td style="text-align:right;">${formatInvoiceAmount(item.price || 0)}</td>
          <td style="text-align:right;">${formatInvoiceAmount((item.price || 0) * (item.quantity || 1))}</td>
        </tr>
      `,
    )
    .join("");

  return `
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>Invoice ${escapeHtml(getDisplayOrderId(normalized.orderId))}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 24px; color: #1f2937; }
          .head { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:16px; }
          .address-grid { display:grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 10px; }
          .address-box { border:1px solid #d1d5db; border-radius:8px; padding:10px; }
          h1 { margin:0; font-size:20px; }
          h3 { margin:0 0 8px; font-size:14px; }
          p { margin:4px 0; }
          table { width:100%; border-collapse:collapse; margin-top:14px; }
          th, td { border:1px solid #d1d5db; padding:8px; font-size:13px; }
          th { background:#f3f4f6; text-align:left; }
          .totals { margin-top:14px; margin-left:auto; width:320px; }
          .totals p { display:flex; justify-content:space-between; }
          .grand { font-size:16px; font-weight:700; border-top:1px solid #d1d5db; padding-top:8px; }
          .note { margin-top:16px; color:#4b5563; font-size:12px; }
        </style>
      </head>
      <body>
        <div class="head">
          <div>
            <h1>NATURE MART - TAX INVOICE</h1>
            <p><strong>Order ID:</strong> ${escapeHtml(getDisplayOrderId(normalized.orderId))}</p>
            <p><strong>Order Status:</strong> ${escapeHtml(normalized.status)}</p>
            <p><strong>Expected Delivery:</strong> ${escapeHtml(normalized.estimatedDelivery)}</p>
            ${normalized.couponCode ? `<p><strong>Coupon:</strong> ${escapeHtml(normalized.couponCode)}</p>` : ""}
          </div>
          <div>
            <p><strong>Date:</strong> ${new Date(normalized.createdAt).toLocaleString()}</p>
            <p><strong>Payment Method:</strong> ${escapeHtml(normalized.paymentMethod)}</p>
            <p><strong>Payment Status:</strong> ${escapeHtml(normalized.paymentStatus)}</p>
            <p><strong>Payment ID:</strong> ${escapeHtml(normalized.paymentId)}</p>
          </div>
        </div>

        <div class="address-grid">
          <div class="address-box">
            <h3>Seller Address</h3>
            <p>NATURE MART</p>
            <p>Main Market Road, Jaipur, Rajasthan</p>
            <p>India - 302001</p>
          </div>
          <div class="address-box">
            <h3>Billing / Shipping Address</h3>
            <p>${escapeHtml(customerAddress)}</p>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th style="text-align:center;">Qty</th>
              <th style="text-align:right;">Price</th>
              <th style="text-align:right;">Amount</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>

        <div class="totals">
          <p><span>Subtotal</span><strong>${formatInvoiceAmount(normalized.subtotal)}</strong></p>
          ${normalized.discountAmount ? `<p><span>Discount</span><strong>- ${formatInvoiceAmount(normalized.discountAmount)}</strong></p>` : ""}
          <p><span>Shipping</span><strong>${normalized.shippingCharge ? formatInvoiceAmount(normalized.shippingCharge) : "Free"}</strong></p>
          <p><span>GST (5%)</span><strong>${formatInvoiceAmount(normalized.gstAmount)}</strong></p>
          <p class="grand"><span>Grand Total</span><strong>${formatInvoiceAmount(normalized.grandTotal)}</strong></p>
        </div>

        <p class="note">Tip: In print dialog, choose Destination as Save as PDF to download invoice.</p>
      </body>
    </html>
  `;
};

const downloadOrderBill = async (receipt) => {
  if (!receipt) return;

  const normalized = normalizeReceiptForInvoice(receipt);

  try {
    await ensurePdfLibraries();

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const rightX = pageWidth - 56;
    const sellerAddressLines = [
      "NATURE MART",
      "Main Market Road, Jaipur, Rajasthan",
      "India - 302001",
    ];
    const customerAddressLines = getShippingAddressLines(
      normalized.shippingAddress,
    );
    const customerLinesForDoc = customerAddressLines.length
      ? customerAddressLines
      : ["Address not available"];

    doc.setFontSize(16);
    doc.text("NATURE MART - TAX INVOICE", 40, 46);

    doc.setFontSize(11);
    doc.text(`Order ID: ${getDisplayOrderId(normalized.orderId)}`, 40, 72);
    doc.text(`Order Status: ${normalized.status}`, 40, 88);
    doc.text(`Expected Delivery: ${normalized.estimatedDelivery}`, 40, 104);
    if (normalized.couponCode) {
      doc.text(`Coupon: ${normalized.couponCode}`, 40, 120);
    }

    doc.text(
      `Date: ${new Date(normalized.createdAt).toLocaleString("en-IN")}`,
      rightX,
      72,
      { align: "right" },
    );
    doc.text(`Payment Method: ${normalized.paymentMethod}`, rightX, 88, {
      align: "right",
    });
    doc.text(`Payment Status: ${normalized.paymentStatus}`, rightX, 104, {
      align: "right",
    });
    doc.text(`Payment ID: ${normalized.paymentId || "N/A"}`, rightX, 120, {
      align: "right",
    });

    doc.setFontSize(11);
    doc.text("Seller Address", 40, 148);
    doc.text(sellerAddressLines, 40, 166);
    doc.text("Billing / Shipping Address", 320, 148);
    doc.text(customerLinesForDoc, 320, 166);

    const sellerBottomY = 166 + sellerAddressLines.length * 14;
    const customerBottomY = 166 + customerLinesForDoc.length * 14;
    const tableStartY = Math.max(sellerBottomY, customerBottomY) + 18;

    const tableRows = (normalized.items || []).map((item) => [
      formatItemDisplayName(item),
      String(Number(item.quantity || 1)),
      formatInvoiceAmount(item.price || 0),
      formatInvoiceAmount((item.price || 0) * (item.quantity || 1)),
    ]);

    doc.autoTable({
      startY: tableStartY,
      head: [["Item", "Qty", "Price", "Amount"]],
      body: tableRows,
      theme: "grid",
      styles: { fontSize: 10, cellPadding: 6 },
      headStyles: { fillColor: [22, 163, 74] },
      columnStyles: {
        1: { halign: "center", cellWidth: 58 },
        2: { halign: "right", cellWidth: 100 },
        3: { halign: "right", cellWidth: 120 },
      },
    });

    const finalY = doc.lastAutoTable?.finalY || 220;
    const totalYStart = finalY + 22;

    doc.setFontSize(11);
    doc.text(
      `Subtotal: ${formatInvoiceAmount(normalized.subtotal)}`,
      rightX,
      totalYStart,
      {
        align: "right",
      },
    );
    doc.text(
      normalized.discountAmount
        ? `Discount: - ${formatInvoiceAmount(normalized.discountAmount)}`
        : "",
      rightX,
      totalYStart + 16,
      {
        align: "right",
      },
    );
    doc.text(
      `Shipping: ${normalized.shippingCharge ? formatInvoiceAmount(normalized.shippingCharge) : "Free"}`,
      rightX,
      totalYStart + (normalized.discountAmount ? 32 : 16),
      { align: "right" },
    );
    doc.text(
      `GST (5%): ${formatInvoiceAmount(normalized.gstAmount)}`,
      rightX,
      totalYStart + (normalized.discountAmount ? 48 : 32),
      {
        align: "right",
      },
    );

    doc.setFontSize(13);
    doc.text(
      `Grand Total: ${formatInvoiceAmount(normalized.grandTotal)}`,
      rightX,
      totalYStart + (normalized.discountAmount ? 70 : 54),
      {
        align: "right",
      },
    );

    const fileName = `invoice-${getDisplayOrderId(normalized.orderId)}.pdf`
      .replace(/\s+/g, "-")
      .replace(/[^a-zA-Z0-9._-]/g, "");
    doc.save(fileName);

    if (window.showToast) {
      window.showToast("Invoice PDF downloaded", "success");
    }
    return;
  } catch {
    if (window.showToast) {
      window.showToast(
        "Auto PDF unavailable, opening print view as fallback",
        "error",
      );
    }
  }

  const printWindow = window.open(
    "",
    "_blank",
    "noopener,noreferrer,width=980,height=760",
  );

  if (!printWindow) {
    if (window.showToast) {
      window.showToast("Allow popups to download invoice as PDF", "error");
    }
    return;
  }

  printWindow.document.open();
  printWindow.document.write(getInvoiceHtml(receipt));
  printWindow.document.close();
  printWindow.focus();

  setTimeout(() => {
    printWindow.print();
  }, 350);
};

const renderOrderSuccessPanel = async () => {
  if (page !== "home" && page !== "orders") return;

  const params = new URLSearchParams(window.location.search);
  const successOrderId = (params.get("orderSuccess") || "").trim();
  if (!successOrderId) return;

  let receipt = getStoredReceiptById(successOrderId);

  if (!receipt && isAuthenticated()) {
    try {
      const myOrders = await api("/orders/my");
      const matchingOrder = (myOrders || []).find(
        (order) => String(order?._id) === String(successOrderId),
      );
      receipt = toReceiptFromOrder(matchingOrder);
      if (receipt) saveOrderReceipt(receipt);
    } catch {
      receipt = null;
    }
  }

  if (!receipt) return;

  const main = document.querySelector(".app-main");
  if (!main) return;

  const panel = document.createElement("section");
  panel.className = "panel order-success-panel";
  const displayOrderId = getDisplayOrderId(receipt.orderId);
  const deliveryEta = getEstimatedDeliveryText(receipt.createdAt);
  const statusFlow = ["Ordered", "Shipped", "Delivered"];
  const normalizeStatus = (status) => {
    const value = String(status || "Placed").toLowerCase();
    if (value === "ordered" || value === "placed") return "Ordered";
    if (value === "processing") return "Shipped";
    if (value === "shipped") return "Shipped";
    if (value === "delivered") return "Delivered";
    return "Ordered";
  };
  const activeStatus = normalizeStatus(receipt.status);
  const activeStatusIndex = Math.max(0, statusFlow.indexOf(activeStatus));
  const firstItemLabel =
    receipt.items?.[0]?.name || "Your grocery items are being prepared";

  panel.innerHTML = `
    <div class="order-success-head">
      <div class="order-success-title-wrap">
        <span class="order-success-icon" aria-hidden="true">✓</span>
        <div>
          <h2>Your Order has been Placed Successfully 🎉</h2>
          <p class="order-success-subtitle">Order ID: <strong>${displayOrderId}</strong></p>
        </div>
      </div>
      <span class="badge success">${receipt.status}</span>
    </div>
    <div class="order-success-meta">
      <div class="order-success-meta-card">
        <span>Estimated Delivery</span>
        <strong>${deliveryEta}</strong>
      </div>
      <div class="order-success-meta-card">
        <span>Payment Method</span>
        <strong>${receipt.paymentMethod}</strong>
      </div>
    </div>
    <div class="order-success-items">
      <h3>Order Summary</h3>
      ${(receipt.items || [])
        .map(
          (item) => `
          <div class="order-success-item-row">
            <span>${formatItemDisplayName(item)} x ${item.quantity}</span>
            <strong>${formatINR((item.price || 0) * (item.quantity || 1))}</strong>
          </div>
        `,
        )
        .join("")}
    </div>
    <div class="order-success-summary">
      <div class="order-success-row"><span>Subtotal</span><strong>${formatINR(receipt.subtotal)}</strong></div>
      ${receipt.discountAmount ? `<div class="order-success-row"><span>Discount${receipt.couponCode ? ` (${receipt.couponCode})` : ""}</span><strong>- ${formatINR(receipt.discountAmount)}</strong></div>` : ""}
      <div class="order-success-row"><span>Shipping Charges</span><strong>${receipt.shippingCharge ? formatINR(receipt.shippingCharge) : "Free"}</strong></div>
      <div class="order-success-row"><span>GST (5%)</span><strong>${formatINR(receipt.gstAmount)}</strong></div>
      <div class="order-success-row order-success-total"><span>Total Paid</span><strong>${formatINR(receipt.grandTotal)}</strong></div>
    </div>
    <div class="order-success-history">
      <p class="order-history-kicker">MY ORDERS</p>
      <h3>Order History</h3>
      <p class="order-history-sub">See your order id, products, total price, and live status flow.</p>
      <div class="order-history-card">
        <div class="order-history-head-row">
          <div>
            <p class="order-history-label">ORDER ID</p>
            <strong>${receipt.orderId}</strong>
          </div>
          <span class="badge ${activeStatus === "Delivered" || activeStatus === "Shipped" ? "success" : ""}">${activeStatus}</span>
        </div>
        <p class="order-history-item">${firstItemLabel}</p>
        <div class="order-history-price">
          <span>Total Price</span>
          <strong>${formatINR(receipt.grandTotal)}</strong>
        </div>
        <div class="order-history-progress">
          ${statusFlow
            .map(
              (step, index) => `
                <div class="order-progress-step ${index <= activeStatusIndex ? "active" : ""}">${step}</div>
              `,
            )
            .join("")}
        </div>
      </div>
    </div>
    <div class="order-success-actions">
      <button type="button" class="btn" id="download-bill-btn">Download Invoice (PDF)</button>
      <a class="btn secondary" href="order-confirmation.html?orderSuccess=${encodeURIComponent(receipt.orderId)}">View Order Status</a>
      <a class="btn secondary" href="index.html">Continue Shopping</a>
    </div>
  `;

  const existingBackNav = main.querySelector(".back-nav");
  if (existingBackNav) {
    existingBackNav.insertAdjacentElement("afterend", panel);
  } else {
    main.prepend(panel);
  }

  panel.querySelector("#download-bill-btn")?.addEventListener("click", () => {
    downloadOrderBill(receipt);
  });

  params.delete("orderSuccess");
  const query = params.toString();
  const basePage = page === "orders" ? "orders.html" : "index.html";
  const nextUrl = query ? `${basePage}?${query}` : basePage;
  window.history.replaceState({}, "", nextUrl);
};

const renderOrderConfirmationPage = async () => {
  if (page !== "order-confirmation") return;

  const mount = qs("#order-confirmation-mount");
  if (!mount) return;

  const params = new URLSearchParams(window.location.search);
  const successOrderId = (params.get("orderSuccess") || "").trim();

  let receipt = getReceiptFromQuery(successOrderId);
  if (!receipt && isAuthenticated() && successOrderId) {
    try {
      const myOrders = await api("/orders/my");
      const matchingOrder = (myOrders || []).find(
        (order) => String(order?._id) === String(successOrderId),
      );
      receipt = toReceiptFromOrder(matchingOrder);
      if (receipt) saveOrderReceipt(receipt);
    } catch {
      receipt = null;
    }
  }

  if (!receipt) {
    mount.innerHTML = `
      <section class="panel order-confirmation-panel">
        <h1>Order details not found</h1>
        <p>Please open your recent order from dashboard.</p>
        <div class="order-confirmation-actions">
          <a class="btn" href="dashboard.html">View Orders</a>
          <a class="btn secondary" href="index.html">Continue Shopping</a>
        </div>
      </section>
    `;
    return;
  }

  const displayOrderId = getDisplayOrderId(receipt.orderId);
  const deliveryEta =
    receipt.estimatedDelivery || getEstimatedDeliveryText(receipt.createdAt);

  const statusTimeline = [
    "Order Placed",
    "Packed",
    "Shipped",
    "Out for Delivery",
  ];

  mount.innerHTML = `
    ${renderFlowTracker(2, "Payment completed. Your order is now being prepared.")}
    <section class="panel order-confirmation-panel">
      <div class="order-confirmation-head">
        <span class="order-confirmation-icon" aria-hidden="true">✓</span>
        <div>
          <h1>Order Placed Successfully 🎉</h1>
          <p>Your payment is confirmed and your order is now being prepared.</p>
        </div>
      </div>

      <div class="order-confirmation-grid">
        <article class="order-confirmation-card">
          <h2>Order Details</h2>
          <div class="order-detail-row"><span>Order ID</span><strong>${displayOrderId}</strong></div>
          <div class="order-detail-row"><span>Estimated Delivery</span><strong>${deliveryEta}</strong></div>
          <div class="order-detail-row"><span>Payment Status</span><strong class="paid">Paid</strong></div>
          <div class="order-detail-row"><span>Payment ID</span><strong>${receipt.paymentId || "N/A"}</strong></div>
        </article>

        <article class="order-confirmation-card">
          <h2>Track Order</h2>
          <div class="order-timeline">
            ${statusTimeline
              .map(
                (step, index) => `
                  <div class="order-timeline-step ${index === 0 ? "active" : ""}">
                    <span class="dot"></span>
                    <span>${step}</span>
                  </div>
                `,
              )
              .join("")}
          </div>
        </article>
      </div>

      <article class="order-confirmation-card">
        <h2>Order Summary</h2>
        ${(receipt.items || [])
          .map(
            (item) => `
              <div class="order-summary-line">
                <span>${formatItemDisplayName(item)} x ${item.quantity}</span>
                <strong>${formatINR((item.price || 0) * (item.quantity || 1))}</strong>
              </div>
            `,
          )
          .join("")}
        <div class="order-summary-totals">
          <div class="order-detail-row"><span>Subtotal</span><strong>${formatINR(receipt.subtotal)}</strong></div>
          ${receipt.discountAmount ? `<div class="order-detail-row"><span>Discount${receipt.couponCode ? ` (${receipt.couponCode})` : ""}</span><strong>- ${formatINR(receipt.discountAmount)}</strong></div>` : ""}
          <div class="order-detail-row"><span>Shipping</span><strong>${receipt.shippingCharge ? formatINR(receipt.shippingCharge) : "Free"}</strong></div>
          <div class="order-detail-row"><span>GST (5%)</span><strong>${formatINR(receipt.gstAmount)}</strong></div>
          <div class="order-detail-row order-total"><span>Total</span><strong>${formatINR(receipt.grandTotal)}</strong></div>
        </div>
      </article>

      <div class="order-confirmation-actions">
        <button type="button" class="btn" id="order-confirm-download">Download Invoice (PDF)</button>
        <a class="btn secondary" href="dashboard.html">Track Order</a>
        <a class="btn secondary" href="index.html">Continue Shopping</a>
      </div>
    </section>
  `;

  qs("#order-confirm-download")?.addEventListener("click", () => {
    downloadOrderBill(receipt);
  });
};

const initPromoRotator = () => {
  const panel = qs("#promo-rotator");
  const indicatorsRoot = qs("#promo-rotator-indicators");
  if (!panel || !indicatorsRoot) return;

  const slides = [
    {
      kicker: "Fresh Picks",
      title: "Fruits that feel bright, juicy and just-picked",
      description:
        "Shop seasonal fruit selections with a premium visual presentation and easy quick-buy access.",
      cta: "Explore Fruits",
      action: "fruits",
      meta: "Best for breakfast bowls and healthy snacking",
      icon: "🍎",
      accent: "#ff6b35",
    },
    {
      kicker: "Farm Fresh",
      title: "Vegetables for everyday cooking and meal prep",
      description:
        "Switch to the freshest vegetables every few seconds so the home page stays lively and engaging.",
      cta: "Explore Vegetables",
      action: "vegetables",
      meta: "Kitchen essentials with clean, modern presentation",
      icon: "🥬",
      accent: "#1f9d56",
    },
    {
      kicker: "Value Deals",
      title: "Daily savings that make every cart feel smarter",
      description:
        "Highlight limited-time savings, bulk value and budget-friendly grocery offers in a polished banner.",
      cta: "Shop Savings",
      action: "savings",
      meta: "Rotates automatically every 3 seconds",
      icon: "💸",
      accent: "#ffb703",
    },
  ];

  let activeSlide = 0;
  let timerId = null;
  const getTheme = () =>
    document.documentElement.getAttribute("data-theme") || "light";

  const triggerHomeFilter = (categoryValue, keywordValue = "") => {
    const categoryFilter = qs("#category-filter");
    const searchInput = qs("#search-input");
    const navSearchInput = qs("#nav-search");
    const searchButton = qs("#search-btn");

    if (categoryFilter) categoryFilter.value = categoryValue || "";
    if (searchInput) searchInput.value = keywordValue || "";
    if (navSearchInput) navSearchInput.value = keywordValue || "";

    searchButton?.click();
    qs("#product-grid")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handlePromoAction = (action) => {
    if (action === "fruits") {
      triggerHomeFilter("Fruits & Vegetables", "fruit");
      return;
    }

    if (action === "vegetables") {
      triggerHomeFilter("Fruits & Vegetables", "vegetable");
      return;
    }

    if (action === "savings") {
      const resetButton = qs("#reset-category-btn");
      if (resetButton) {
        resetButton.click();
      } else {
        triggerHomeFilter("", "");
      }
      qs("#product-grid")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const renderIndicators = () => {
    indicatorsRoot.innerHTML = slides
      .map(
        (_, index) => `
          <button
            type="button"
            class="promo-rotator-indicator ${index === activeSlide ? "active" : ""}"
            aria-label="Show ${slides[index].kicker} panel"
            aria-pressed="${index === activeSlide ? "true" : "false"}"
            data-promo-index="${index}"
          ></button>
        `,
      )
      .join("");

    indicatorsRoot.querySelectorAll("[data-promo-index]").forEach((button) => {
      button.addEventListener("click", () => {
        activeSlide = Number(button.dataset.promoIndex || 0);
        renderSlide();
        restartTimer();
      });
    });
  };

  const renderSlide = () => {
    const slide = slides[activeSlide];
    const isDarkTheme = getTheme() === "dark";
    const panelBackground = isDarkTheme
      ? `
      radial-gradient(circle at 0% 0%, ${slide.accent}33, transparent 34%),
      radial-gradient(circle at 100% 0%, rgba(255,255,255,0.08), transparent 40%),
      linear-gradient(135deg, #101810 0%, #18251b 100%)
    `
      : `
      radial-gradient(circle at 0% 0%, ${slide.accent}2b, transparent 34%),
      radial-gradient(circle at 100% 0%, rgba(15,23,42,0.08), transparent 40%),
      linear-gradient(135deg, #fff6ed 0%, #eef7ff 100%)
    `;
    const visualBackground = isDarkTheme
      ? `radial-gradient(circle at 35% 35%, ${slide.accent}66, transparent 58%), rgba(0, 0, 0, 0.18)`
      : `radial-gradient(circle at 35% 35%, ${slide.accent}44, transparent 58%), rgba(255, 255, 255, 0.62)`;

    panel.innerHTML = `
      <div class="promo-rotator-copy">
        <span class="promo-rotator-kicker">${slide.kicker}</span>
        <h2>${slide.title}</h2>
        <p>${slide.description}</p>
        <div class="promo-rotator-actions">
          <button type="button" class="promo-rotator-cta" data-promo-cta data-promo-action="${slide.action || "savings"}">${slide.cta}</button>
        </div>
      </div>
      <div
        class="promo-rotator-visual"
        style="background: ${visualBackground};"
      >
        <span class="promo-rotator-icon" aria-hidden="true">${slide.icon}</span>
      </div>
    `;

    panel.style.background = panelBackground;

    panel
      .querySelector("[data-promo-cta]")
      ?.addEventListener("click", (event) => {
        event.preventDefault();
        handlePromoAction(
          event.currentTarget?.dataset?.promoAction || "savings",
        );
      });

    renderIndicators();
  };

  const restartTimer = () => {
    if (timerId) window.clearInterval(timerId);
    timerId = window.setInterval(() => {
      activeSlide = (activeSlide + 1) % slides.length;
      renderSlide();
    }, 3000);
  };

  renderSlide();
  restartTimer();

  const themeObserver = new MutationObserver((mutations) => {
    const changed = mutations.some(
      (mutation) =>
        mutation.type === "attributes" &&
        mutation.attributeName === "data-theme",
    );
    if (changed) renderSlide();
  });

  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
};

// Handle navbar search
const initNavSearch = () => {
  const navSearch = qs("#nav-search");
  if (!navSearch) return;

  navSearch.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const keyword = encodeURIComponent(navSearch.value.trim());
      window.location.href = keyword
        ? `index.html?search=${keyword}`
        : "index.html";
    }
  });
};

// Check for search query parameter
const checkSearchQuery = () => {
  const params = new URLSearchParams(window.location.search);
  const rawSearch = params.get("search") || "";
  const searchQuery = decodeURIComponent(rawSearch).trim();

  if (!searchQuery) return "";

  return "";
};

// Initialize navbar search on page load
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    initNavSearch();
    checkSearchQuery();
  });
} else {
  initNavSearch();
  checkSearchQuery();
}

const loadProducts = async () => {
  const grid = qs("#product-grid");
  const featuredSection = grid?.closest("section");
  const categoryFilter = qs("#category-filter");
  const searchInput = qs("#search-input");
  const navSearchInput = qs("#nav-search");
  const freshPicksGrid = qs("#fresh-picks-grid");
  const collectionExplorer = qs("#collection-explorer");
  const categoryShowcase = qs("#category-showcase");
  const resetCategoryBtn = qs("#reset-category-btn");
  const quickLinks = document.querySelectorAll(".market-quick-nav .quick-link");
  const PRODUCT_CACHE_KEY = "gc_home_products_cache_v2";
  const SAMPLE_PRODUCTS = [
    {
      _id: "sample-1",
      name: "Fresh Coconut Big",
      price: 34,
      category: "Fruits & Vegetables",
      rating: 4.4,
      numReviews: 51,
      description: "Handpicked coconut for fresh daily use.",
      images: ["https://loremflickr.com/700/700/coconut,fresh?lock=2201"],
    },
    {
      _id: "sample-2",
      name: "Kiwi Green Imported",
      price: 149,
      category: "Fruits & Vegetables",
      rating: 4.5,
      numReviews: 28,
      description: "Juicy imported kiwi pack.",
      images: ["https://loremflickr.com/700/700/kiwi,fruit?lock=2202"],
    },
    {
      _id: "sample-3",
      name: "Farm Fresh Tomato",
      price: 42,
      category: "Fruits & Vegetables",
      rating: 4.2,
      numReviews: 39,
      description: "Bright red tomatoes for daily cooking.",
      images: ["https://loremflickr.com/700/700/tomato,vegetable?lock=2203"],
    },
    {
      _id: "sample-4",
      name: "Everyday Garam Masala",
      price: 75,
      category: "Staples",
      rating: 4.3,
      numReviews: 61,
      description: "Rich aroma spice mix for everyday seasoning.",
      images: ["https://loremflickr.com/700/700/spices,masala?lock=2204"],
    },
    {
      _id: "sample-5",
      name: "Whole Wheat Atta",
      price: 299,
      category: "Staples",
      rating: 4.6,
      numReviews: 84,
      description: "Stone-ground wheat flour for soft rotis.",
      images: ["https://loremflickr.com/700/700/flour,atta?lock=2205"],
    },
    {
      _id: "sample-6",
      name: "Greek Yogurt Cup",
      price: 99,
      category: "Dairy & Bakery",
      rating: 4.1,
      numReviews: 24,
      description: "Creamy high-protein yogurt.",
      images: ["https://loremflickr.com/700/700/yogurt,dairy?lock=2206"],
    },
    {
      _id: "sample-7",
      name: "Roasted Peanut Snack",
      price: 59,
      category: "Snacks",
      rating: 4.0,
      numReviews: 33,
      description: "Crunchy salted peanuts.",
      images: ["https://loremflickr.com/700/700/peanuts,snack?lock=2207"],
    },
    {
      _id: "sample-8",
      name: "Cold Pressed Juice",
      price: 129,
      category: "Beverages",
      rating: 4.4,
      numReviews: 19,
      description: "No added sugar fruit juice.",
      images: ["https://loremflickr.com/700/700/juice,beverage?lock=2208"],
    },
  ];
  let activeCollectionKey = "";

  if (!grid) return;

  checkSearchQuery();

  const readCachedProducts = () => {
    try {
      const cached = JSON.parse(
        localStorage.getItem(PRODUCT_CACHE_KEY) || "[]",
      );
      return Array.isArray(cached) ? cached : [];
    } catch {
      return [];
    }
  };

  const writeCachedProducts = (products) => {
    try {
      localStorage.setItem(PRODUCT_CACHE_KEY, JSON.stringify(products || []));
    } catch {
      // Ignore storage quota and private-mode failures.
    }
  };

  const pickRandomProducts = (items = [], limit = 8, options = {}) => {
    const preferredCategory = options.preferredCategory || "";
    const preferredRatio = Number(options.preferredRatio ?? 0.75);
    const list = Array.isArray(items) ? [...items] : [];

    if (preferredCategory) {
      const preferred = list.filter(
        (item) => String(item?.category || "") === preferredCategory,
      );
      const others = list.filter(
        (item) => String(item?.category || "") !== preferredCategory,
      );

      for (let i = preferred.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [preferred[i], preferred[j]] = [preferred[j], preferred[i]];
      }

      for (let i = others.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [others[i], others[j]] = [others[j], others[i]];
      }

      const preferredCount = Math.min(
        preferred.length,
        Math.max(1, Math.round(limit * preferredRatio)),
      );
      const mixed = [
        ...preferred.slice(0, preferredCount),
        ...others.slice(0, Math.max(0, limit - preferredCount)),
      ];

      return mixed.slice(0, limit);
    }

    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list.slice(0, limit);
  };

  const animateGrid = (target) => {
    if (!target) return;
    target.classList.add("is-refreshing");
    window.setTimeout(() => target.classList.remove("is-refreshing"), 220);
  };

  let liveSearchTimer;
  const triggerLiveSearch = () => {
    window.clearTimeout(liveSearchTimer);
    liveSearchTimer = window.setTimeout(() => {
      activeCollectionKey = "";
      collectionExplorer?.classList.add("hidden");
      featuredSection?.classList.remove("hidden");
      render();
    }, 220);
  };

  const getCurrentFilters = () => ({
    keyword: (searchInput?.value || "").trim().toLowerCase(),
    category: (categoryFilter?.value || "").trim(),
  });

  const filterLocally = (products) => {
    const { keyword, category } = getCurrentFilters();
    return products.filter((product) => {
      const haystack =
        `${product.name || ""} ${product.description || ""}`.toLowerCase();
      const matchesKeyword = !keyword || haystack.includes(keyword);
      const matchesCategory = !category || product.category === category;
      return matchesKeyword && matchesCategory;
    });
  };

  const COLLECTION_PAGES = {
    "Fresh Fruits": {
      title: "Fruits",
      subtitle: "58 products",
      category: "Fruits & Vegetables",
      heroText: "Fresh fruits sourced for everyday shopping.",
      bannerImage:
        "https://loremflickr.com/1200/700/fruits,market,organic?lock=801",
      focusTerms: [
        "coconut big",
        "coconut small",
        "kiwi",
        "dragon fruit",
        "mosambi",
        "apple royal gala",
        "baby apple shimla",
        "pomegranate",
        "apple shimla",
        "papaya",
        "sapota",
        "tender coconut",
        "banana",
        "blueberry",
        "pineapple",
      ],
      sidebar: [
        {
          label: "Vegetables",
          keyword: "vegetables",
          category: "Fruits & Vegetables",
          targetKey: "Fresh Vegetables",
        },
        {
          label: "Fruits",
          keyword: "fruit",
          category: "Fruits & Vegetables",
          active: true,
          targetKey: "Fresh Fruits",
        },
        {
          label: "Exotic Vegetables",
          keyword: "exotic",
          category: "Fruits & Vegetables",
          targetKey: "Cuts & Exotics",
        },
        {
          label: "Exotic Fruits",
          keyword: "exotic fruit",
          category: "Fruits & Vegetables",
          targetKey: "Cuts & Exotics",
        },
        {
          label: "Frozen Vegetables",
          keyword: "frozen",
          category: "Fruits & Vegetables",
          targetKey: "Fresh Vegetables",
        },
        {
          label: "Cut Fruits & Veggies",
          keyword: "cut",
          category: "Fruits & Vegetables",
          targetKey: "Cuts & Exotics",
        },
        {
          label: "Sprouts",
          keyword: "sprouts",
          category: "Fruits & Vegetables",
          targetKey: "Fresh Vegetables",
        },
        {
          label: "Pooja Flowers & Leaves",
          keyword: "pooja",
          category: "Fruits & Vegetables",
          targetKey: "Fresh Vegetables",
        },
      ],
      chips: [
        "Brand",
        "Category",
        "Quantity",
        "Weight",
        "Country Of Origin",
        "Availability",
      ],
      suggestions: ["Fresh", "Juicy", "Seasonal", "Value Pack"],
    },
    "Fresh Vegetables": {
      title: "Vegetables",
      subtitle: "61 products",
      category: "Fruits & Vegetables",
      heroText: "Daily vegetables with farm-fresh quality.",
      bannerImage:
        "https://loremflickr.com/1200/700/vegetables,market,fresh?lock=802",
      focusTerms: ["potato", "onion", "tomato", "carrot"],
      sidebar: [
        {
          label: "Vegetables",
          keyword: "vegetables",
          category: "Fruits & Vegetables",
          active: true,
          targetKey: "Fresh Vegetables",
        },
        {
          label: "Leafy Vegetables",
          keyword: "leafy",
          category: "Fruits & Vegetables",
          targetKey: "Fresh Vegetables",
        },
        {
          label: "Exotic Vegetables",
          keyword: "exotic",
          category: "Fruits & Vegetables",
          targetKey: "Cuts & Exotics",
        },
        {
          label: "Frozen Vegetables",
          keyword: "frozen",
          category: "Fruits & Vegetables",
          targetKey: "Fresh Vegetables",
        },
        {
          label: "Cut Fruits & Veggies",
          keyword: "cut",
          category: "Fruits & Vegetables",
          targetKey: "Cuts & Exotics",
        },
        {
          label: "Sprouts",
          keyword: "sprouts",
          category: "Fruits & Vegetables",
          targetKey: "Fresh Vegetables",
        },
        {
          label: "Pooja Flowers & Leaves",
          keyword: "pooja",
          category: "Fruits & Vegetables",
          targetKey: "Fresh Vegetables",
        },
      ],
      chips: [
        "Brand",
        "Category",
        "Quantity",
        "Weight",
        "Country Of Origin",
        "Availability",
      ],
      suggestions: ["Fresh", "Leafy", "Organic", "Pack"],
    },
    "Cuts & Exotics": {
      title: "Cuts & Exotics",
      subtitle: "34 products",
      category: "Fruits & Vegetables",
      heroText: "Cut produce and premium exotic picks.",
      bannerImage:
        "https://loremflickr.com/1200/700/fruit,vegetables,cut?lock=803",
      focusTerms: [
        "coconut big",
        "coconut small",
        "kiwi",
        "dragon fruit",
        "blueberry",
        "pineapple",
      ],
      sidebar: [
        {
          label: "Cut Fruits & Veggies",
          keyword: "cut",
          category: "Fruits & Vegetables",
          active: true,
          targetKey: "Cuts & Exotics",
        },
        {
          label: "Exotic Fruits",
          keyword: "exotic fruit",
          category: "Fruits & Vegetables",
          targetKey: "Fresh Fruits",
        },
        {
          label: "Exotic Vegetables",
          keyword: "exotic",
          category: "Fruits & Vegetables",
          targetKey: "Fresh Vegetables",
        },
        {
          label: "Sprouts",
          keyword: "sprouts",
          category: "Fruits & Vegetables",
          targetKey: "Fresh Vegetables",
        },
        {
          label: "Frozen Vegetables",
          keyword: "frozen",
          category: "Fruits & Vegetables",
          targetKey: "Fresh Vegetables",
        },
        {
          label: "Fresh Fruits",
          keyword: "fruit",
          category: "Fruits & Vegetables",
          targetKey: "Fresh Fruits",
        },
      ],
      chips: [
        "Brand",
        "Category",
        "Quantity",
        "Weight",
        "Country Of Origin",
        "Availability",
      ],
      suggestions: ["Ready Cut", "Imported", "Premium", "Seasonal"],
    },
    "Everyday Seasoning": {
      title: "Everyday Seasoning",
      subtitle: "40 products",
      category: "Staples",
      heroText: "Spices and essentials for everyday cooking.",
      bannerImage:
        "https://loremflickr.com/1200/700/spices,coconut,market?lock=804",
      focusTerms: ["spices", "oil", "atta", "rice", "dal", "sugar", "jaggery"],
      sidebar: [
        {
          label: "Spices",
          keyword: "spices",
          category: "Staples",
          active: true,
          targetKey: "Everyday Seasoning",
        },
        {
          label: "Oils & Ghee",
          keyword: "oil",
          category: "Staples",
          targetKey: "Everyday Seasoning",
        },
        {
          label: "Salt, Sugar & Jaggery",
          keyword: "sugar",
          category: "Staples",
          targetKey: "Everyday Seasoning",
        },
        {
          label: "Ready To Cook",
          keyword: "ready",
          category: "Snacks",
          targetKey: "Everyday Seasoning",
        },
        {
          label: "Household Essentials",
          keyword: "clean",
          category: "Household",
          targetKey: "Everyday Seasoning",
        },
        {
          label: "Pooja Needs",
          keyword: "pooja",
          category: "Premium Select",
          targetKey: "Everyday Seasoning",
        },
      ],
      chips: [
        "Brand",
        "Category",
        "Pack Size",
        "Weight",
        "Origin",
        "Availability",
      ],
      suggestions: ["Masala", "Oil", "Cooking", "Daily Use"],
    },
  };

  const renderProductCards = (products) =>
    products
      .map(
        (product) => `
        <article class="card product-card" data-open-product="${product._id}">
          <img src="${resolveProductImage(product)}" alt="${product.name}" onerror="this.onerror=null;this.src='${buildRealGroceryImage(`${product.name} ${product.category}`)}';" />
          <div class="card-content">
            <h3>${product.name}</h3>
            <p class="price">${formatINR(product.price)}</p>
            <p class="rating-line">${renderStars(product.rating)} <span>${Number(product.rating || 0).toFixed(1)}</span> <span class="rating-count">(${product.numReviews || 0} reviews)</span></p>
            <p><span class="badge">${product.category}</span></p>
            ${renderQtyControl(product._id, 1)}
            <div class="inline add-actions">
              <a class="btn secondary" href="product?id=${product._id}">Details</a>
              <button type="button" data-add="${product._id}">Add to Cart</button>
              <button class="btn secondary add-plus-btn" type="button" data-add-plus="${product._id}">+1</button>
              <button class="btn secondary" type="button" data-wishlist="${product._id}">Wishlist</button>
            </div>
          </div>
        </article>
      `,
      )
      .join("");

  const attachProductActions = (container) => {
    container.querySelectorAll("[data-open-product]").forEach((card) => {
      card.addEventListener("click", (event) => {
        if (
          event.target.closest(
            "button, a, input, select, textarea, label, form",
          )
        ) {
          return;
        }
        window.location.href = `product?id=${card.dataset.openProduct}`;
      });
    });

    container.querySelectorAll("[data-add]").forEach((button) => {
      button.addEventListener("click", async () => {
        if (!requireAuth()) return;
        const productCard = button.closest(".product-card");
        const qtyInput = productCard?.querySelector(
          `[data-qty-value="${button.dataset.add}"]`,
        );
        const quantity = Math.max(1, Number(qtyInput?.value || 1));
        await api("/cart", {
          method: "POST",
          body: JSON.stringify({ productId: button.dataset.add, quantity }),
        });
        const plusButton = container.querySelector(
          `[data-add-plus="${button.dataset.add}"]`,
        );
        plusButton?.classList.add("visible");
        if (window.showToast) {
          window.showToast("Added to cart", "success");
        }
      });
    });

    container.querySelectorAll("[data-add-plus]").forEach((button) => {
      button.addEventListener("click", async () => {
        if (!requireAuth()) return;
        await api("/cart", {
          method: "POST",
          body: JSON.stringify({
            productId: button.dataset.addPlus,
            quantity: 1,
          }),
        });
        if (window.showToast) {
          window.showToast("Quantity increased +1", "success");
        }
      });
    });

    container.querySelectorAll("[data-qty-inc]").forEach((button) => {
      button.addEventListener("click", () => {
        const stepper = button.closest(".qty-stepper");
        const input = stepper?.querySelector(
          `[data-qty-value="${button.dataset.qtyInc}"]`,
        );
        if (input) input.value = Math.max(1, Number(input.value || 1) + 1);
      });
    });

    container.querySelectorAll("[data-qty-dec]").forEach((button) => {
      button.addEventListener("click", () => {
        const stepper = button.closest(".qty-stepper");
        const input = stepper?.querySelector(
          `[data-qty-value="${button.dataset.qtyDec}"]`,
        );
        if (input) input.value = Math.max(1, Number(input.value || 1) - 1);
      });
    });

    container.querySelectorAll("[data-wishlist]").forEach((button) => {
      button.addEventListener("click", () => {
        toggleWishlist(button.dataset.wishlist);
        alert("Wishlist updated");
      });
    });
  };

  const renderEmptyState = (title, message, actionLabel = "Retry") => {
    grid.innerHTML = `
      <div class="panel empty-state">
        <h3>${title}</h3>
        <p>${message}</p>
        <button type="button" class="btn secondary" id="retry-products">${actionLabel}</button>
      </div>
    `;

    qs("#retry-products")?.addEventListener("click", () => render());
  };

  const paintProducts = (
    products,
    noticeHtml = "",
    similarProducts = [],
    similarTitle = "More Products You May Like",
    resultMeta = null,
  ) => {
    if (!products.length) {
      renderEmptyState(
        "No products found",
        "Try a different keyword or category filter.",
      );
      return;
    }

    const similarSection = similarProducts.length
      ? `
        <div class="extra-products-section panel">
          <h3>${similarTitle}</h3>
          <p class="extra-products-note">Scroll to explore similar or recommended products.</p>
          <div class="card-grid">${renderProductCards(similarProducts)}</div>
        </div>
      `
      : "";

    const resultsPanel = resultMeta
      ? `
        <section class="panel search-results-panel">
          <div class="search-results-head">
            <h3>Search Results</h3>
            <span>${resultMeta.count} products found</span>
          </div>
          <p class="search-results-query">Showing matches for <strong>${resultMeta.query}</strong></p>
          <div class="card-grid">${renderProductCards(products)}</div>
        </section>
      `
      : renderProductCards(products);

    grid.innerHTML = `${noticeHtml}${resultsPanel}${similarSection}`;
    animateGrid(grid);
    attachProductActions(grid);
  };

  const categoryGroups = [
    {
      title: "New & Featured",
      category: "Fruits & Vegetables",
      description: "New arrivals, bestsellers and trending grocery icons.",
      tiles: [
        {
          label: "New Arrivals",
          icon: "✨",
          keyword: "fresh",
          category: "Fruits & Vegetables",
        },
        {
          label: "Bestsellers",
          icon: "🔥",
          keyword: "best",
          category: "Snacks",
        },
        {
          label: "Top Picks Under Rs.4999",
          icon: "💸",
          keyword: "value",
          category: "Staples",
        },
        {
          label: "Trending",
          icon: "📈",
          keyword: "trending",
          category: "Beverages",
        },
        {
          label: "Shop Icons",
          icon: "🛍️",
          keyword: "icon",
          category: "Premium Select",
        },
      ],
    },
    {
      title: "Daily Essentials",
      category: "Staples",
      description: "Groceries, staples, pulses and ready-to-cook items.",
      tiles: [
        {
          label: "All Groceries",
          icon: "🧺",
          keyword: "grocery",
          category: "Staples",
        },
        {
          label: "Oils & Ghee",
          icon: "🫗",
          keyword: "oil",
          category: "Staples",
        },
        {
          label: "Pulses & Spices",
          icon: "🧂",
          keyword: "spice",
          category: "Staples",
        },
        {
          label: "Cleaning Supplies",
          icon: "🧽",
          keyword: "clean",
          category: "Household",
        },
        {
          label: "Ready To Cook",
          icon: "🍲",
          keyword: "ready",
          category: "Snacks",
        },
      ],
    },
    {
      title: "Healthy Living",
      category: "Organic",
      description: "Organic picks, low sugar and wellness-driven products.",
      tiles: [
        {
          label: "Organic",
          icon: "🌿",
          keyword: "organic",
          category: "Organic",
        },
        {
          label: "Low Sugar",
          icon: "📉",
          keyword: "low",
          category: "Organic",
        },
        {
          label: "High Protein",
          icon: "💪",
          keyword: "protein",
          category: "Organic",
        },
        {
          label: "Diet Snacks",
          icon: "🥜",
          keyword: "diet",
          category: "Snacks",
        },
        {
          label: "Wellness Drinks",
          icon: "🥤",
          keyword: "wellness",
          category: "Beverages",
        },
      ],
    },
    {
      title: "Kids",
      category: "Kids Nutrition",
      description: "Baby food, tiffin picks and kids nutrition essentials.",
      tiles: [
        {
          label: "Baby Food",
          icon: "🍼",
          keyword: "baby",
          category: "Kids Nutrition",
        },
        {
          label: "Kids Snacks",
          icon: "🍿",
          keyword: "kids",
          category: "Kids Nutrition",
        },
        {
          label: "School Tiffin Picks",
          icon: "🎒",
          keyword: "tiffin",
          category: "Kids Nutrition",
        },
        {
          label: "Health Drinks",
          icon: "🥛",
          keyword: "drink",
          category: "Kids Nutrition",
        },
      ],
    },
    {
      title: "Premium Select",
      category: "Premium Select",
      description: "Imported foods, gourmet selections and festive hampers.",
      tiles: [
        {
          label: "Imported Foods",
          icon: "🌍",
          keyword: "import",
          category: "Premium Select",
        },
        {
          label: "Gourmet",
          icon: "🧀",
          keyword: "gourmet",
          category: "Premium Select",
        },
        {
          label: "Gift Hampers",
          icon: "🎁",
          keyword: "hamper",
          category: "Premium Select",
        },
        {
          label: "Festive Specials",
          icon: "🎉",
          keyword: "festive",
          category: "Premium Select",
        },
      ],
    },
  ];

  const renderCategoryShowcase = () => {
    if (!categoryShowcase) return;

    categoryShowcase.innerHTML = categoryGroups
      .map(
        (group) => `
          <section class="category-group">
            <header>
              <div class="category-group-head">
                <h3>${group.title}</h3>
                <button type="button" class="btn secondary category-group-action" data-category-group="${group.category || group.title}">View All</button>
              </div>
              <p>${group.description}</p>
            </header>
            <div class="category-tiles">
              ${group.tiles
                .map(
                  (tile) => `
                    <button type="button" class="category-tile" data-category-target="${tile.category}" data-keyword="${tile.keyword}" aria-label="Browse ${tile.label}">
                      <span class="category-icon">${tile.icon}</span>
                      <span class="category-label">${tile.label}</span>
                    </button>
                  `,
                )
                .join("")}
            </div>
          </section>
        `,
      )
      .join("");

    categoryShowcase
      .querySelectorAll("[data-category-target]")
      .forEach((tile) => {
        tile.addEventListener("click", () => {
          applyFilterAndRender(
            tile.dataset.categoryTarget || "",
            tile.dataset.keyword || "",
          );
        });
      });

    categoryShowcase
      .querySelectorAll("[data-category-group]")
      .forEach((button) => {
        button.addEventListener("click", () => {
          applyFilterAndRender(button.dataset.categoryGroup || "", "");
        });
      });
  };

  const applyFilterAndRender = (category, keyword = "") => {
    categoryFilter.value = category || "";
    if (searchInput) searchInput.value = keyword || "";
    activeCollectionKey = "";
    collectionExplorer?.classList.add("hidden");
    featuredSection?.classList.remove("hidden");
    render();
    document
      .querySelector("#product-grid")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const renderCollectionExplorer = async (collectionKey) => {
    if (!collectionExplorer) return;

    const collection = COLLECTION_PAGES[collectionKey];
    if (!collection) return;

    activeCollectionKey = collectionKey;
    categoryFilter.value = collection.category;
    if (searchInput) searchInput.value = "";
    featuredSection?.classList.add("hidden");
    collectionExplorer.classList.remove("hidden");

    collectionExplorer.innerHTML = `
      <div class="collection-layout">
        <aside class="collection-sidebar">
          <div class="collection-sidebar-head">
            <span class="collection-sidebar-kicker">All Categories</span>
            <strong>${collection.title}</strong>
          </div>
          ${collection.sidebar
            .map(
              (item) => `
                <button type="button" class="collection-side-link ${item.active ? "active" : ""}" data-collection-side data-side-category="${item.category}" data-side-keyword="${item.keyword}" data-side-target="${item.targetKey || collectionKey}">
                  <span>${item.label}</span>
                </button>
              `,
            )
            .join("")}
        </aside>
        <div class="collection-main">
          <div class="collection-hero-block">
            <div class="collection-hero-copy">
              <p class="feature-kicker">${collection.title}</p>
              <h2>${collection.title}</h2>
              <p>${collection.heroText}</p>
              <div class="collection-breadcrumbs">Home / Fruits & Vegetables / ${collection.title}</div>
            </div>
            <div class="collection-hero-art">
              <img src="${resolveShowcaseImage(collection.bannerImage, `${collection.title} ${collection.category}`)}" alt="${collection.title}" onerror="this.onerror=null;this.src='${buildRealGroceryImage(`${collection.title} ${collection.category}`)}';" />
            </div>
          </div>

          <div class="collection-toolbar">
            <div class="collection-chips">
              ${collection.chips
                .map(
                  (chip) =>
                    `<button type="button" class="collection-chip">${chip}</button>`,
                )
                .join("")}
            </div>
            <div class="collection-sort-box">
              <label for="collection-sort">Sort by:</label>
              <select id="collection-sort">
                <option value="relevance">Relevance</option>
                <option value="low-high">Price: Low to High</option>
                <option value="high-low">Price: High to Low</option>
                <option value="name">Name</option>
              </select>
            </div>
          </div>

          <div class="collection-suggestions">
            ${collection.suggestions
              .map(
                (suggestion) =>
                  `<span class="collection-suggestion">${suggestion}</span>`,
              )
              .join("")}
          </div>

          <div class="card-grid collection-grid" id="collection-products"></div>
        </div>
      </div>
    `;

    const collectionMount = qs("#collection-products");
    if (!collectionMount) return;

    const products = await api(
      `/products?category=${encodeURIComponent(collection.category)}`,
    );

    const filteredProducts = collection.focusTerms?.length
      ? products.filter((product) => {
          const haystack =
            `${product.name || ""} ${product.description || ""}`.toLowerCase();
          return collection.focusTerms.some((term) => haystack.includes(term));
        })
      : products;

    const sortSelect = qs("#collection-sort");
    const renderCollectionProducts = () => {
      let visibleProducts = [...filteredProducts];
      const sortValue = sortSelect?.value || "relevance";

      if (sortValue === "low-high") {
        visibleProducts.sort(
          (a, b) => Number(a.price || 0) - Number(b.price || 0),
        );
      } else if (sortValue === "high-low") {
        visibleProducts.sort(
          (a, b) => Number(b.price || 0) - Number(a.price || 0),
        );
      } else if (sortValue === "name") {
        visibleProducts.sort((a, b) =>
          String(a.name || "").localeCompare(String(b.name || "")),
        );
      }

      collectionMount.innerHTML = renderProductCards(visibleProducts);
      animateGrid(collectionMount);
      attachProductActions(collectionMount);
    };

    sortSelect?.addEventListener("change", renderCollectionProducts);
    collectionExplorer
      .querySelectorAll("[data-collection-side]")
      .forEach((sideButton) => {
        sideButton.addEventListener("click", () => {
          const targetCollection =
            sideButton.dataset.sideTarget || collectionKey;
          if (COLLECTION_PAGES[targetCollection]) {
            renderCollectionExplorer(targetCollection);
            return;
          }

          applyFilterAndRender(
            sideButton.dataset.sideCategory || "",
            sideButton.dataset.sideKeyword || "",
          );
        });
      });

    renderCollectionProducts();
    collectionExplorer.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const renderFreshPicks = () => {
    if (!freshPicksGrid) return;

    const cards = [
      {
        title: "Fresh Fruits",
        category: "Fruits & Vegetables",
        keyword: "apples",
        image: "https://loremflickr.com/600/320/fruits,grocery?lock=151",
      },
      {
        title: "Fresh Vegetables",
        category: "Fruits & Vegetables",
        keyword: "vegetables",
        image: "https://loremflickr.com/600/320/vegetables,fresh?lock=152",
      },
      {
        title: "Cuts & Exotics",
        category: "Fruits & Vegetables",
        keyword: "exotic",
        image: "https://loremflickr.com/600/320/exotic,vegetables?lock=153",
      },
      {
        title: "Everyday Seasoning",
        category: "Staples",
        keyword: "spices",
        image:
          "https://loremflickr.com/600/320/spices,coconut,grocery?lock=154",
      },
    ];

    freshPicksGrid.innerHTML = cards
      .map(
        (card) => `
          <button
            type="button"
            class="produce-tile"
            data-produce-title="${card.title}"
            data-produce-category="${card.category}"
            data-produce-keyword="${card.keyword}"
            aria-label="Browse ${card.title}"
          >
            <img src="${resolveShowcaseImage(card.image, `${card.title} ${card.category}`)}" alt="${card.title}" loading="lazy" onerror="this.onerror=null;this.src='${buildRealGroceryImage(`${card.title} ${card.category}`)}';" />
            <h3>${card.title}</h3>
          </button>
        `,
      )
      .join("");

    freshPicksGrid
      .querySelectorAll("[data-produce-category]")
      .forEach((tile) => {
        tile.addEventListener("click", () => {
          tile.classList.add("tile-clicked");
          window.setTimeout(() => tile.classList.remove("tile-clicked"), 180);
          const collectionKey =
            tile.dataset.produceTitle || tile.textContent?.trim() || "";
          renderCollectionExplorer(collectionKey);
        });
      });
  };

  quickLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      quickLinks.forEach((item) => item.classList.remove("active"));
      link.classList.add("active");
      document
        .querySelector("#category-showcase")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  const render = async () => {
    const { keyword, category } = getCurrentFilters();
    grid.innerHTML = `
      <div class="panel empty-state">
        <h3>Loading products</h3>
        <p>Please wait while we fetch the catalog.</p>
      </div>
    `;

    try {
      const products = await api(
        `/products?keyword=${encodeURIComponent(keyword)}&category=${encodeURIComponent(category)}`,
      );

      let similarProducts = [];
      if (keyword || category) {
        try {
          const suggestionSource = category
            ? await api(`/products?category=${encodeURIComponent(category)}`)
            : await api("/products");

          const shownIds = new Set(
            products.map((product) => String(product._id)),
          );
          similarProducts = suggestionSource
            .filter((product) => !shownIds.has(String(product._id)))
            .slice(0, 8);

          if (!similarProducts.length) {
            const fallbackSource = await api("/products");
            similarProducts = fallbackSource
              .filter((product) => !shownIds.has(String(product._id)))
              .slice(0, 8);
          }
        } catch {
          similarProducts = [];
        }
      }

      if (!keyword && !category) {
        writeCachedProducts(products);
      }

      const filterNotice =
        keyword || category
          ? `
          <div class="message success product-fallback-message">
            Showing results for ${keyword ? `"${keyword}"` : "selected category"}${category ? ` in ${category}` : ""}.
          </div>
        `
          : "";

      const resultMeta =
        keyword || category
          ? {
              query: keyword || category,
              count: products.length,
            }
          : null;

      const displayProducts =
        !keyword && !category
          ? pickRandomProducts(products, 8, {
              preferredCategory: "Fruits & Vegetables",
              preferredRatio: 0.75,
            })
          : products;

      paintProducts(
        displayProducts,
        filterNotice,
        similarProducts,
        "Similar Products",
        resultMeta,
      );

      if (resultMeta) {
        document
          .querySelector(".search-results-panel")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } catch (error) {
      const cachedProducts = filterLocally(readCachedProducts());

      if (cachedProducts.length) {
        const displayCachedProducts =
          !keyword && !category
            ? pickRandomProducts(cachedProducts, 8, {
                preferredCategory: "Fruits & Vegetables",
                preferredRatio: 0.75,
              })
            : cachedProducts;

        paintProducts(
          displayCachedProducts,
          `
            <div class="message error product-fallback-message">
              Live products could not load right now. Showing the saved catalog in this browser.
            </div>
          `,
        );
        return;
      }

      if (!keyword && !category) {
        const displaySampleProducts = pickRandomProducts(SAMPLE_PRODUCTS, 8, {
          preferredCategory: "Fruits & Vegetables",
          preferredRatio: 0.75,
        });

        paintProducts(
          displaySampleProducts,
          `
            <div class="message error product-fallback-message">
              Live catalog is unavailable right now. Showing sample products.
            </div>
          `,
        );
        return;
      }

      renderEmptyState(
        "Products unavailable",
        `${error.message}. Please check the connection and try again.`,
      );
    }
  };

  qs("#search-btn")?.addEventListener("click", render);
  searchInput?.addEventListener("input", () => {
    if (navSearchInput) navSearchInput.value = searchInput.value;
    triggerLiveSearch();
  });
  navSearchInput?.addEventListener("input", () => {
    if (searchInput) searchInput.value = navSearchInput.value;
    triggerLiveSearch();
  });
  const navSearchBtn = qs(".search-btn");
  navSearchBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    if (searchInput) searchInput.value = navSearchInput.value;
    triggerLiveSearch();
    render();
    window.scrollTo({ top: searchInput?.offsetTop || 200, behavior: "smooth" });
  });
  searchInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      render();
    }
  });
  categoryFilter?.addEventListener("change", render);
  resetCategoryBtn?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    categoryFilter.value = "";
    activeCollectionKey = "";
    collectionExplorer?.classList.add("hidden");
    featuredSection?.classList.remove("hidden");
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  renderCategoryShowcase();
  renderFreshPicks();
  render();
};

const initLogin = () => {
  const loginForm = qs("#login-form");
  const registerForm = qs("#register-form");
  const msg = qs("#auth-message");
  const loginView = qs("#login-view");
  const signupView = qs("#signup-view");
  const showSignupLink = qs("#show-signup-link");
  const showLoginLink = qs("#show-login-link");

  const showSignup = () => {
    loginView?.classList.add("hidden");
    signupView?.classList.remove("hidden");
    msg.innerHTML = "";
  };

  const showLogin = () => {
    signupView?.classList.add("hidden");
    loginView?.classList.remove("hidden");
    msg.innerHTML = "";
  };

  showSignupLink?.addEventListener("click", (event) => {
    event.preventDefault();
    showSignup();
  });

  showLoginLink?.addEventListener("click", (event) => {
    event.preventDefault();
    showLogin();
  });

  loginForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const payload = {
        email: loginForm.email.value,
        password: loginForm.password.value,
      };
      const data = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      saveUser(data);
      window.location.href = "index.html";
    } catch (error) {
      showMessage(msg, error.message);
    }
  });

  registerForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      if (!registerForm.agreeTerms?.checked) {
        throw new Error("Please accept Grocery Terms to continue");
      }

      if (!registerForm.agreePrivacy?.checked) {
        throw new Error("Please accept Privacy consent to continue");
      }

      const payload = {
        name: registerForm.name.value,
        email: registerForm.email.value,
        password: registerForm.password.value,
      };
      const data = await api("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      saveUser(data);
      window.location.href = "index.html";
    } catch (error) {
      showMessage(msg, error.message);
    }
  });
};

const initProductPage = async () => {
  const productMount = qs("#product-mount");
  if (!productMount) return;

  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) {
    productMount.textContent = "Product ID missing";
    return;
  }

  try {
    const [productResult, reviewsResult] = await Promise.allSettled([
      api(`/products/${id}`),
      api(`/reviews/${id}`),
    ]);

    if (productResult.status !== "fulfilled") {
      throw productResult.reason;
    }

    const product = productResult.value;
    const productGalleryImages = resolveProductImages(product, 1);
    const reviews =
      reviewsResult.status === "fulfilled" ? reviewsResult.value : [];

    let relatedProducts = [];
    try {
      relatedProducts = await api(
        `/products?category=${encodeURIComponent(product.category)}`,
      );
    } catch {
      relatedProducts = [];
    }

    productMount.innerHTML = `
      <div class="panel">
        <div class="detail-header">
          <button type="button" class="detail-back-button" aria-label="Go back to products">
            <span class="back-icon">←</span>
            <span>Back</span>
          </button>
        </div>
        <div class="row mobile-col">
          <div class="product-image-gallery" style="position: relative; max-width: 320px;">
            <div class="gallery-main" style="position: relative; overflow: hidden; border-radius: 12px;">
              <img 
                class="gallery-image" 
                src="${productGalleryImages[0]}" 
                alt="${product.name}" 
                style="width: 100%; height: auto; display: block;"
              />
              ${
                productGalleryImages.length > 1
                  ? `
                <button type="button" class="gallery-nav gallery-prev" style="position: absolute; left: 8px; top: 50%; transform: translateY(-50%); background: rgba(0,0,0,0.5); color: white; border: none; width: 36px; height: 36px; border-radius: 50%; cursor: pointer; font-size: 20px; z-index: 10;">‹</button>
                <button type="button" class="gallery-next" style="position: absolute; right: 8px; top: 50%; transform: translateY(-50%); background: rgba(0,0,0,0.5); color: white; border: none; width: 36px; height: 36px; border-radius: 50%; cursor: pointer; font-size: 20px; z-index: 10;">›</button>
                <div class="gallery-indicators" style="position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%); display: flex; gap: 6px; z-index: 10;">
                  ${productGalleryImages.map((_, idx) => `<button type="button" class="indicator ${idx === 0 ? "active" : ""}" data-idx="${idx}" style="width: 8px; height: 8px; border-radius: 50%; background: ${idx === 0 ? "#ff9f43" : "rgba(255,255,255,0.5)"}; border: none; cursor: pointer;"></button>`).join("")}
                </div>
              `
                  : ""
              }
            </div>
            ${
              productGalleryImages.length > 1
                ? `
              <div class="gallery-thumbnails" style="display: flex; gap: 8px; margin-top: 8px; justify-content: flex-start;">
                ${productGalleryImages.map((img, idx) => `<img src="${img}" alt="View ${idx + 1}" class="thumbnail ${idx === 0 ? "active" : ""}" data-idx="${idx}" style="width: 60px; height: 60px; border-radius: 8px; cursor: pointer; border: 2px solid ${idx === 0 ? "#ff9f43" : "transparent"}; opacity: ${idx === 0 ? 1 : 0.6};" />`).join("")}
              </div>
            `
                : ""
            }
          </div>
          <div>
            <h2>${product.name}</h2>
            <p class="price">${formatINR(product.price)}</p>
            <p class="rating-line">${renderStars(product.rating)} <span>${Number(product.rating || 0).toFixed(1)}</span> <span class="rating-count">(${product.numReviews || 0} reviews)</span></p>
            <p>${product.description}</p>
            <label class="product-quantity-label">
              <span>Quantity</span>
              <select id="product-quantity-select">
                ${defaultQuantityOptions
                  .map(
                    (option) => `<option value="${option}">${option}</option>`,
                  )
                  .join("")}
              </select>
            </label>
            <p><strong>Colors:</strong> ${(product.colors || []).join(", ") || "N/A"}</p>
            ${renderQtyControl(product._id, 1)}
            <button id="add-single" data-product-id="${product._id}">Add to Cart</button>
          </div>
        </div>
      </div>
      <div class="panel">
        <h3>Reviews</h3>
        <div id="review-list">
          ${renderReviewItems(reviews, product)}
        </div>
        <form id="review-form">
          <label>Rating (1-5)<input type="number" name="rating" min="1" max="5" required /></label>
          <label>Comment<textarea name="comment" required></textarea></label>
          <button type="submit">Submit Review</button>
        </form>
      </div>
      <div class="panel">
        <h3>Similar Products</h3>
        <div class="card-grid related-grid">
          ${
            relatedProducts
              .filter((item) => item._id !== product._id)
              .slice(0, 6)
              .map(
                (item) => `
                <article class="card related-card">
                  <img src="${resolveProductImage(item)}" alt="${item.name}" />
                  <div class="card-content">
                    <h3>${item.name}</h3>
                    <p class="price">${formatINR(item.price)}</p>
                    <p class="rating-line">${renderStars(item.rating)} <span>${Number(item.rating || 0).toFixed(1)}</span></p>
                    <a class="btn secondary" href="product?id=${item._id}">View</a>
                  </div>
                </article>
              `,
              )
              .join("") || "<p>No similar products available.</p>"
          }
        </div>
      </div>
    `;

    // Gallery navigation
    if (productGalleryImages.length > 1) {
      let currentImageIdx = 0;
      const galleryImg = qs(".gallery-image");
      const thumbnails = qsAll(".thumbnail");
      const indicators = qsAll(".indicator");

      const updateGallery = (idx) => {
        currentImageIdx =
          (idx + productGalleryImages.length) % productGalleryImages.length;
        galleryImg.src = productGalleryImages[currentImageIdx];
        thumbnails.forEach((thumb, i) => {
          thumb.style.borderColor =
            i === currentImageIdx ? "#ff9f43" : "transparent";
          thumb.style.opacity = i === currentImageIdx ? "1" : "0.6";
        });
        indicators.forEach((indicator, i) => {
          indicator.style.background =
            i === currentImageIdx ? "#ff9f43" : "rgba(255,255,255,0.5)";
        });
      };

      qs(".gallery-prev")?.addEventListener("click", () =>
        updateGallery(currentImageIdx - 1),
      );
      qs(".gallery-next")?.addEventListener("click", () =>
        updateGallery(currentImageIdx + 1),
      );
      thumbnails.forEach((thumb) => {
        thumb.addEventListener("click", () =>
          updateGallery(parseInt(thumb.dataset.idx)),
        );
      });
      indicators.forEach((indicator) => {
        indicator.addEventListener("click", () =>
          updateGallery(parseInt(indicator.dataset.idx)),
        );
      });
    }

    qs(".detail-back-button")?.addEventListener("click", () => {
      if (window.goBack) {
        window.goBack("index.html");
        return;
      }

      if (window.history.length > 1) {
        window.history.back();
        return;
      }

      window.location.href = "index.html";
    });

    qsAll("[data-qty-inc]").forEach((button) => {
      button.addEventListener("click", () => {
        const stepper = button.closest(".qty-stepper");
        const input = stepper?.querySelector(
          `[data-qty-value="${button.dataset.qtyInc}"]`,
        );
        if (input) input.value = Math.max(1, Number(input.value || 1) + 1);
      });
    });

    qsAll("[data-qty-dec]").forEach((button) => {
      button.addEventListener("click", () => {
        const stepper = button.closest(".qty-stepper");
        const input = stepper?.querySelector(
          `[data-qty-value="${button.dataset.qtyDec}"]`,
        );
        if (input) input.value = Math.max(1, Number(input.value || 1) - 1);
      });
    });

    qs("#add-single")?.addEventListener("click", async () => {
      if (!requireAuth()) return;
      const qtyInput = qs(`[data-qty-value="${id}"]`);
      const quantity = Math.max(1, Number(qtyInput?.value || 1));
      const selectedQuantity =
        qs("#product-quantity-select")?.value || defaultQuantityOptions[0];
      await api("/cart", {
        method: "POST",
        body: JSON.stringify({
          productId: id,
          quantity,
          size: selectedQuantity,
        }),
      });
      if (window.showToast) {
        window.showToast("Add To Cart👍", "success");
      }
    });

    qs("#review-form")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!requireAuth()) return;
      const form = event.target;
      await api(`/reviews/${id}`, {
        method: "POST",
        body: JSON.stringify({
          rating: Number(form.rating.value),
          comment: form.comment.value,
        }),
      });
      window.location.reload();
    });
  } catch (error) {
    productMount.innerHTML = `<p>${error.message}</p>`;
  }
};

const initCart = async () => {
  if (!qs("#cart-mount")) return;
  if (!requireAuth()) return;

  const cart = await api("/cart");
  const mount = qs("#cart-mount");

  if (!cart.items.length) {
    mount.innerHTML = "<p>Your cart is empty.</p>";
    return;
  }

  const pricingState = {
    subtotal: cart.items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    ),
    discountAmount: 0,
    couponCode: "",
    couponDescription: "",
  };

  const getShippingCharge = () => (pricingState.subtotal >= 500 ? 0 : 30);
  const getGstAmount = () =>
    Math.max(0, (pricingState.subtotal - pricingState.discountAmount) * 0.05);
  const getGrandTotal = () =>
    Math.max(
      0,
      pricingState.subtotal -
        pricingState.discountAmount +
        getShippingCharge() +
        getGstAmount(),
    );

  mount.innerHTML = `
    ${renderFlowTracker(1, "You are on the cart step. Review items before payment.")}
    <div class="panel">
      ${cart.items
        .map(
          (item) => `
        <div class="row" style="padding:0.8rem 0; border-bottom:1px solid #e7dfd3;">
          <div>
            <strong>${item.product.name}</strong>
            <p style="margin:0.2rem 0 0; color:#6d655a;">${formatINR(item.product.price)} x ${item.quantity}</p>
            ${item.size ? `<p style="margin:0.2rem 0 0; color:#6d655a;">Quantity: ${item.size}</p>` : ""}
          </div>
          <div class="inline">
            <button class="btn secondary" data-qty="${item.product._id}" data-value="${item.quantity - 1}">-</button>
            <button class="btn secondary" data-qty="${item.product._id}" data-value="${item.quantity + 1}">+</button>
            <button data-remove="${item.product._id}">Remove</button>
          </div>
        </div>
      `,
        )
        .join("")}
      <div class="cart-summary">
        <div class="cart-summary-row">
          <span>Subtotal</span>
          <strong id="cart-subtotal-value">${formatINR(pricingState.subtotal)}</strong>
        </div>
        <div class="cart-summary-row">
          <span>Shipping Charges</span>
          <strong id="cart-shipping-value">${getShippingCharge() ? formatINR(getShippingCharge()) : "Free"}</strong>
        </div>
        <div class="cart-summary-row">
          <span>GST (5%)</span>
          <strong id="cart-gst-value">${formatINR(getGstAmount())}</strong>
        </div>
        <div
          class="cart-coupon-box"
          id="cart-coupon-box"
          aria-label="Apply coupon code"
        >
          <p class="cart-coupon-title">Coupon</p>
          <div class="cart-coupon-inline">
            <input
              id="cart-coupon-code"
              type="text"
              placeholder="Enter code"
              autocomplete="off"
            />
            <button type="button" class="btn secondary" id="cart-apply-coupon">Apply</button>
          </div>
          <p id="cart-coupon-meta" class="cart-coupon-meta" aria-live="polite"></p>
        </div>
        <div class="cart-summary-row cart-summary-discount hidden" id="cart-discount-row">
          <span>Discount</span>
          <strong id="cart-discount-value">- ${formatINR(0)}</strong>
        </div>
        <div class="cart-summary-row cart-summary-total">
          <span>Total</span>
          <strong id="cart-grand-total">${formatINR(getGrandTotal())}</strong>
        </div>
      </div>
      <a class="btn cart-checkout-btn" href="checkout.html">Proceed to Checkout</a>
    </div>
  `;

  const cartSubtotalValue = qs("#cart-subtotal-value");
  const cartShippingValue = qs("#cart-shipping-value");
  const cartGstValue = qs("#cart-gst-value");
  const cartDiscountRow = qs("#cart-discount-row");
  const cartDiscountValue = qs("#cart-discount-value");
  const cartGrandTotal = qs("#cart-grand-total");
  const cartCouponCodeInput = qs("#cart-coupon-code");
  const cartApplyCouponBtn = qs("#cart-apply-coupon");
  const cartClearCouponBtn = qs("#cart-clear-coupon");
  const cartCouponMeta = qs("#cart-coupon-meta");

  const setCartCouponMeta = (text, tone = "neutral") => {
    if (!cartCouponMeta) return;
    cartCouponMeta.textContent = text || "";
    cartCouponMeta.dataset.tone = tone;
  };

  const getCartCouponErrorMessage = (message) => {
    const rawMessage = String(message || "").trim();
    if (!rawMessage) return "Invalid coupon";

    const minimumOrderMatch = rawMessage.match(
      /minimum order amount is\s*inr\s*([0-9]+(?:\.[0-9]+)?)/i,
    );
    if (minimumOrderMatch) {
      const requiredAmount = Number(minimumOrderMatch[1] || 0);
      return `Minimum order should be ${formatINR(requiredAmount)} to use this coupon.`;
    }

    return rawMessage;
  };

  const renderCartTotals = () => {
    const shippingCharge = getShippingCharge();
    const gstAmount = getGstAmount();
    const grandTotal = getGrandTotal();

    if (cartSubtotalValue) {
      cartSubtotalValue.textContent = formatINR(pricingState.subtotal);
    }
    if (cartShippingValue) {
      cartShippingValue.textContent = shippingCharge
        ? formatINR(shippingCharge)
        : "Free";
    }
    if (cartGstValue) {
      cartGstValue.textContent = formatINR(gstAmount);
    }
    if (cartDiscountValue) {
      cartDiscountValue.textContent = `- ${formatINR(pricingState.discountAmount)}`;
    }
    if (cartDiscountRow) {
      cartDiscountRow.classList.toggle("hidden", !pricingState.discountAmount);
    }
    if (cartGrandTotal) {
      cartGrandTotal.textContent = formatINR(grandTotal);
    }
  };

  const clearCartCoupon = () => {
    pricingState.discountAmount = 0;
    pricingState.couponCode = "";
    pricingState.couponDescription = "";
    clearStoredCartCoupon();
    if (cartCouponCodeInput) cartCouponCodeInput.value = "";
    if (cartClearCouponBtn) cartClearCouponBtn.classList.add("hidden");
    setCartCouponMeta("", "neutral");
    renderCartTotals();
  };

  const applyCartCoupon = async () => {
    const code = String(cartCouponCodeInput?.value || "")
      .trim()
      .toUpperCase();

    if (!code) {
      setCartCouponMeta("Enter a coupon code first.", "error");
      return;
    }

    if (cartApplyCouponBtn) cartApplyCouponBtn.disabled = true;

    try {
      const result = await api("/coupons/validate", {
        method: "POST",
        body: JSON.stringify({
          code,
          subtotal: pricingState.subtotal,
        }),
      });

      pricingState.discountAmount = Number(result.discountAmount || 0);
      pricingState.couponCode = String(result.code || code);
      pricingState.couponDescription = String(result.description || "");
      saveStoredCartCoupon({
        code: pricingState.couponCode,
        discountAmount: pricingState.discountAmount,
        description: pricingState.couponDescription,
      });

      if (cartCouponCodeInput)
        cartCouponCodeInput.value = pricingState.couponCode;
      if (cartClearCouponBtn) cartClearCouponBtn.classList.remove("hidden");
      renderCartTotals();
      setCartCouponMeta(
        `${pricingState.couponCode} applied. You save ${formatINR(pricingState.discountAmount)}${pricingState.couponDescription ? ` - ${pricingState.couponDescription}` : ""}`,
        "success",
      );
    } catch (error) {
      setCartCouponMeta(getCartCouponErrorMessage(error.message), "error");
    } finally {
      if (cartApplyCouponBtn) cartApplyCouponBtn.disabled = false;
    }
  };

  const hydrateStoredCoupon = async () => {
    const storedCoupon = readStoredCartCoupon();
    if (!storedCoupon?.code) {
      if (cartCouponCodeInput) cartCouponCodeInput.value = "";
      if (cartClearCouponBtn) cartClearCouponBtn.classList.add("hidden");
      setCartCouponMeta("", "neutral");
      renderCartTotals();
      return;
    }

    if (cartCouponCodeInput) cartCouponCodeInput.value = storedCoupon.code;

    try {
      const result = await api("/coupons/validate", {
        method: "POST",
        body: JSON.stringify({
          code: storedCoupon.code,
          subtotal: pricingState.subtotal,
        }),
      });

      pricingState.discountAmount = Number(result.discountAmount || 0);
      pricingState.couponCode = String(result.code || storedCoupon.code);
      pricingState.couponDescription = String(result.description || "");
      saveStoredCartCoupon({
        code: pricingState.couponCode,
        discountAmount: pricingState.discountAmount,
        description: pricingState.couponDescription,
      });
      if (cartClearCouponBtn) cartClearCouponBtn.classList.remove("hidden");
      setCartCouponMeta(
        `${pricingState.couponCode} applied. You save ${formatINR(pricingState.discountAmount)}${pricingState.couponDescription ? ` - ${pricingState.couponDescription}` : ""}`,
        "success",
      );
    } catch (error) {
      clearCartCoupon();
      setCartCouponMeta(
        getCartCouponErrorMessage(error.message || "Saved coupon expired"),
        "error",
      );
    }

    renderCartTotals();
  };

  const refreshCartCouponSection = async () => {
    await hydrateStoredCoupon();
  };

  clearStoredCartCoupon();
  renderCartTotals();

  mount.querySelectorAll("[data-qty]").forEach((button) => {
    button.addEventListener("click", async () => {
      await api(`/cart/${button.dataset.qty}`, {
        method: "PUT",
        body: JSON.stringify({ quantity: Number(button.dataset.value) }),
      });
      window.location.reload();
    });
  });

  cartApplyCouponBtn?.addEventListener("click", applyCartCoupon);
  cartClearCouponBtn?.addEventListener("click", clearCartCoupon);
  cartCouponCodeInput?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    applyCartCoupon();
  });

  mount.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", async () => {
      await api(`/cart/${button.dataset.remove}`, { method: "DELETE" });
      window.location.reload();
    });
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      refreshCartCouponSection();
    }
  });

  window.addEventListener("focus", () => {
    refreshCartCouponSection();
  });
};

const initCheckout = async () => {
  const form = qs("#checkout-form");
  const msg = qs("#checkout-message");
  if (!form) return;
  if (!requireAuth()) return;

  const cart = await api("/cart");
  const baseSubtotal = cart.items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  const pricingState = {
    subtotal: Number(baseSubtotal || 0),
    discountAmount: 0,
    couponCode: "",
    couponDescription: "",
  };

  const getShippingCharge = () => (pricingState.subtotal >= 500 ? 0 : 30);
  const getGstAmount = () =>
    Math.max(0, (pricingState.subtotal - pricingState.discountAmount) * 0.05);
  const getGrandTotal = () =>
    Math.max(
      0,
      pricingState.subtotal -
        pricingState.discountAmount +
        getShippingCharge() +
        getGstAmount(),
    );

  const checkoutSubtotalEl = qs("#checkout-subtotal");
  const checkoutShippingEl = qs("#checkout-shipping");
  const checkoutGstEl = qs("#checkout-gst");
  const checkoutDiscountEl = qs("#checkout-discount");
  const checkoutDiscountRowEl = qs("#checkout-discount-row");
  const checkoutTotalEl = qs("#checkout-total");

  const renderCheckoutTotals = () => {
    if (checkoutSubtotalEl) {
      checkoutSubtotalEl.textContent = formatINR(pricingState.subtotal);
    }
    if (checkoutShippingEl) {
      const shippingCharge = getShippingCharge();
      checkoutShippingEl.textContent = shippingCharge
        ? formatINR(shippingCharge)
        : "Free";
    }
    if (checkoutGstEl) {
      checkoutGstEl.textContent = formatINR(getGstAmount());
    }
    if (checkoutDiscountEl) {
      checkoutDiscountEl.textContent = `- ${formatINR(pricingState.discountAmount)}`;
    }
    if (checkoutDiscountRowEl) {
      checkoutDiscountRowEl.classList.toggle(
        "hidden",
        !pricingState.discountAmount,
      );
    }
    if (checkoutTotalEl) {
      checkoutTotalEl.textContent = formatINR(getGrandTotal());
    }
  };

  renderCheckoutTotals();

  const hydrateCheckoutCoupon = async () => {
    const storedCoupon = readStoredCartCoupon();
    if (!storedCoupon?.code) return;

    try {
      const result = await api("/coupons/validate", {
        method: "POST",
        body: JSON.stringify({
          code: storedCoupon.code,
          subtotal: pricingState.subtotal,
        }),
      });

      pricingState.discountAmount = Number(result.discountAmount || 0);
      pricingState.couponCode = String(result.code || storedCoupon.code);
      pricingState.couponDescription = String(result.description || "");
      saveStoredCartCoupon({
        code: pricingState.couponCode,
        discountAmount: pricingState.discountAmount,
        description: pricingState.couponDescription,
      });
      renderCheckoutTotals();
    } catch (error) {
      clearStoredCartCoupon();
      pricingState.discountAmount = 0;
      pricingState.couponCode = "";
      pricingState.couponDescription = "";
      renderCheckoutTotals();
    }
  };

  clearStoredCartCoupon();
  const PROCESSING_DELAY_MS = 5000;

  form.insertAdjacentHTML(
    "beforebegin",
    renderFlowTracker(2, "Complete payment details and place your order."),
  );

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  let isFinalizingOrder = false;

  const checkoutFlowState = {
    step: "idle",
    paymentStatus: "pending",
    paymentId: "",
    failureMessage: "",
  };

  const setCheckoutControlsDisabled = (disabled) => {
    const controls = [
      payNowBtn,
      placeOrderBtn,
      paymentSelect,
      couponCodeInput,
      applyCouponBtn,
      removeCouponBtn,
    ].filter(Boolean);
    controls.forEach((control) => {
      control.disabled = disabled;
    });
  };

  const showCheckoutProcessing = (message = "Processing your order...") => {
    let overlay = qs("#checkout-processing-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "checkout-processing-overlay";
      overlay.className = "checkout-processing-overlay";
      overlay.innerHTML = `
        <div class="checkout-processing-card">
          <div class="checkout-processing-spinner" aria-hidden="true"></div>
          <h3 id="checkout-processing-title">${message}</h3>
          <p>Please wait while we confirm your payment</p>
        </div>
      `;
      document.body.appendChild(overlay);
    } else {
      const title = overlay.querySelector("#checkout-processing-title");
      if (title) title.textContent = message;
    }

    overlay.classList.add("visible");
  };

  const completeOrderAndRedirect = async (
    order,
    paymentMethod,
    shippingAddress,
  ) => {
    checkoutFlowState.step = "processing";

    const normalizedPaymentMethod = String(paymentMethod || "").toUpperCase();
    const resolvedPaymentStatus =
      normalizedPaymentMethod === "COD"
        ? order?.paymentStatus || "pending"
        : "paid";
    const resolvedPaymentId =
      normalizedPaymentMethod === "COD"
        ? "N/A"
        : checkoutFlowState.paymentId ||
          paymentState.razorpayPaymentId ||
          order?.razorpayPaymentId ||
          "N/A";

    const receipt = {
      orderId: order?._id || `ORDER-${Date.now()}`,
      status: order?.status || "Placed",
      paymentMethod,
      createdAt: order?.createdAt || new Date().toISOString(),
      paymentStatus: resolvedPaymentStatus,
      paymentId: resolvedPaymentId,
      estimatedDelivery: getEstimatedDeliveryText(
        order?.createdAt || new Date().toISOString(),
      ),
      shippingAddress: order?.shippingAddress || shippingAddress || null,
      subtotal: Number(order?.subtotal ?? pricingState.subtotal),
      shippingCharge: Number(order?.shippingCharge ?? getShippingCharge()),
      gstAmount: Number(order?.gstAmount ?? getGstAmount()),
      discountAmount: Number(
        order?.discountAmount ?? pricingState.discountAmount,
      ),
      couponCode: String(order?.couponCode || pricingState.couponCode || ""),
      grandTotal: Number(order?.totalPrice ?? getGrandTotal()),
      items: (order?.orderItems || cart.items || []).map((item) => ({
        name: item.name || item.product?.name || "Item",
        price: Number(item.price || item.product?.price || 0),
        quantity: Number(item.quantity || 1),
        size: item.size || item.product?.size || "",
      })),
    };

    saveOrderReceipt(receipt);
    clearStoredCartCoupon();
    await api("/cart", { method: "DELETE" }).catch(() => null);
    console.log("[CheckoutFlow] Payment success triggered", {
      paymentMethod,
      paymentId: receipt.paymentId,
      orderId: receipt.orderId,
    });
    showCheckoutProcessing("Processing your order...");
    setCheckoutControlsDisabled(true);
    console.log("[CheckoutFlow] Delay started", {
      delayMs: PROCESSING_DELAY_MS,
    });
    await wait(PROCESSING_DELAY_MS);
    console.log("[CheckoutFlow] Delay completed", {
      delayMs: PROCESSING_DELAY_MS,
    });
    checkoutFlowState.step = "confirmed";
    window.alert(
      `Order confirmed successfully!\nOrder ID: ${receipt.orderId}\nYour cart has been cleared.`,
    );
    const redirectUrl = `index.html?orderSuccess=${encodeURIComponent(receipt.orderId)}`;
    console.log("[CheckoutFlow] Redirect executed", { redirectUrl });
    window.location.replace(redirectUrl);

    // Safety net for cases where replace is blocked by browser state.
    setTimeout(() => {
      if (window.location.pathname.toLowerCase().includes("checkout.html")) {
        window.location.href = redirectUrl;
      }
    }, 1200);
  };

  const buildDemoOrder = (paymentMethod, shippingAddress) => ({
    _id: `demo-order-${Date.now()}`,
    status: "Placed",
    paymentStatus: paymentMethod === "COD" ? "pending" : "paid",
    paymentMethod,
    createdAt: new Date().toISOString(),
    shippingAddress,
    subtotal: pricingState.subtotal,
    shippingCharge: getShippingCharge(),
    gstAmount: getGstAmount(),
    discountAmount: pricingState.discountAmount,
    totalPrice: getGrandTotal(),
    couponCode: pricingState.couponCode,
    orderItems: cart.items.map((item) => ({
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      size: item.size || "",
    })),
  });

  const placeOrderByMethod = async ({ method, shippingAddress }) => {
    try {
      if (method === "COD") {
        const placed = await api("/orders", {
          method: "POST",
          body: JSON.stringify({
            shippingAddress,
            paymentMethod: "COD",
            couponCode: pricingState.couponCode || undefined,
          }),
        });
        await completeOrderAndRedirect(placed, "COD", shippingAddress);
        return;
      }

      const placed = await api("/orders", {
        method: "POST",
        body: JSON.stringify({
          shippingAddress,
          paymentMethod: "RAZORPAY",
          razorpayOrderId: paymentState.razorpayOrderId,
          couponCode: pricingState.couponCode || undefined,
        }),
      });

      await api(`/orders/${placed._id}/pay`, {
        method: "PATCH",
        body: JSON.stringify({
          razorpayPaymentId: paymentState.razorpayPaymentId,
        }),
      });

      await completeOrderAndRedirect(placed, "RAZORPAY", shippingAddress);
    } catch (error) {
      if (/database|temporarily unavailable|service/i.test(error.message || "")) {
        await completeOrderAndRedirect(
          buildDemoOrder(method, shippingAddress),
          method,
          shippingAddress,
        );
        return;
      }
      throw error;
    }
  };

  const finalizeOrderFlow = async (source = "submit") => {
    if (isFinalizingOrder || checkoutFlowState.step === "processing") return;
    isFinalizingOrder = true;

    const shippingAddress = {
      fullName: form.fullName.value,
      phone: form.phone.value,
      addressLine: form.addressLine.value,
      city: form.city.value,
      state: form.state.value,
      pincode: form.pincode.value,
    };

    try {
      const method = form.paymentMethod.value;
      console.log("[CheckoutFlow] Finalize requested", { source, method });

      if (method !== "COD" && !paymentState.paid) {
        throw new Error(
          "Pehle payment complete karein, tabhi Place Order hoga.",
        );
      }

      await placeOrderByMethod({ method, shippingAddress });
    } catch (error) {
      showMessage(msg, error.message);
      setCheckoutControlsDisabled(false);
      isFinalizingOrder = false;
    }
  };

  const paymentSelect = form.paymentMethod;
  const payNowBtn = qs("#pay-now-btn");
  const placeOrderBtn = qs("#place-order-btn");
  const paymentStatusText = qs("#payment-status-text");
  const couponCodeInput = qs("#checkout-coupon-code");
  const applyCouponBtn = qs("#checkout-apply-coupon");
  const removeCouponBtn = qs("#checkout-remove-coupon");
  const couponMeta = qs("#checkout-coupon-meta");

  const paymentState = {
    paid: false,
    razorpayOrderId: "",
    razorpayPaymentId: "",
  };

  const setPaymentStatus = (text, isSuccess = false) => {
    if (!paymentStatusText) return;
    paymentStatusText.textContent = text;
    paymentStatusText.style.color = isSuccess ? "#2d8f5a" : "#5b4d3e";
  };

  const setCouponMeta = (text, tone = "neutral") => {
    if (!couponMeta) return;
    couponMeta.textContent = text || "";
    couponMeta.dataset.tone = tone;
  };

  const clearAppliedCoupon = () => {
    pricingState.discountAmount = 0;
    pricingState.couponCode = "";
    pricingState.couponDescription = "";
    if (couponCodeInput) couponCodeInput.value = "";
    if (removeCouponBtn) removeCouponBtn.classList.add("hidden");
    renderCheckoutTotals();
    setCouponMeta("", "neutral");
  };

  const applyCoupon = async () => {
    const code = String(couponCodeInput?.value || "")
      .trim()
      .toUpperCase();

    if (!code) {
      setCouponMeta("Enter a coupon code first.", "error");
      return;
    }

    try {
      const result = await api("/coupons/validate", {
        method: "POST",
        body: JSON.stringify({
          code,
          subtotal: pricingState.subtotal,
        }),
      });

      pricingState.discountAmount = Number(result.discountAmount || 0);
      pricingState.couponCode = String(result.code || code);
      pricingState.couponDescription = String(result.description || "");

      if (couponCodeInput) couponCodeInput.value = pricingState.couponCode;
      if (removeCouponBtn) removeCouponBtn.classList.remove("hidden");

      renderCheckoutTotals();
      setCouponMeta(
        `${pricingState.couponCode} applied. You save ${formatINR(pricingState.discountAmount)}${pricingState.couponDescription ? ` - ${pricingState.couponDescription}` : ""}`,
        "success",
      );
    } catch (error) {
      setCouponMeta(error.message || "Invalid coupon", "error");
    }
  };

  const isRazorpayNetworkIssue = (message) =>
    /ssl|tls|boringssl|alert number|handshake|socket|econnreset|etimedout|network/i.test(
      String(message || "").toLowerCase(),
    );

  const resetPaymentState = () => {
    paymentState.paid = false;
    paymentState.razorpayOrderId = "";
    paymentState.razorpayPaymentId = "";
  };

  const updatePaymentControls = () => {
    const selectedMethod = paymentSelect.value;

    resetPaymentState();

    if (selectedMethod === "COD") {
      if (payNowBtn) payNowBtn.style.display = "none";
      if (placeOrderBtn) placeOrderBtn.disabled = false;
      setPaymentStatus("COD selected: you can place order directly.");
      return;
    }

    if (placeOrderBtn) placeOrderBtn.disabled = true;
    if (payNowBtn) payNowBtn.style.display = "inline-block";

    if (selectedMethod === "RAZORPAY") {
      if (payNowBtn) payNowBtn.textContent = "Pay with Razorpay";
      setPaymentStatus(
        "Razorpay payment success ke baad Place Order enable hoga.",
      );
    }
  };

  paymentSelect?.addEventListener("change", updatePaymentControls);
  updatePaymentControls();

  applyCouponBtn?.addEventListener("click", applyCoupon);
  removeCouponBtn?.addEventListener("click", clearAppliedCoupon);
  couponCodeInput?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    applyCoupon();
  });

  const runRazorpayPayment = async () => {
    const keyResponse = await api("/payments/razorpay/key");
    const razorpayKey =
      keyResponse?.key || window.APP_CONFIG?.RAZORPAY_KEY_ID || "";
    const mockMode = Boolean(keyResponse?.mockMode);

    const order = await api("/payments/razorpay/order", {
      method: "POST",
      body: JSON.stringify({ amount: getGrandTotal() }),
    });

    checkoutFlowState.step = "payment_open";
    checkoutFlowState.paymentStatus = "pending";

    if (mockMode || order?.mockMode) {
      paymentState.paid = true;
      paymentState.razorpayOrderId = order.id;
      paymentState.razorpayPaymentId = `mock_pay_${Date.now()}`;
      checkoutFlowState.paymentId = paymentState.razorpayPaymentId;
      checkoutFlowState.paymentStatus = "paid";
      if (placeOrderBtn) placeOrderBtn.disabled = false;
      setPaymentStatus(
        "Demo Razorpay mode active: payment marked successful. Click Place Order.",
        true,
      );
      return;
    }

    if (!window.Razorpay || !razorpayKey) {
      throw new Error(
        "Razorpay key is missing. Check backend .env RAZORPAY_KEY_ID",
      );
    }

    return new Promise((resolve, reject) => {
      const rzp = new window.Razorpay({
        key: razorpayKey,
        amount: order.amount,
        currency: order.currency,
        order_id: order.id,
        name: "NATURE MART",
        handler: async (response) => {
          try {
            const verify = await api("/payments/razorpay/verify", {
              method: "POST",
              body: JSON.stringify(response),
            });

            if (!verify.success) {
              throw new Error("Payment verification failed");
            }

            paymentState.paid = true;
            paymentState.razorpayOrderId = order.id;
            paymentState.razorpayPaymentId = response.razorpay_payment_id;
            checkoutFlowState.paymentId = response.razorpay_payment_id;
            checkoutFlowState.paymentStatus = "paid";
            checkoutFlowState.step = "payment_success";
            console.log("[CheckoutFlow] Razorpay callback success", {
              razorpayOrderId: order.id,
              razorpayPaymentId: response.razorpay_payment_id,
            });
            if (placeOrderBtn) placeOrderBtn.disabled = false;
            setPaymentStatus(
              "Razorpay payment successful. Now click Place Order.",
              true,
            );
            resolve();
          } catch (error) {
            reject(error);
          }
        },
      });

      rzp.on("payment.failed", (event) => {
        const reason =
          event?.error?.description ||
          event?.error?.reason ||
          "Razorpay payment failed. Try again.";
        checkoutFlowState.step = "payment_failed";
        checkoutFlowState.paymentStatus = "failed";
        checkoutFlowState.failureMessage = reason;
        console.log("[CheckoutFlow] Razorpay callback failed", { reason });
        reject(new Error(reason));
      });

      rzp.open();
    });
  };

  payNowBtn?.addEventListener("click", async () => {
    try {
      const method = form.paymentMethod.value;

      if (method === "RAZORPAY") {
        await runRazorpayPayment();
        if (paymentState.paid) {
          if (
            typeof form.reportValidity === "function" &&
            !form.reportValidity()
          ) {
            setPaymentStatus(
              "Payment successful. Complete shipping details to place order.",
              false,
            );
            showMessage(
              msg,
              "Razorpay payment successful. Ab shipping details complete karke Place Order karein.",
            );
            return;
          }

          setPaymentStatus("Payment verified. Finalizing your order...", true);
          await finalizeOrderFlow("razorpay_success");
        }
      }
    } catch (error) {
      const selectedMethod = form.paymentMethod.value;
      if (
        selectedMethod === "RAZORPAY" &&
        isRazorpayNetworkIssue(error?.message)
      ) {
        paymentSelect.value = "COD";
        updatePaymentControls();
        showMessage(
          msg,
          "Razorpay abhi connect nahi ho raha (SSL/network issue). Payment method COD pe switch kar diya gaya hai. Aap Razorpay ya COD choose kar sakte hain.",
        );
        return;
      }

      const isRazorpayMethod = form.paymentMethod.value === "RAZORPAY";
      if (isRazorpayMethod) {
        setPaymentStatus("Payment Failed ❌. Please retry payment.");
        if (payNowBtn) {
          payNowBtn.style.display = "inline-block";
          payNowBtn.textContent = "Retry Razorpay Payment";
        }
      }

      showMessage(msg, `Payment Failed ❌ ${error.message}`);
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    await finalizeOrderFlow("manual_submit");
  });
};

const initDashboard = async () => {
  const mount = qs("#dashboard-mount");
  if (!mount) return;
  if (!requireAuth()) return;

  const profile = await api("/auth/me");
  let orders = [];
  try {
    orders = await api("/orders/my");
  } catch (error) {
    if (!/database|temporarily unavailable|service/i.test(error.message || "")) {
      throw error;
    }
    orders = getStoredReceipts().map((receipt) => ({
      _id: receipt.orderId,
      status: receipt.status || "Placed",
      paymentStatus: receipt.paymentStatus || "pending",
      totalPrice: receipt.grandTotal || 0,
      createdAt: receipt.createdAt,
    }));
  }

  mount.innerHTML = `
    <div class="panel">
      <h3>Welcome, ${profile.name}</h3>
      <p style="margin:0.4rem 0; color:#6d655a;">Email: ${profile.email}</p>
      <p style="margin:0;"><span class="badge">${profile.role}</span></p>
    </div>
    <div class="panel">
      <div class="row" style="margin-bottom:0.55rem; align-items:center;">
        <h3 style="margin:0;">Your Orders</h3>
        ${
          profile.role === "admin"
            ? `<button type="button" class="btn secondary" id="clear-orders-btn" ${orders.length ? "" : "disabled"}>Clear Orders</button>`
            : ""
        }
      </div>
      ${
        orders
          .map(
            (order) => `
        <div style="border-bottom:1px solid #e7dfd3; padding:0.85rem 0;">
          <strong>Order ${order._id.slice(-6).toUpperCase()}</strong>
          <p style="margin:0.34rem 0; color:#6d655a;">Total: ${formatINR(order.totalPrice)}</p>
          <p style="margin:0;" class="inline">
            <span class="badge">${order.status}</span>
            <span class="badge ${order.paymentStatus === "paid" ? "success" : ""}">Payment: ${order.paymentStatus}</span>
          </p>
        </div>
      `,
          )
          .join("") || "<p>No orders yet.</p>"
      }
    </div>
  `;

  qs("#clear-orders-btn")?.addEventListener("click", async () => {
    const shouldClear = window.confirm(
      "Are you sure you want to clear all your orders? This cannot be undone.",
    );
    if (!shouldClear) return;

    try {
      await api("/orders/my", { method: "DELETE" });
      localStorage.removeItem(ORDER_RECEIPT_KEY);
      localStorage.removeItem(ORDER_RECEIPTS_KEY);
      if (window.showToast) {
        window.showToast("All orders cleared", "success");
      }
      await initDashboard();
    } catch (error) {
      if (window.showToast) {
        window.showToast(error.message || "Failed to clear orders", "error");
      }
    }
  });
};

const initOrdersPanel = async () => {
  const mount = qs("#orders-panel-mount");
  if (!mount) return;
  if (!requireAuth()) return;

  let orders = [];
  try {
    orders = await api("/orders/my");
  } catch (error) {
    if (!/database|temporarily unavailable|service/i.test(error.message || "")) {
      throw error;
    }

    orders = getStoredReceipts().map((receipt) => ({
      _id: receipt.orderId,
      status: receipt.status || "Placed",
      paymentStatus: receipt.paymentStatus || "pending",
      totalPrice: receipt.grandTotal || 0,
      createdAt: receipt.createdAt,
      orderItems: receipt.items || [],
    }));
  }

  const statusFlow = ["Ordered", "Shipped", "Delivered"];
  const getFlowIndex = (status) => {
    const value = String(status || "Placed").toLowerCase();
    if (value === "delivered") return 2;
    if (value === "shipped" || value === "processing") return 1;
    return 0;
  };

  const sortedOrders = [...(orders || [])].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  );

  if (!sortedOrders.length) {
    mount.innerHTML = `
      <section class="panel">
        <h2>Order Panel</h2>
        <p style="margin:0.45rem 0 0; color:#6d655a;">No orders yet. Place your first order to see tracking updates here.</p>
      </section>
    `;
    return;
  }

  mount.innerHTML = `
    ${sortedOrders
      .map((order) => {
        const receipt =
          getStoredReceiptById(order._id) || toReceiptFromOrder(order);
        const orderItems = order.orderItems || [];
        const leadItem =
          orderItems[0]?.name || receipt?.items?.[0]?.name || "Order item";
        const activeIndex = getFlowIndex(order.status);

        return `
          <section class="panel order-success-history" style="margin-top:0.9rem;">
            <p class="order-history-kicker">MY ORDERS</p>
            <h3>Order History</h3>
            <p class="order-history-sub">See your order id, products, total price, and live status flow.</p>
            <div class="order-history-card">
              <div class="order-history-head-row">
                <div>
                  <p class="order-history-label">ORDER ID</p>
                  <strong>${order._id}</strong>
                </div>
                <span class="badge ${activeIndex >= 1 ? "success" : ""}">${order.status}</span>
              </div>
              <p class="order-history-item">${leadItem}</p>
              <div class="order-history-price">
                <span>Total Price</span>
                <strong>${formatINR(order.totalPrice || 0)}</strong>
              </div>
              <div class="order-history-progress">
                ${statusFlow
                  .map(
                    (step, index) =>
                      `<div class="order-progress-step ${index <= activeIndex ? "active" : ""}">${step}</div>`,
                  )
                  .join("")}
              </div>
              <div class="order-success-actions" style="margin-top:0.75rem;">
                <button type="button" class="btn" data-order-download="${order._id}">Download Invoice (PDF)</button>
                <a class="btn secondary" href="order-confirmation.html?orderSuccess=${encodeURIComponent(order._id)}">View Details</a>
              </div>
            </div>
          </section>
        `;
      })
      .join("")}
  `;

  mount.querySelectorAll("[data-order-download]").forEach((button) => {
    button.addEventListener("click", () => {
      const orderId = button.dataset.orderDownload;
      const order = sortedOrders.find(
        (entry) => String(entry._id) === String(orderId),
      );
      const storedReceipt = getStoredReceiptById(orderId);
      const liveOrderReceipt = toReceiptFromOrder(order);
      const receipt = normalizeReceiptForInvoice({
        ...liveOrderReceipt,
        ...storedReceipt,
        orderId: storedReceipt?.orderId || liveOrderReceipt?.orderId || orderId,
        shippingAddress:
          storedReceipt?.shippingAddress ||
          liveOrderReceipt?.shippingAddress ||
          null,
        paymentStatus:
          storedReceipt?.paymentStatus ||
          liveOrderReceipt?.paymentStatus ||
          "pending",
        paymentMethod:
          storedReceipt?.paymentMethod ||
          liveOrderReceipt?.paymentMethod ||
          "N/A",
        paymentId:
          storedReceipt?.paymentId || liveOrderReceipt?.paymentId || "N/A",
        items: storedReceipt?.items?.length
          ? storedReceipt.items
          : liveOrderReceipt?.items || [],
      });
      if (receipt) {
        downloadOrderBill(receipt);
      }
    });
  });
};

const initAdminDashboard = async () => {
  const mount = qs("#admin-mount");
  if (!mount) return;
  if (!requireAdmin()) return;

  const ADMIN_LOG_KEY = "gc_admin_audit_logs";
  const ADMIN_DASHBOARD_CACHE_KEY = "gc_admin_dashboard_cache";

  const getAdminLogs = () => {
    try {
      const logs = JSON.parse(localStorage.getItem(ADMIN_LOG_KEY) || "[]");
      const filtered = (Array.isArray(logs) ? logs : []).filter((log) => {
        const text = `${log?.action || ""} ${log?.detail || ""}`.toLowerCase();
        return !(
          text.includes("jhumka") ||
          text.includes("kurti") ||
          text.includes("anarkali") ||
          text.includes("ethnic")
        );
      });

      if (filtered.length !== (Array.isArray(logs) ? logs.length : 0)) {
        localStorage.setItem(ADMIN_LOG_KEY, JSON.stringify(filtered));
      }

      return filtered;
    } catch {
      return [];
    }
  };

  const appendAdminLog = (action, detail = "") => {
    try {
      const current = JSON.parse(localStorage.getItem(ADMIN_LOG_KEY) || "[]");
      current.unshift({ at: new Date().toISOString(), action, detail });
      localStorage.setItem(
        ADMIN_LOG_KEY,
        JSON.stringify(current.slice(0, 120)),
      );
    } catch {
      // Ignore local storage errors.
    }
  };

  const toCsv = (rows) => {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    return rows.map((row) => row.map(esc).join(",")).join("\n");
  };

  const downloadCsv = (fileName, rows) => {
    const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const readAdminCache = () => {
    try {
      const cached = JSON.parse(
        localStorage.getItem(ADMIN_DASHBOARD_CACHE_KEY) || "null",
      );
      if (!cached || !cached.stats || !cached.orders || !cached.products) {
        return null;
      }

      const snapshot = JSON.stringify(cached).toLowerCase();
      const hasLegacyTextileData =
        snapshot.includes("jhumka") ||
        snapshot.includes("kurti") ||
        snapshot.includes("anarkali") ||
        snapshot.includes("ethnic");

      if (hasLegacyTextileData) {
        localStorage.removeItem(ADMIN_DASHBOARD_CACHE_KEY);
        return null;
      }

      return cached;
    } catch {
      return null;
    }
  };

  const writeAdminCache = (payload) => {
    try {
      localStorage.setItem(ADMIN_DASHBOARD_CACHE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors in private mode.
    }
  };

  let stats = null;
  let orders = [];
  let products = [];
  let coupons = [];
  let adminDataNotice = "";

  try {
    [stats, orders, products, coupons] = await Promise.all([
      api("/admin/stats"),
      api("/orders"),
      api("/products"),
      api("/coupons"),
    ]);
    writeAdminCache({
      stats,
      orders,
      products,
      coupons,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    const cached = readAdminCache();
    if (!cached) {
      products = await api("/products").catch(() => []);
      coupons = await api("/coupons").catch(() => []);
      orders = getStoredReceipts().map((receipt) => ({
        _id: receipt.orderId,
        status: receipt.status || "Placed",
        paymentStatus: receipt.paymentStatus || "pending",
        paymentMethod: receipt.paymentMethod || "COD",
        totalPrice: receipt.grandTotal || 0,
        createdAt: receipt.createdAt,
        orderItems: receipt.items || [],
      }));
      const paidOrders = orders.filter((order) => order.paymentStatus === "paid");
      stats = {
        totalProducts: products.length,
        totalUsers: 1,
        totalOrders: orders.length,
        totalRevenue: paidOrders.reduce((sum, order) => sum + Number(order.totalPrice || 0), 0),
        todayOrders: orders.length,
        todayRevenue: 0,
        pendingPayments: orders.filter((order) => order.paymentStatus === "pending").length,
        lowStockCount: products.filter((product) => Number(product.stock || 0) <= 10).length,
        orderTrendPct: 0,
        revenueTrendPct: 0,
      };
      adminDataNotice = "";
    } else {
      stats = cached.stats;
      orders = cached.orders;
      products = cached.products;
      coupons = cached.coupons || [];
      adminDataNotice = `<div class="message error">Live admin data unavailable. Showing last saved snapshot.</div>`;
    }
  }

  const productCategoryMap = new Map(
    products.map((p) => [String(p._id), p.category]),
  );
  const categoryRevenue = {};
  orders
    .filter((order) => order.paymentStatus === "paid")
    .forEach((order) => {
      (order.orderItems || []).forEach((item) => {
        const category =
          productCategoryMap.get(String(item.product)) || "Uncategorized";
        const amount = Number(item.price || 0) * Number(item.quantity || 0);
        categoryRevenue[category] = (categoryRevenue[category] || 0) + amount;
      });
    });

  const categoryRows = Object.entries(categoryRevenue)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([category, revenue]) => `<li>${category}: ${formatINR(revenue)}</li>`)
    .join("");

  const trendClass = (value) => (value >= 0 ? "trend-up" : "trend-down");
  const trendPrefix = (value) => (value >= 0 ? "+" : "");
  const recentLogs = getAdminLogs().slice(0, 8);
  const paidOrdersCount = (orders || []).filter(
    (order) => String(order.paymentStatus || "").toLowerCase() === "paid",
  ).length;
  const paidRevenue = (orders || [])
    .filter(
      (order) => String(order.paymentStatus || "").toLowerCase() === "paid",
    )
    .reduce((sum, order) => sum + Number(order.totalPrice || 0), 0);
  const inStockCount = (products || []).filter(
    (product) => Number(product.stock || 0) > 0,
  ).length;
  const outOfStockCount = Math.max(0, (products || []).length - inStockCount);
  const inventoryPreview = [...(products || [])]
    .sort((left, right) => Number(left.stock || 0) - Number(right.stock || 0))
    .slice(0, 6);
  const activeCouponsCount = (coupons || []).filter((c) => c.isActive).length;
  const expiredCouponsCount = (coupons || []).filter(
    (c) => c.expiresAt && new Date(c.expiresAt).getTime() < Date.now(),
  ).length;
  const couponRows = (coupons || [])
    .slice(0, 8)
    .map((coupon) => {
      const isExpired =
        coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now();
      const statusClass = coupon.isActive && !isExpired ? "success" : "danger";
      const statusText = coupon.isActive && !isExpired ? "Active" : "Inactive";
      const expiresLabel = coupon.expiresAt
        ? new Date(coupon.expiresAt).toLocaleDateString()
        : "No expiry";

      return `
        <tr>
          <td><strong>${coupon.code}</strong><p style="margin:0.2rem 0 0; color:#7a8f83;">${coupon.description || "No description"}</p></td>
          <td>${coupon.discountType === "percent" ? `${coupon.discountValue}%` : formatINR(coupon.discountValue)}</td>
          <td>${formatINR(coupon.minOrderAmount || 0)}</td>
          <td>${expiresLabel}</td>
          <td><span class="badge ${statusClass}">${statusText}</span></td>
          <td>
            <div class="inline">
              <button type="button" class="btn secondary" data-coupon-toggle="${coupon._id}" data-next-active="${coupon.isActive ? "false" : "true"}">${coupon.isActive ? "Disable" : "Enable"}</button>
              <button type="button" data-coupon-delete="${coupon._id}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  mount.innerHTML = `
    ${adminDataNotice}
    <section class="admin-neo-shell">
      <header class="admin-neo-head">
        <div>
          <p class="admin-neo-kicker">Operations Center</p>
          <h2>Sales Overview</h2>
          <p class="admin-neo-sub">Track total orders, revenue, stock, and payment health from one place.</p>
        </div>
        <div class="admin-neo-actions">
          <a class="btn secondary" href="manage-products.html">Manage Products</a>
          <a class="btn secondary" href="manage-orders.html">Manage Orders</a>
          <button type="button" id="admin-export-orders">Export Orders CSV</button>
          <button type="button" class="btn secondary" id="admin-export-products">Export Products CSV</button>
        </div>
      </header>

      <section class="admin-neo-metrics">
        <article class="admin-neo-card">
          <p class="admin-neo-label">Total Orders</p>
          <p class="admin-neo-value">${stats.totalOrders || 0}</p>
          <p class="metric-sub ${trendClass(stats.orderTrendPct || 0)}">${trendPrefix(stats.orderTrendPct || 0)}${stats.orderTrendPct || 0}% vs yesterday</p>
        </article>
        <article class="admin-neo-card">
          <p class="admin-neo-label">Total Revenue</p>
          <p class="admin-neo-value">${formatINR(stats.totalRevenue || 0)}</p>
          <p class="metric-sub ${trendClass(stats.revenueTrendPct || 0)}">${trendPrefix(stats.revenueTrendPct || 0)}${stats.revenueTrendPct || 0}% vs yesterday</p>
        </article>
        <article class="admin-neo-card">
          <p class="admin-neo-label">Paid Orders</p>
          <p class="admin-neo-value">${paidOrdersCount}</p>
          <p class="metric-sub">Paid Revenue ${formatINR(paidRevenue)}</p>
        </article>
        <article class="admin-neo-card">
          <p class="admin-neo-label">Pending Payments</p>
          <p class="admin-neo-value">${stats.pendingPayments || 0}</p>
          <p class="metric-sub">Needs payment confirmation</p>
        </article>
        <article class="admin-neo-card">
          <p class="admin-neo-label">Total Products</p>
          <p class="admin-neo-value">${stats.totalProducts || 0}</p>
          <p class="metric-sub">Low stock: ${stats.lowStockCount || 0}</p>
        </article>
        <article class="admin-neo-card">
          <p class="admin-neo-label">Total Users</p>
          <p class="admin-neo-value">${stats.totalUsers || 0}</p>
          <p class="metric-sub">Customers registered</p>
        </article>
        <article class="admin-neo-card">
          <p class="admin-neo-label">In Stock</p>
          <p class="admin-neo-value">${inStockCount}</p>
          <p class="metric-sub">Ready to sell</p>
        </article>
        <article class="admin-neo-card">
          <p class="admin-neo-label">Out of Stock</p>
          <p class="admin-neo-value">${outOfStockCount}</p>
          <p class="metric-sub">Requires restock</p>
        </article>
      </section>

      <section class="admin-neo-layout">
        <article class="admin-neo-panel admin-neo-inventory">
          <div class="admin-neo-panel-head">
            <p class="admin-neo-kicker">Inventory Section</p>
            <h3>Products and Cost Tracking</h3>
          </div>
          <div class="admin-neo-inventory-list">
            ${
              inventoryPreview
                .map((product) => {
                  const stock = Number(product.stock || 0);
                  const costPrice = Math.max(
                    0,
                    Math.round(Number(product.price || 0) * 0.65),
                  );
                  const stockBadgeClass = stock > 0 ? "success" : "danger";
                  const stockBadgeLabel =
                    stock > 0 ? "In Stock" : "Out of Stock";

                  return `
                    <article class="admin-neo-item-card">
                      <div class="admin-neo-item-head">
                        <div>
                          <p class="admin-neo-item-kicker">Product</p>
                          <h4>${product.name}</h4>
                          <p class="admin-neo-item-cat">${product.category || "General"}</p>
                        </div>
                        <span class="badge ${stockBadgeClass}">${stockBadgeLabel}</span>
                      </div>
                      <div class="admin-neo-item-metrics">
                        <p><span>Selling Price</span><strong>${formatINR(product.price || 0)}</strong></p>
                        <p><span>Cost Price</span><strong>${formatINR(costPrice)}</strong></p>
                        <p><span>Stock Qty</span><strong>${stock}</strong></p>
                      </div>
                    </article>
                  `;
                })
                .join("") ||
              '<p class="admin-empty">No products available right now.</p>'
            }
          </div>
        </article>

        <div class="admin-neo-side-stack">
          <article class="admin-neo-panel coupon-admin-panel">
            <h3>Coupon Studio</h3>
            <p class="admin-neo-sub">Create and manage discount campaigns for checkout conversion.</p>
            <div class="coupon-admin-stats">
              <span class="badge success">Active: ${activeCouponsCount}</span>
              <span class="badge ${expiredCouponsCount ? "danger" : ""}">Expired: ${expiredCouponsCount}</span>
            </div>
            <form id="admin-coupon-form" class="coupon-admin-form">
              <div class="inline">
                <input type="text" name="code" placeholder="Code (e.g. SAVE20)" required />
                <select name="discountType" required>
                  <option value="percent">Percent %</option>
                  <option value="flat">Flat INR</option>
                </select>
                <input type="number" min="0" step="0.01" name="discountValue" placeholder="Value" required />
              </div>
              <div class="inline">
                <input type="number" min="0" step="0.01" name="minOrderAmount" placeholder="Min Order" />
                <input type="number" min="0" step="0.01" name="maxDiscountAmount" placeholder="Max Discount (optional)" />
                <input type="date" name="expiresAt" />
              </div>
              <input type="text" name="description" placeholder="Description" />
              <button type="submit">Create Coupon</button>
            </form>
            <div class="coupon-admin-table-wrap">
              <table class="table coupon-admin-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Offer</th>
                    <th>Min Order</th>
                    <th>Expiry</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${couponRows || '<tr><td colspan="6">No coupons yet</td></tr>'}
                </tbody>
              </table>
            </div>
          </article>

          <article class="admin-neo-panel admin-neo-summary-panel">
            <h3>Top Selling Products</h3>
            <ul class="admin-list">
              ${
                (stats.topProducts || [])
                  .map(
                    (item) =>
                      `<li>${item.name} <span>${item.quantitySold} sold | ${formatINR(item.revenue)}</span></li>`,
                  )
                  .join("") || '<li class="admin-empty">No sales data yet</li>'
              }
            </ul>
          </article>

          <article class="admin-neo-panel admin-neo-summary-panel">
            <h3>Category-wise Revenue</h3>
            <ul class="admin-list">
              ${categoryRows || '<li class="admin-empty">No paid orders yet</li>'}
            </ul>
          </article>

          <article class="admin-neo-panel admin-neo-audit-panel">
            <h3>Admin Audit Log</h3>
            <ul class="admin-list audit-log-list">
              ${
                recentLogs
                  .map(
                    (log) =>
                      `<li><time class="audit-log-time" datetime="${new Date(log.at).toISOString()}">${new Date(log.at).toLocaleString()}</time><span class="audit-log-detail">${log.action} - ${log.detail || ""}</span></li>`,
                  )
                  .join("") ||
                '<li class="admin-empty">No admin activity yet</li>'
              }
            </ul>
          </article>
        </div>
      </section>
    </section>
  `;

  qs("#admin-export-orders")?.addEventListener("click", () => {
    const rows = [
      [
        "OrderID",
        "Customer",
        "Email",
        "Phone",
        "City",
        "Total",
        "Status",
        "PaymentMethod",
        "PaymentStatus",
        "Date",
      ],
      ...orders.map((order) => [
        order._id,
        order.user?.name || "N/A",
        order.user?.email || "N/A",
        order.shippingAddress?.phone || "N/A",
        order.shippingAddress?.city || "N/A",
        order.totalPrice,
        order.status,
        order.paymentMethod,
        order.paymentStatus,
        new Date(order.createdAt).toLocaleString(),
      ]),
    ];
    downloadCsv("admin-orders-report.csv", rows);
    if (window.showToast) window.showToast("Orders CSV Exported", "success");
  });

  qs("#admin-export-products")?.addEventListener("click", () => {
    const rows = [
      ["ProductID", "Name", "Category", "Price", "Stock", "Rating", "Reviews"],
      ...products.map((p) => [
        p._id,
        p.name,
        p.category,
        p.price,
        p.stock,
        p.rating || 0,
        p.numReviews || 0,
      ]),
    ];
    downloadCsv("admin-products-report.csv", rows);
    if (window.showToast) window.showToast("Products CSV Exported", "success");
  });

  qs("#admin-coupon-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;

    const payload = {
      code: String(form.code.value || "")
        .trim()
        .toUpperCase(),
      description: String(form.description.value || "").trim(),
      discountType: form.discountType.value,
      discountValue: Number(form.discountValue.value || 0),
      minOrderAmount: Number(form.minOrderAmount.value || 0),
      maxDiscountAmount: Number(form.maxDiscountAmount.value || 0),
      expiresAt: form.expiresAt.value || null,
      isActive: true,
    };

    await api("/coupons", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    appendAdminLog("Create Coupon", payload.code);
    if (window.showToast) window.showToast("Coupon created", "success");
    await initAdminDashboard();
  });

  mount.querySelectorAll("[data-coupon-toggle]").forEach((button) => {
    button.addEventListener("click", async () => {
      const couponId = button.dataset.couponToggle;
      const isActive = button.dataset.nextActive === "true";

      await api(`/coupons/${couponId}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      });

      appendAdminLog(
        "Toggle Coupon",
        `${couponId} -> ${isActive ? "active" : "inactive"}`,
      );
      if (window.showToast) {
        window.showToast(
          isActive ? "Coupon enabled" : "Coupon disabled",
          "success",
        );
      }
      await initAdminDashboard();
    });
  });

  mount.querySelectorAll("[data-coupon-delete]").forEach((button) => {
    button.addEventListener("click", async () => {
      const couponId = button.dataset.couponDelete;
      if (!window.confirm("Delete this coupon?")) return;

      await api(`/coupons/${couponId}`, {
        method: "DELETE",
      });

      appendAdminLog("Delete Coupon", couponId);
      if (window.showToast) window.showToast("Coupon deleted", "success");
      await initAdminDashboard();
    });
  });
};

const initProductManagement = async () => {
  const tableWrap = qs("#product-table-wrap");
  const form = qs("#product-form");
  if (!tableWrap || !form) return;
  if (!requireAdmin()) return;

  const toDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Unable to read image file"));
      reader.readAsDataURL(file);
    });

  const ADMIN_LOG_KEY = "gc_admin_audit_logs";

  const appendAdminLog = (action, detail = "") => {
    const current = JSON.parse(localStorage.getItem(ADMIN_LOG_KEY) || "[]");
    current.unshift({ at: new Date().toISOString(), action, detail });
    localStorage.setItem(ADMIN_LOG_KEY, JSON.stringify(current.slice(0, 120)));
  };

  const toCsv = (rows) => {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    return rows.map((row) => row.map(esc).join(",")).join("\n");
  };

  const downloadCsv = (fileName, rows) => {
    const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const state = {
    products: [],
    orders: [],
    keyword: "",
    category: "",
  };

  const buildSalesMap = () => {
    const salesMap = new Map();
    state.orders.forEach((order) => {
      (order.orderItems || []).forEach((item) => {
        const key = String(item.product);
        const prev = salesMap.get(key) || { qty: 0, revenue: 0 };
        prev.qty += Number(item.quantity || 0);
        prev.revenue += Number(item.price || 0) * Number(item.quantity || 0);
        salesMap.set(key, prev);
      });
    });
    return salesMap;
  };

  const renderProducts = () => {
    const salesMap = buildSalesMap();
    const categories = [
      ...new Set(state.products.map((p) => p.category)),
    ].sort();

    const filtered = state.products.filter((product) => {
      const matchesKeyword = `${product.name} ${product.description}`
        .toLowerCase()
        .includes(state.keyword.toLowerCase());
      const matchesCategory =
        !state.category || product.category === state.category;
      return matchesKeyword && matchesCategory;
    });

    const lowStockItems = state.products
      .filter((p) => p.stock <= 10)
      .sort((a, b) => a.stock - b.stock);

    tableWrap.innerHTML = `
      <div class="panel admin-tools">
        <div class="inline">
          <input id="product-search" type="search" placeholder="Search by name or description" value="${state.keyword}" />
          <select id="product-category-filter">
            <option value="">All Categories</option>
            ${categories
              .map(
                (c) =>
                  `<option value="${c}" ${state.category === c ? "selected" : ""}>${c}</option>`,
              )
              .join("")}
          </select>
          <button type="button" class="btn secondary" id="product-export-btn">Export CSV</button>
        </div>
      </div>

      <div class="panel admin-alert-panel">
        <h3>Low Stock Alerts</h3>
        <ul class="admin-list">
          ${
            lowStockItems
              .slice(0, 8)
              .map(
                (item) =>
                  `<li>${item.name}<span>${item.stock <= 0 ? "Out of Stock" : `${item.stock} left`}</span></li>`,
              )
              .join("") || "<li>No low stock alerts</li>"
          }
        </ul>
      </div>

      <table class="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Inventory</th>
            <th>Performance</th>
            <th>Quick Edit</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${filtered
            .map((product) => {
              const perf = salesMap.get(String(product._id)) || {
                qty: 0,
                revenue: 0,
              };
              const stockBadgeClass =
                product.stock <= 0
                  ? "danger"
                  : product.stock <= 10
                    ? ""
                    : "success";
              const stockLabel =
                product.stock <= 0
                  ? "Out of Stock"
                  : product.stock <= 10
                    ? `Low Stock (${product.stock})`
                    : `In Stock (${product.stock})`;

              return `
                <tr>
                  <td>
                    <strong>${product.name}</strong>
                    <p style="margin:0.2rem 0 0; color:#6d655a;">${product.description.slice(0, 72)}...</p>
                  </td>
                  <td>${product.category}</td>
                  <td><span class="badge ${stockBadgeClass}">${stockLabel}</span></td>
                  <td>
                    <p style="margin:0;">Sold: ${perf.qty}</p>
                    <p style="margin:0; color:#6d655a;">Revenue: ${formatINR(perf.revenue)}</p>
                  </td>
                  <td>
                    <div class="inline">
                      <input type="number" min="0" class="quick-price" data-id="${product._id}" value="${product.price}" style="max-width:110px;" />
                      <input type="number" min="0" class="quick-stock" data-id="${product._id}" value="${product.stock}" style="max-width:90px;" />
                      <button type="button" class="btn secondary" data-update="${product._id}">Save</button>
                    </div>
                  </td>
                  <td><button type="button" data-del="${product._id}">Delete</button></td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    `;

    qs("#product-search")?.addEventListener("input", (event) => {
      state.keyword = event.target.value;
      renderProducts();
    });

    qs("#product-category-filter")?.addEventListener("change", (event) => {
      state.category = event.target.value;
      renderProducts();
    });

    qs("#product-export-btn")?.addEventListener("click", () => {
      const rows = [
        ["ProductID", "Name", "Category", "Price", "Stock", "CreatedAt"],
        ...filtered.map((p) => [
          p._id,
          p.name,
          p.category,
          p.price,
          p.stock,
          new Date(p.createdAt).toLocaleString(),
        ]),
      ];
      downloadCsv("product-management-report.csv", rows);
      appendAdminLog("Export", "Products CSV");
      if (window.showToast)
        window.showToast("Products CSV Exported", "success");
    });

    tableWrap.querySelectorAll("[data-del]").forEach((button) => {
      button.addEventListener("click", async () => {
        const product = state.products.find(
          (p) => p._id === button.dataset.del,
        );
        if (
          !window.confirm(`Delete product: ${product?.name || "this item"}?`)
        ) {
          return;
        }

        await api(`/products/${button.dataset.del}`, { method: "DELETE" });
        appendAdminLog("Delete Product", product?.name || button.dataset.del);
        if (window.showToast) window.showToast("Product Deleted", "success");
        await load();
      });
    });

    tableWrap.querySelectorAll("[data-update]").forEach((button) => {
      button.addEventListener("click", async () => {
        const id = button.dataset.update;
        const priceEl = qs(`.quick-price[data-id=\"${id}\"]`);
        const stockEl = qs(`.quick-stock[data-id=\"${id}\"]`);
        const nextPrice = Number(priceEl?.value || 0);
        const nextStock = Number(stockEl?.value || 0);

        await api(`/products/${id}`, {
          method: "PUT",
          body: JSON.stringify({ price: nextPrice, stock: nextStock }),
        });

        const product = state.products.find((p) => p._id === id);
        appendAdminLog(
          "Quick Update Product",
          `${product?.name || id} -> Price ${nextPrice}, Stock ${nextStock}`,
        );
        if (window.showToast) window.showToast("Product Updated", "success");
        await load();
      });
    });
  };

  const load = async () => {
    state.products = await api("/products").catch(() => []);
    state.orders = await api("/orders").catch(() =>
      getStoredReceipts().map((receipt) => ({
        _id: receipt.orderId,
        status: receipt.status || "Placed",
        paymentStatus: receipt.paymentStatus || "pending",
        paymentMethod: receipt.paymentMethod || "COD",
        totalPrice: receipt.grandTotal || 0,
        createdAt: receipt.createdAt,
        orderItems: receipt.items || [],
      })),
    );
    renderProducts();
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const imageUrl = (form.imageUrl?.value || "").trim();
      const imageFile = form.imageFile?.files?.[0];
      const uploadedImage = imageFile ? await toDataUrl(imageFile) : "";
      const finalImage = imageUrl || uploadedImage;

      const payload = {
        name: form.name.value,
        description: form.description.value,
        price: Number(form.price.value),
        category: form.category.value,
        stock: Number(form.stock.value),
        sizes: form.sizes.value
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean),
        colors: form.colors.value
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean),
        images: finalImage ? [finalImage] : [],
      };

      if (!payload.name) throw new Error("Product name is required");
      if (!payload.description) throw new Error("Description is required");
      if (!payload.price) throw new Error("Price is required");
      if (!payload.stock) throw new Error("Stock is required");
      if (!payload.images[0]) {
        throw new Error("Please provide an image URL or upload a photo");
      }

      await api("/products", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      appendAdminLog("Add Product", payload.name);
      if (window.showToast) {
        window.showToast("Product Added Successfully👍", "success");
      }
      form.reset();
      load();
    } catch (error) {
      if (window.showToast) {
        window.showToast(error.message || "Failed to add product", "error");
      }
      console.error("Product creation error:", error);
    }
  });

  load();
};

const initOrderManagement = async () => {
  const mount = qs("#orders-table-wrap");
  if (!mount) return;
  if (!requireAdmin()) return;

  const ADMIN_LOG_KEY = "gc_admin_audit_logs";

  const appendAdminLog = (action, detail = "") => {
    const current = JSON.parse(localStorage.getItem(ADMIN_LOG_KEY) || "[]");
    current.unshift({ at: new Date().toISOString(), action, detail });
    localStorage.setItem(ADMIN_LOG_KEY, JSON.stringify(current.slice(0, 120)));
  };

  const toCsv = (rows) => {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    return rows.map((row) => row.map(esc).join(",")).join("\n");
  };

  const downloadCsv = (fileName, rows) => {
    const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const state = {
    orders: [],
    filters: {
      keyword: "",
      status: "",
      paymentMethod: "",
      paymentStatus: "",
      from: "",
      to: "",
    },
  };

  const statusOptions = [
    "Placed",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];
  const paymentStatuses = ["pending", "paid", "failed"];

  const matchDate = (orderDate) => {
    const value = new Date(orderDate);
    if (state.filters.from) {
      const fromDate = new Date(state.filters.from);
      if (value < fromDate) return false;
    }
    if (state.filters.to) {
      const toDate = new Date(state.filters.to);
      toDate.setHours(23, 59, 59, 999);
      if (value > toDate) return false;
    }
    return true;
  };

  const getFilteredOrders = () =>
    state.orders.filter((order) => {
      const blob =
        `${order._id} ${order.user?.name || ""} ${order.shippingAddress?.phone || ""} ${order.shippingAddress?.city || ""}`.toLowerCase();
      const matchesKeyword = blob.includes(state.filters.keyword.toLowerCase());
      const matchesStatus =
        !state.filters.status || order.status === state.filters.status;
      const matchesMethod =
        !state.filters.paymentMethod ||
        order.paymentMethod === state.filters.paymentMethod;
      const matchesPayment =
        !state.filters.paymentStatus ||
        order.paymentStatus === state.filters.paymentStatus;
      return (
        matchesKeyword &&
        matchesStatus &&
        matchesMethod &&
        matchesPayment &&
        matchDate(order.createdAt)
      );
    });

  const render = () => {
    const filtered = getFilteredOrders();
    const pendingQueue = state.orders.filter(
      (o) => o.paymentStatus === "pending",
    );

    mount.innerHTML = `
      <div class="panel admin-tools">
        <div class="inline">
          <input id="order-search" type="search" placeholder="Search by order id, name, phone, city" value="${state.filters.keyword}" />
          <select id="order-status-filter">
            <option value="">All Statuses</option>
            ${statusOptions
              .map(
                (status) =>
                  `<option value="${status}" ${state.filters.status === status ? "selected" : ""}>${status}</option>`,
              )
              .join("")}
          </select>
          <select id="order-method-filter">
            <option value="">All Methods</option>
            ${["COD", "RAZORPAY"]
              .map(
                (method) =>
                  `<option value="${method}" ${state.filters.paymentMethod === method ? "selected" : ""}>${method}</option>`,
              )
              .join("")}
          </select>
          <select id="order-payment-filter">
            <option value="">All Payment States</option>
            ${paymentStatuses
              .map(
                (status) =>
                  `<option value="${status}" ${state.filters.paymentStatus === status ? "selected" : ""}>${status}</option>`,
              )
              .join("")}
          </select>
        </div>
        <div class="inline" style="margin-top:0.6rem;">
          <label>From<input type="date" id="order-date-from" value="${state.filters.from}" /></label>
          <label>To<input type="date" id="order-date-to" value="${state.filters.to}" /></label>
          <select id="bulk-status-select">
            <option value="">Bulk Status Update</option>
            ${statusOptions.map((s) => `<option value="${s}">${s}</option>`).join("")}
          </select>
          <button type="button" id="bulk-apply-btn">Apply to Selected</button>
          <button type="button" class="btn secondary" id="orders-export-btn">Export CSV</button>
        </div>
      </div>

      <div class="panel admin-alert-panel">
        <h3>Pending Payment Queue (${pendingQueue.length})</h3>
        <ul class="admin-list">
          ${
            pendingQueue
              .slice(0, 8)
              .map(
                (order) =>
                  `<li>Order ${order._id.slice(-6).toUpperCase()}<span>${order.paymentMethod} | ${formatINR(order.totalPrice)}</span></li>`,
              )
              .join("") || "<li>No pending payments</li>"
          }
        </ul>
      </div>

      <table class="table">
        <thead>
          <tr>
            <th><input type="checkbox" id="select-all-orders" /></th>
            <th>Order</th>
            <th>Customer</th>
            <th>Total</th>
            <th>Status</th>
            <th>Payment</th>
            <th>Payment Control</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          ${filtered
            .map(
              (order) => `
                <tr>
                  <td><input type="checkbox" class="order-select" value="${order._id}" /></td>
                  <td>
                    <strong>${order._id.slice(-6).toUpperCase()}</strong>
                    <p style="margin:0.2rem 0 0; color:#6d655a;">${order.shippingAddress?.city || "N/A"}</p>
                  </td>
                  <td>
                    <strong>${order.user?.name || "N/A"}</strong>
                    <p style="margin:0.2rem 0 0; color:#6d655a;">${order.shippingAddress?.phone || "N/A"}</p>
                  </td>
                  <td>${formatINR(order.totalPrice)}</td>
                  <td>
                    <select data-status="${order._id}">
                      ${statusOptions
                        .map(
                          (status) =>
                            `<option value="${status}" ${order.status === status ? "selected" : ""}>${status}</option>`,
                        )
                        .join("")}
                    </select>
                  </td>
                  <td>
                    <p style="margin:0;">${order.paymentMethod}</p>
                    <p style="margin:0.2rem 0 0;" class="badge ${order.paymentStatus === "paid" ? "success" : ""}">${order.paymentStatus}</p>
                  </td>
                  <td>
                    <div class="inline">
                      <select data-payment="${order._id}">
                        ${paymentStatuses
                          .map(
                            (paymentStatus) =>
                              `<option value="${paymentStatus}" ${order.paymentStatus === paymentStatus ? "selected" : ""}>${paymentStatus}</option>`,
                          )
                          .join("")}
                      </select>
                      <button type="button" class="btn secondary" data-verify="${order._id}">Verify</button>
                    </div>
                  </td>
                  <td>${new Date(order.createdAt).toLocaleDateString()}</td>
                </tr>
              `,
            )
            .join("")}
        </tbody>
      </table>
    `;

    qs("#order-search")?.addEventListener("input", (event) => {
      state.filters.keyword = event.target.value;
      render();
    });
    qs("#order-status-filter")?.addEventListener("change", (event) => {
      state.filters.status = event.target.value;
      render();
    });
    qs("#order-method-filter")?.addEventListener("change", (event) => {
      state.filters.paymentMethod = event.target.value;
      render();
    });
    qs("#order-payment-filter")?.addEventListener("change", (event) => {
      state.filters.paymentStatus = event.target.value;
      render();
    });
    qs("#order-date-from")?.addEventListener("change", (event) => {
      state.filters.from = event.target.value;
      render();
    });
    qs("#order-date-to")?.addEventListener("change", (event) => {
      state.filters.to = event.target.value;
      render();
    });

    qs("#orders-export-btn")?.addEventListener("click", () => {
      const rows = [
        [
          "OrderID",
          "Customer",
          "Phone",
          "City",
          "Total",
          "Status",
          "PaymentMethod",
          "PaymentStatus",
          "CreatedAt",
        ],
        ...filtered.map((order) => [
          order._id,
          order.user?.name || "N/A",
          order.shippingAddress?.phone || "N/A",
          order.shippingAddress?.city || "N/A",
          order.totalPrice,
          order.status,
          order.paymentMethod,
          order.paymentStatus,
          new Date(order.createdAt).toLocaleString(),
        ]),
      ];
      downloadCsv("order-management-report.csv", rows);
      appendAdminLog("Export", "Orders CSV");
      if (window.showToast) window.showToast("Orders CSV Exported", "success");
    });

    qs("#select-all-orders")?.addEventListener("change", (event) => {
      mount.querySelectorAll(".order-select").forEach((checkbox) => {
        checkbox.checked = event.target.checked;
      });
    });

    qs("#bulk-apply-btn")?.addEventListener("click", async () => {
      const nextStatus = qs("#bulk-status-select")?.value;
      const selectedIds = [
        ...mount.querySelectorAll(".order-select:checked"),
      ].map((checkbox) => checkbox.value);

      if (!nextStatus) {
        if (window.showToast)
          window.showToast("Select a status first", "error");
        return;
      }
      if (!selectedIds.length) {
        if (window.showToast)
          window.showToast("Select at least one order", "error");
        return;
      }
      if (
        !window.confirm(`Update ${selectedIds.length} orders to ${nextStatus}?`)
      ) {
        return;
      }

      await Promise.all(
        selectedIds.map((id) =>
          api(`/orders/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status: nextStatus }),
          }),
        ),
      );
      appendAdminLog(
        "Bulk Status Update",
        `${selectedIds.length} orders -> ${nextStatus}`,
      );
      if (window.showToast) window.showToast("Bulk status updated", "success");
      await load();
    });

    mount.querySelectorAll("[data-status]").forEach((select) => {
      select.addEventListener("change", async () => {
        await api(`/orders/${select.dataset.status}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: select.value }),
        });
        appendAdminLog(
          "Order Status Updated",
          `${select.dataset.status} -> ${select.value}`,
        );
        if (window.showToast)
          window.showToast("Order status updated", "success");
      });
    });

    mount.querySelectorAll("[data-verify]").forEach((button) => {
      button.addEventListener("click", async () => {
        const id = button.dataset.verify;
        const paymentSelect = qs(`select[data-payment=\"${id}\"]`);
        const paymentStatus = paymentSelect?.value || "pending";

        await api(`/orders/${id}/payment-status`, {
          method: "PATCH",
          body: JSON.stringify({ paymentStatus }),
        });

        appendAdminLog("Payment Status Updated", `${id} -> ${paymentStatus}`);
        if (window.showToast)
          window.showToast("Payment status updated", "success");
        await load();
      });
    });
  };

  const load = async () => {
    state.orders = await api("/orders").catch(() =>
      getStoredReceipts().map((receipt) => ({
        _id: receipt.orderId,
        status: receipt.status || "Placed",
        paymentStatus: receipt.paymentStatus || "pending",
        paymentMethod: receipt.paymentMethod || "COD",
        totalPrice: receipt.grandTotal || 0,
        createdAt: receipt.createdAt,
        orderItems: receipt.items || [],
      })),
    );
    render();
  };

  load();
};

const init = async () => {
  try {
    if (page === "home") {
      await renderOrderSuccessPanel();
      initPromoRotator();
      await loadProducts();
    }
    if (page === "orders") {
      await renderOrderSuccessPanel();
      await initOrdersPanel();
    }
    if (page === "login") initLogin();
    if (page === "product") await initProductPage();
    if (page === "cart") await initCart();
    if (page === "checkout") await initCheckout();
    if (page === "dashboard") await initDashboard();
    if (page === "admin") await initAdminDashboard();
    if (page === "manage-products") await initProductManagement();
    if (page === "manage-orders") await initOrderManagement();
    if (page === "order-confirmation") await renderOrderConfirmationPage();
  } catch (error) {
    console.error(error);
    alert(error.message);
  }
};

init();
