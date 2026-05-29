const CourierFactory = require("./courierFactory");
const Order = require("../models/order.model");
const TrackingHistory = require("../models/trackingHistory.model");
const logger = require("../utils/logger");

exports.createOrder = async (payload) => {
  let courier;

  try {
    logger.info({
      event: "CREATE_ORDER_REQUEST",
      order_id: payload.order_id,
      courier_partner: payload.courier_partner
    });

    try {
      courier = CourierFactory.getCourier(payload.courier_partner);
    } catch (err) {
      throw new Error(
        JSON.stringify({
          code: "UNSUPPORTED_COURIER",
          message: `Unsupported courier partner: ${payload.courier_partner}`,
          supported_couriers: ["urbanebolt", "mockcourier"]
        })
      );
    }

    const existingOrder = await Order.findOne({
      order_id: payload.order_id,
      courier_partner: payload.courier_partner
    });

    if (existingOrder) {
      logger.info({
        event: "ORDER_ALREADY_EXISTS",
        order_id: payload.order_id,
        courier_partner: payload.courier_partner
      });

      return {
        message: "Order already exists",
        order: existingOrder
      };
    }

    const courierResponse = await courier.createShipment(payload);

    const savedOrder = await Order.create({
      order_id: payload.order_id,
      courier_partner: payload.courier_partner,
      courier_order_id: courierResponse.order_id,
      awb_number: courierResponse.awb_number,
      status: "CREATED",
      request_payload: payload,
      response_payload: courierResponse
    });

    await TrackingHistory.create({
      order_id: payload.order_id,
      awb_number: courierResponse.awb_number,
      status: "CREATED",
      raw_payload: courierResponse
    });

    logger.info({
      event: "CREATE_ORDER_SUCCESS",
      order_id: payload.order_id,
      courier_partner: payload.courier_partner,
      awb_number: courierResponse.awb_number
    });

    return savedOrder;
  } catch (err) {
    logger.error({
      event: "CREATE_ORDER_FAILED",
      order_id: payload?.order_id,
      courier_partner: payload?.courier_partner,
      error_type: err.name,
      error_message: err.message,
      stack: err.stack
    });

    throw err;
  }
};

exports.trackOrder = async (orderId) => {
  let order;

  try {
    logger.info({
      event: "TRACK_ORDER_REQUEST",
      order_id: orderId
    });

    order = await Order.findOne({
      order_id: orderId
    });

    if (!order) {
      throw new Error(
        JSON.stringify({
          code: "ORDER_NOT_FOUND",
          message: `Order not found: ${orderId}`
        })
      );
    }

    const courier = CourierFactory.getCourier(order.courier_partner);

    const trackingResponse = await courier.trackShipment(order.awb_number);

    await TrackingHistory.create({
      order_id: order.order_id,
      awb_number: order.awb_number,
      status: trackingResponse.status,
      raw_payload: trackingResponse
    });

    logger.info({
      event: "TRACK_ORDER_SUCCESS",
      order_id: orderId,
      courier_partner: order.courier_partner,
      awb_number: order.awb_number,
      status: trackingResponse.status
    });

    return trackingResponse;
  } catch (err) {
    logger.error({
      event: "TRACK_ORDER_FAILED",
      order_id: orderId,
      courier_partner: order?.courier_partner,
      error_type: err.name,
      error_message: err.message,
      stack: err.stack
    });

    throw err;
  }
};

exports.cancelOrder = async (orderId) => {
  let order;

  try {
    logger.info({
      event: "CANCEL_ORDER_REQUEST",
      order_id: orderId
    });

    order = await Order.findOne({
      order_id: orderId
    });

    if (!order) {
      throw new Error(
        JSON.stringify({
          code: "ORDER_NOT_FOUND",
          message: `Order not found: ${orderId}`
        })
      );
    }

    const courier = CourierFactory.getCourier(order.courier_partner);

    const cancelResponse = await courier.cancelShipment(order.awb_number);

    await Order.findOneAndUpdate(
      { order_id: orderId },
      { status: "CANCELLED" }
    );

    await TrackingHistory.create({
      order_id: order.order_id,
      awb_number: order.awb_number,
      status: "CANCELLED",
      raw_payload: cancelResponse
    });

    logger.info({
      event: "CANCEL_ORDER_SUCCESS",
      order_id: orderId,
      courier_partner: order.courier_partner,
      awb_number: order.awb_number
    });

    return cancelResponse;
  } catch (err) {
    logger.error({
      event: "CANCEL_ORDER_FAILED",
      order_id: orderId,
      courier_partner: order?.courier_partner,
      error_type: err.name,
      error_message: err.message,
      stack: err.stack
    });

    throw err;
  }
};
