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


## Curl requests

  1. Tracking

  curl --location 'http://localhost:5000/api/v1/orders/BULK9002/track'

  2. Create Order

  curl --location 'http://localhost:5000/api/v1/orders' \
--header 'Content-Type: application/json' \
--data-raw '{
  "courier_partner": "urbanebolt",
  "order_id": "ORDER619",
  "payment_mode": "PREPAID",
  "service_type": "NDD",
  "invoice": {
    "number": "INV5001",
    "date": "2026-05-28",
    "value": 100
  },

  "package": {
    "weight": 1,
    "length": 10,
    "breadth": 10,
    "height": 10,
    "pieces": 1
  },

  "customer": {
    "name": "John Doe",
    "phone": "9999999999",
    "email": "john@test.com"
  },

  "pickup": {
    "name": "Warehouse",
    "phone": "9999999999",
    "email": "warehouse@test.com",
    "address": "MG Road Bangalore Karnataka",
    "city": "Bangalore",
    "state": "Karnataka",
    "country": "INDIA",
    "pincode": 122017
  },

  "delivery": {
    "name": "John Doe",
    "phone": "9999999999",
    "email": "john@test.com",
    "address": "Anna Salai Chennai Tamil Nadu",
    "city": "Chennai",
    "state": "Tamil Nadu",
    "country": "INDIA",
    "pincode": 122001
  },

  "items": [
    {
      "name": "iPhone",
      "quantity": 1,
      "declared_value": 100
    }
  ]
}'

  3. Bulk Create Order

curl --location 'http://localhost:5000/api/v1/orders/bulk' \
--header 'Content-Type: application/json' \
--header 'Cookie: csrftoken=SuZfjeJQJQNlDaNxRJgaMqylRWlqogsL' \
--data-raw '{
  "orders": [
    {
      "courier_partner": "urbanebolt",

      "order_id": "BULK9001",

      "payment_mode": "PREPAID",

      "service_type": "NDD",

      "invoice": {
        "number": "INV9001",
        "date": "2026-05-28",
        "value": 100
      },

      "package": {
        "weight": 1,
        "length": 10,
        "breadth": 10,
        "height": 10,
        "pieces": 1
      },

      "customer": {
        "name": "John Doe",
        "phone": "9999999999",
        "email": "john@test.com"
      },

      "pickup": {
        "name": "Warehouse",
        "phone": "9999999999",
        "email": "warehouse@test.com",
        "address": "MG Road Bangalore Karnataka",
        "city": "Bangalore",
        "state": "Karnataka",
        "country": "INDIA",
        "pincode": 122017
      },

      "delivery": {
        "name": "John Doe",
        "phone": "9999999999",
        "email": "john@test.com",
        "address": "Anna Salai Chennai Tamil Nadu",
        "city": "Chennai",
        "state": "Tamil Nadu",
        "country": "INDIA",
        "pincode": 122001
      },

      "items": [
        {
          "name": "iPhone",
          "quantity": 1,
          "declared_value": 100
        }
      ]
    },

    {
      "courier_partner": "urbanebolt",

      "order_id": "BULK9002",

      "payment_mode": "PREPAID",

      "service_type": "NDD",

      "invoice": {
        "number": "INV9002",
        "date": "2026-05-28",
        "value": 200
      },

      "package": {
        "weight": 2,
        "length": 12,
        "breadth": 12,
        "height": 12,
        "pieces": 1
      },

      "customer": {
        "name": "Rahul Sharma",
        "phone": "8888888888",
        "email": "rahul@test.com"
      },

      "pickup": {
        "name": "Delhi Warehouse",
        "phone": "8888888888",
        "email": "warehouse@test.com",
        "address": "Connaught Place Delhi",
        "city": "Delhi",
        "state": "Delhi",
        "country": "INDIA",
        "pincode": 110001
      },

      "delivery": {
        "name": "Rahul Sharma",
        "phone": "8888888888",
        "email": "rahul@test.com",
        "address": "Whitefield Bangalore Karnataka",
        "city": "Bangalore",
        "state": "Karnataka",
        "country": "INDIA",
        "pincode": 122017
      },

      "items": [
        {
          "name": "Samsung TV",
          "quantity": 1,
          "declared_value": 200
        }
      ]
    }
  ]
}'

  4. Cancel

curl --location 'http://localhost:5000/api/v1/orders/BULK9002/cancel' \
--header 'Content-Type: application/json' \
--data '{
  "courier_partner": "urbanebolt"
}'

  5. Mockcourier

curl --location 'http://localhost:5000/api/v1/orders' \
--header 'Content-Type: application/json' \
--data '{
    "courier_partner": "mockcourier",
    "order_id": "MOCK1005",
    "payment_mode": "PREPAID"
}'

  6. Unsupported Courier

curl --location 'http://localhost:5000/api/v1/orders' \
--header 'Content-Type: application/json' \
--data-raw '{
  "courier_partner": "dhl",

  "order_id": "ORDER5001",

  "payment_mode": "PREPAID",

  "service_type": "NDD",

  "invoice": {
    "number": "INV5001",
    "date": "2026-05-28",
    "value": 100
  },

  "package": {
    "weight": 1,
    "length": 10,
    "breadth": 10,
    "height": 10,
    "pieces": 1
  },

  "customer": {
    "name": "John Doe",
    "phone": "9999999999",
    "email": "john@test.com"
  },

  "pickup": {
    "name": "Warehouse",
    "phone": "9999999999",
    "email": "warehouse@test.com",
    "address": "MG Road Bangalore Karnataka",
    "city": "Bangalore",
    "state": "Karnataka",
    "country": "INDIA",
    "pincode": 122017
  },

  "delivery": {
    "name": "John Doe",
    "phone": "9999999999",
    "email": "john@test.com",
    "address": "Anna Salai Chennai Tamil Nadu",
    "city": "Chennai",
    "state": "Tamil Nadu",
    "country": "INDIA",
    "pincode": 122001
  },

  "items": [
    {
      "name": "iPhone",
      "quantity": 1,
      "declared_value": 100
    }
  ]
}'