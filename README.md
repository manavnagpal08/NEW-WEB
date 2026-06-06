# Order Status Tracker API

A mock Express.js REST API for testing AI agents that need to query order status.

---

## Endpoint

### `GET /api/order-status`

| Parameter | Location | Required | Description |
|-----------|----------|----------|-------------|
| `orderId` | Query string | ✅ Yes | The order ID to look up |
| `Authorization` | Header | ❌ No | `Bearer <your-api-key>` — received and echoed back for security testing |

#### Example Request
```
GET /api/order-status?orderId=12345
Authorization: Bearer my-secret-key
```

#### Example Response
```json
{
  "orderId": "12345",
  "status": "Shipped",
  "message": "Your order is on its way! It has been handed over to the courier and is currently in transit to your location.",
  "estimatedDelivery": "2025-06-10",
  "lastUpdated": "2025-06-06T10:23:45.000Z",
  "carrier": "FedEx",
  "trackingNumber": "TRK000000532",
  "auth": {
    "provided": true,
    "keyPreview": "my-s****"
  }
}
```

**Note:** The same `orderId` always returns the same mocked status (deterministic hashing), making automated testing predictable.

---

## Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start
# or for auto-reload during development:
npm run dev

# 3. Test it
curl "http://localhost:3000/api/order-status?orderId=12345"
curl -H "Authorization: Bearer test-key-123" \
     "http://localhost:3000/api/order-status?orderId=99999"
```

Server starts on **http://localhost:3000** by default.  
Override the port: `PORT=8080 npm start`

---

## Deploy to Vercel (free, ~1 min)

```bash
# Install the Vercel CLI once
npm i -g vercel

# Deploy from the project folder
vercel

# Follow the prompts — your live URL will look like:
# https://order-status-api-xyz.vercel.app
```

The included `vercel.json` handles all routing automatically.

---

## Deploy to Render (free tier)

1. Push this folder to a GitHub repo.
2. Go to [render.com](https://render.com) → **New Web Service**.
3. Connect your repo, set:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment:** Node
4. Click **Deploy** — done. Your live URL will be shown in the dashboard.

---

## Error Responses

| HTTP Status | Cause |
|-------------|-------|
| `400` | `orderId` query param is missing or blank |
| `404` | Route not found |
