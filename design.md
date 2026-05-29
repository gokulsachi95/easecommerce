# DESIGN DOCUMENT

## Architecture Overview

The system follows a layered backend architecture with courier adapter abstraction.

```
Client
   ↓
Routes
   ↓
Controllers
   ↓
Order Service
   ↓
Courier Factory
   ↓
Courier Adapter
   ↓
External Courier API
```

---

# Design Patterns Used

## 1. Factory Pattern

Implemented using:

```txt
CourierFactory
```

Purpose:

* dynamically resolve courier implementation
* avoid controller/service changes when onboarding new couriers

Example:

```javascript
CourierFactory.getCourier("urbanebolt")
```

---

## 2. Adapter Pattern

Each courier integration implements a common interface:

* createShipment()
* trackShipment()
* cancelShipment()

This isolates courier-specific payloads and APIs from internal consumers.

---

# Courier-Agnostic API Design

Internal consumers interact using normalized APIs:

```txt
POST /api/v1/orders
GET /api/v1/orders/:order_id/track
POST /api/v1/orders/:order_id/cancel
```

Consumers never interact with:

* AWB numbers
* courier-specific payloads
* courier authentication

---

# Database Schema

## orders Collection

Stores latest shipment state.

Fields:

* order_id
* courier_partner
* courier_order_id
* awb_number
* status
* request_payload
* response_payload
* createdAt
* updatedAt

---

# Order Creation Flow

1. Consumer calls POST /api/v1/orders
2. Controller validates request
3. Order Service checks idempotency
4. CourierFactory resolves courier adapter
5. Adapter authenticates with courier
6. Adapter transforms internal payload 
7. Courier API creates shipment
8. Order persisted in MongoDB
9. Tracking history initialized
10. Response returned to consumer

## trackinghistories Collection

Append-only tracking events.

Fields:

* order_id
* awb_number
* status
* raw_payload
* createdAt

---

# Bulk Processing Design

Bulk orders use:

```javascript
Promise.allSettled()
```

Benefits:

* concurrent processing
* partial success support
* isolation of courier failures

Tradeoff:

* processing still tied to HTTP lifecycle

Production systems would typically:

* enqueue jobs
* process asynchronously
* use worker queues

---

# Idempotency

Idempotency enforced using:

```txt
(order_id + courier_partner)
```

This prevents duplicate shipment creation during retries or duplicate submissions.

---

# Error Handling

Centralized error middleware provides normalized responses.

Supported error types:

* unsupported courier
* order not found
* courier validation failure
* internal server error

---

# Resilience Strategy

The courier integration layer implements resiliency mechanisms:

* Configurable request timeouts
* Exponential backoff retries for network and 5xx failures
* Automatic courier authentication
* Token caching to avoid repeated authentication requests

Configuration is controlled through environment variables.

Example:

REQUEST_TIMEOUT=10000
RETRY_COUNT=3

# Tracking History Strategy

Tracking history is append-only.

Every shipment state change inserts a new record:

* CREATED
* IN_TRANSIT
* DELIVERED
* CANCELLED

This supports:

* auditability
* shipment timeline reconstruction
* debugging

---

# Configuration Management

All configurable values are environment-driven:

* API credentials
* Mongo URI
* timeout values
* retry counts
* base URLs

No secrets are hardcoded.

---

# Extensibility Demonstration

A MockCourier adapter is included to demonstrate pluggable architecture.

Adding a new courier requires:

* new adapter implementation
* factory registration

No controller, route, DTO, or business logic changes are required.

# Conclusion

The platform is designed to:

* support multiple courier integrations
* expose unified APIs
* isolate courier-specific logic
* provide resilient bulk shipment workflows
* persist audit and tracking data

The architecture minimizes changes required when onboarding new courier partners.
