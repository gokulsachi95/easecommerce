const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    order_id: {
      type: String,
      required: true,
    },

    courier_partner: {
      type: String,
      required: true,
    },

    courier_order_id: {
      type: String,
    },

    awb_number: {
      type: String,
    },

    status: {
      type: String,
      default: "CREATED",
    },

    request_payload: {
      type: Object,
    },

    response_payload: {
      type: Object,
    },
  },
  {
    timestamps: true,
  },
);

orderSchema.index(
  {
    order_id: 1,
    courier_partner: 1,
  },
  {
    unique: true,
  },
);

module.exports = mongoose.model("Order", orderSchema);
