# Multi Courier Integration Platform

## Overview

This project is a backend logistics integration platform built using Node.js, Express.js, and MongoDB.

The system exposes unified courier-agnostic REST APIs to internal consumers while abstracting courier-specific integrations behind adapter-based implementations.

Currently supported courier:

* UrbaneBolt (UAT Integration)

The architecture is designed to support onboarding additional courier partners such as:

* Delhivery
* Shiprocket
* Bluedart
* DTDC

without changing controllers, routes, or business logic.

---

# Features

* Unified courier-agnostic REST APIs
* Pluggable courier architecture
* Real UrbaneBolt UAT integration
* Shipment creation
* Shipment tracking
* Shipment cancellation
* MongoDB persistence
* Append-only tracking history
* Bulk order processing
* Concurrent bulk execution
* Idempotent order creation
* Centralized error handling
* Config-driven environment setup

---

# Tech Stack

* Node.js
* Express.js
* MongoDB Atlas
* Mongoose
* Axios

---

# Project Structure

```txt
src/
├── config/
├── controllers/
├── middlewares/
├── models/
├── routes/
├── services/
│   ├── couriers/
│   │   └── urbanebolt/
│   └── courierFactory.js
├── utils/
├── app.js
└── server.js
```

---

# Setup Instructions

## 1. Clone Repository

```bash
git clone <repo-url>
cd multi-courier-platform
```

---

## 2. Install Dependencies

```bash
npm install
```

---

## 3. Create Environment File

Create:


.env

Add:

  
env

| Variable | Description |
|-----------|-------------|
| PORT | Application Port |
| MONGO_URI | MongoDB Connection String |
| URBANEBOLT_BASE_URL | Courier API Base URL |
| URBANEBOLT_USERNAME | Courier Username |
| URBANEBOLT_PASSWORD | Courier Password |
| REQUEST_TIMEOUT | API Timeout |
| RETRY_COUNT | Retry Attempts |

---

# Supported Couriers

| Courier | Status |
|----------|--------|
| UrbaneBolt | Implemented |
| MockCourier | Implemented |
| Delhivery | Planned |
| Shiprocket | Planned |

## 4. Start Application

```bash
npm run dev
```

Expected:

```txt
MongoDB Connected
Server running on port 5000
```

---

# API Endpoints

## Create Order

### POST

```txt
/api/v1/orders
```

---

## Track Order

### GET

```txt
/api/v1/orders/:order_id/track
```

---

## Cancel Order

### POST

```txt
/api/v1/orders/:order_id/cancel
```

---

## Bulk Create Orders

### POST

```txt
/api/v1/orders/bulk
```

---

# Unified Internal Payload

Consumers interact with a normalized internal schema.

Consumers DO NOT know:

* courier payload formats
* AWB numbers
* courier-specific APIs

Example:

```json
{
  "courier_partner": "urbanebolt",
  "order_id": "ORDER5001",
  "payment_mode": "PREPAID"
}
```

---

# MongoDB Collections

## orders

Stores:

* internal order ID
* courier partner
* AWB number
* shipment status
* request payload
* response payload
* timestamps

---

## trackinghistories

Append-only shipment tracking events.

Stores:

* order_id
* awb_number
* shipment status
* raw courier payload
* timestamps

---

# Bulk Processing

Bulk orders are processed concurrently using:

```javascript
Promise.allSettled()
```

This enables:

* partial success handling
* per-order error reporting
* resilience against courier failures

---

# Error Handling

Normalized error responses:

```json
{
  "success": false,
  "error": {
    "code": "UNSUPPORTED_COURIER",
    "message": "Unsupported courier partner"
  }
}
```

---

# Idempotency

The platform prevents duplicate shipment creation using:

```txt
(order_id + courier_partner)
```

unique combination checks.

---

# How to Add a New Courier

## Step 1

Create new courier adapter:

```txt
src/services/couriers/dhl/
```

---

## Step 2

Implement common methods:

* authenticate()
* createShipment()
* trackShipment()
* cancelShipment()

---

## Step 3

Register courier in:

```txt
src/services/courierFactory.js
```

---

## Step 4

No controller or route changes required.

---

# Assumptions

* MongoDB Atlas used for persistence
* UrbaneBolt UAT APIs may occasionally fail
* Internal consumers use order_id only
* AWB remains internal to courier integrations
* Bulk processing handled in-request for simplicity

---

# Sample Success Response 

{
  "success": true,
  "data": {
    "order_id": "ORDER5001",
    "awb_number": "200000006559",
    "status": "CREATED"
  }
}

# Sample Error Response

{
  "success": false,
  "error": {
    "code": "UNSUPPORTED_COURIER",
    "message": "Unsupported courier partner",
    "supported_couriers": [
      "urbanebolt",
      "mockcourier"
    ]
  }
} 

# Tradeoffs

Current implementation processes bulk requests inside the HTTP request lifecycle.


This simplified implementation was chosen for assignment scope and readability.
