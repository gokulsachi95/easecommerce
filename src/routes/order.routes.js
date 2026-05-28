const express = require("express");

const router = express.Router();

const orderController = require("../controllers/order.controller");

const validateOrder = require("../middlewares/validation.middleware");
router.post("/", validateOrder, orderController.createOrder);

router.post("/bulk", orderController.bulkCreateOrders);

router.get("/:order_id/track", orderController.trackOrder);

router.post("/:order_id/cancel", orderController.cancelOrder);

module.exports = router;
