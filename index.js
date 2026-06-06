const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// --- CORS ---
app.use(cors());

// --- Mock Order Data ---
const ORDER_STATUSES = [
  {
    status: "Processing",
    message:
      "Your order has been received and is currently being processed by our warehouse team.",
  },
  {
    status: "Confirmed",
    message:
      "Your order has been confirmed and is being prepared for shipment.",
  },
  {
    status: "Shipped",
    message:
      "Your order is on its way! It has been handed over to the courier and is currently in transit to your location.",
  },
  {
    status: "Out for Delivery",
    message:
      "Great news! Your order is out for delivery and should arrive at your doorstep today.",
  },
  {
    status: "Delivered",
    message:
      "Your order has been successfully delivered. We hope you enjoy your purchase!",
  },
  {
    status: "Cancelled",
    message:
      "This order has been cancelled. If you did not request this, please contact support immediately.",
  },
];

// Deterministically pick a status based on orderId so the same ID always
// returns the same mock status (makes testing predictable).
function getMockOrder(orderId) {
  const hash = [...String(orderId)].reduce(
    (acc, ch) => acc + ch.charCodeAt(0),
    0
  );
  const entry = ORDER_STATUSES[hash % ORDER_STATUSES.length];
  const estimatedDelivery = new Date(
    Date.now() + (hash % 7) * 24 * 60 * 60 * 1000
  )
    .toISOString()
    .split("T")[0];

  return {
    orderId,
    status: entry.status,
    message: entry.message,
    estimatedDelivery,
    lastUpdated: new Date().toISOString(),
    carrier: ["FedEx", "UPS", "DHL", "USPS"][hash % 4],
    trackingNumber: `TRK${String(hash).padStart(9, "0")}`,
  };
}

// --- GET /api/order-status ---
app.get("/api/order-status", (req, res) => {
  const { orderId } = req.query;

  // Validate orderId
  if (!orderId || !orderId.trim()) {
    return res.status(400).json({
      error: "Bad Request",
      message: "Missing required query parameter: orderId",
    });
  }

  // Optional Bearer token check — just demonstrates the header is read.
  // In production you'd validate against a real secret.
  const authHeader = req.headers["authorization"] || "";
  const isAuthenticated = authHeader.startsWith("Bearer ");
  const apiKey = isAuthenticated ? authHeader.slice(7) : null;

  const orderData = getMockOrder(orderId.trim());

  return res.status(200).json({
    ...orderData,
    // Surface auth metadata so callers can verify the header was received
    auth: {
      provided: isAuthenticated,
      keyPreview: apiKey ? `${apiKey.slice(0, 4)}****` : null,
    },
  });
});

// --- GET /api/orders ---
app.get("/api/orders", (req, res) => {
  const sampleIds = ["1001", "54321", "99999", "A1B2C", "ORD-77", "98765", "XYZ-123", "45678"];
  const orders = sampleIds.map(id => getMockOrder(id));
  res.status(200).json({ orders });
});

const path = require("path");

// --- Static UI ---
app.use(express.static(path.join(__dirname, "public")));

// --- Health check ---
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Order Status API is running." });
});

// --- 404 catch-all ---
app.use((req, res) => {
  res.status(404).json({ error: "Not Found", path: req.path });
});

app.listen(PORT, () => {
  console.log(`✅  Order Status API listening on http://localhost:${PORT}`);
  console.log(
    `   Try: GET http://localhost:${PORT}/api/order-status?orderId=12345`
  );
});
