const orderService = require("../services/order.service");

exports.createOrder = async (req, res, next) => {
  try {
    const response = await orderService.createOrder(req.body);

    res.status(201).json({
      success: true,
      data: response,
    });
  } catch (err) {
    next(err);
  }
};

exports.bulkCreateOrders = async (req, res, next) => {
  try {
    const orders = req.body.orders;

    const results = await Promise.allSettled(
      orders.map((order) => orderService.createOrder(order)),
    );

    const formattedResults = results.map((result, index) => {
      const order = orders[index];

      if (result.status === "fulfilled") {
        return {
          order_id: order.order_id,

          success: true,

          data: result.value,
        };
      }

      return {
        order_id: order.order_id,

        success: false,

        error: result.reason.message,
      };
    });

    const successCount = formattedResults.filter((r) => r.success).length;

    const failedCount = formattedResults.filter((r) => !r.success).length;

    res.status(201).json({
      success: true,

      total_orders: orders.length,

      successful_orders: successCount,

      failed_orders: failedCount,

      results: formattedResults,
    });
  } catch (err) {
    next(err);
  }
};

exports.trackOrder = async (req, res, next) => {
  try {
    const response = await orderService.trackOrder(req.params.order_id);

    res.json({
      success: true,
      data: response,
    });
  } catch (err) {
    next(err);
  }
};

exports.cancelOrder = async (req, res, next) => {
  try {
    const response = await orderService.cancelOrder(req.params.order_id);

    res.json({
      success: true,
      data: response,
    });
  } catch (err) {
    next(err);
  }
};
