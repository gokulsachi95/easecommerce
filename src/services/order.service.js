const CourierFactory = require("./courierFactory");

const Order = require("../models/order.model");

const TrackingHistory = require("../models/trackingHistory.model");

exports.createOrder = async (payload) => {
  let courier;

  try {
    courier = CourierFactory.getCourier(payload.courier_partner);
  } catch (err) {
    throw new Error(
      JSON.stringify({
        code: "UNSUPPORTED_COURIER",

        message: `Unsupported courier partner: ${payload.courier_partner}`,

        supported_couriers: ["urbanebolt"],
      }),
    );
  }

  // Idempotency check

  const existingOrder = await Order.findOne({
    order_id: payload.order_id,

    courier_partner: payload.courier_partner,
  });

  if (existingOrder) {
    return {
      message: "Order already exists",

      order: existingOrder,
    };
  }

  // Create shipment

  const courierResponse = await courier.createShipment(payload);

  // Save order

  const savedOrder = await Order.create({
    order_id: payload.order_id,

    courier_partner: payload.courier_partner,

    courier_order_id: courierResponse.order_id,

    awb_number: courierResponse.awb_number,

    status: "CREATED",

    request_payload: payload,

    response_payload: courierResponse,
  });

  await TrackingHistory.create({
    order_id: payload.order_id,

    awb_number: courierResponse.awb_number,

    status: "CREATED",

    raw_payload: courierResponse,
  });

  return savedOrder;
};

exports.trackOrder = async (orderId) => {
  console.log("TRACK ORDER ID:", orderId);

  const order = await Order.findOne({
    order_id: orderId,
  });

  if (!order) {
    throw new Error(
      JSON.stringify({
        code: "ORDER_NOT_FOUND",

        message: `Order not found: ${orderId}`,
      }),
    );
  }

  const courier = CourierFactory.getCourier(order.courier_partner);

  const trackingResponse = await courier.trackShipment(order.awb_number);

  console.log("TRACKING HISTORY INSERT START");

  // APPEND TRACKING HISTORY

  await TrackingHistory.create({
    order_id: order.order_id,

    awb_number: order.awb_number,

    status: trackingResponse.status,

    raw_payload: trackingResponse,
  });

  return trackingResponse;
};

exports.cancelOrder = async (orderId) => {
  console.log("CANCEL ORDER ID:", orderId);

  const order = await Order.findOne({
    order_id: orderId,
  });

  if (!order) {
    throw new Error(
      JSON.stringify({
        code: "ORDER_NOT_FOUND",

        message: `Order not found: ${orderId}`,
      }),
    );
  }

  const courier = CourierFactory.getCourier(order.courier_partner);

  const cancelResponse = await courier.cancelShipment(order.awb_number);

  await Order.findOneAndUpdate(
    {
      order_id: orderId,
    },
    {
      status: "CANCELLED",
    },
  );

  // INSERT CANCEL TRACKING EVENT

  await TrackingHistory.create({
    order_id: order.order_id,

    awb_number: order.awb_number,

    status: "CANCELLED",

    raw_payload: cancelResponse,
  });

  return cancelResponse;
};
