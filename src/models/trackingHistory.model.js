const mongoose = require("mongoose");

const trackingHistorySchema = new mongoose.Schema(
  {
    order_id: {
      type: String,
      required: true,
    },

    awb_number: {
      type: String,
    },

    status: {
      type: String,
    },

    raw_payload: {
      type: Object,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("TrackingHistory", trackingHistorySchema);
