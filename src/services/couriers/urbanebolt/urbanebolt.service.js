const axios = require("axios");

const axiosRetry = require("axios-retry").default;

const config = require("../../../config/env");

const BaseCourier = require("../baseCourier");

const UrbaneBoltAuth = require("./urbanebolt.auth");

const mapper = require("./urbanebolt.mapper");

axiosRetry(axios, {
  retries: config.RETRY_COUNT,
  retryDelay: axiosRetry.exponentialDelay,
  retryCondition: (error) => {
    return (
      axiosRetry.isNetworkError(error) || axiosRetry.isRetryableError(error)
    );
  },
});

class UrbaneBoltService extends BaseCourier {
  constructor() {
    super();

    this.authService = new UrbaneBoltAuth();
  }

  async getHeaders() {
    const token = await this.authService.getToken();

    return {
      Authorization: `Bearer ${token}`,

      "Content-Type": "application/json",
    };
  }

  async createShipment(payload) {
    try {
      const headers = await this.getHeaders();

      const requestBody = mapper.mapCreateShipment(payload);

      console.log("MANIFEST REQUEST:", JSON.stringify(requestBody, null, 2));

      const response = await axios.post(
        `${config.URBANEBOLT_BASE_URL}/services/manifest/`,
        requestBody,
        {
          headers,

          timeout: config.REQUEST_TIMEOUT,
        },
      );

      console.log("MANIFEST RESPONSE:", response.data);

      const shipment = response.data?.successResponse?.[0];

      if (!shipment) {
        const courierError =
          response.data?.errorResponse?.[0]?.message ||
          "Shipment creation failed";

        // Normalize courier errors

        throw new Error(
          JSON.stringify({
            code: "COURIER_VALIDATION_ERROR",

            message: courierError,
          }),
        );
      }

      return {
        courier_partner: "urbanebolt",

        order_id: shipment.orderNumber,

        awb_number: shipment.awbNumber,

        route_code: shipment.routeCode,

        shipping_label: shipment.shippingLabel,

        status: "CREATED",
      };
    } catch (err) {
      console.error("MANIFEST ERROR:", err.response?.data || err.message);

      // Timeout / network errors

      if (err.code === "ECONNABORTED" || err.code === "ENOTFOUND") {
        throw new Error(
          JSON.stringify({
            code: "COURIER_TIMEOUT",

            message: "Courier service unavailable",
          }),
        );
      }

      // Already normalized

      if (err.message.startsWith("{")) {
        throw err;
      }

      throw new Error(
        JSON.stringify({
          code: "COURIER_API_ERROR",

          message: "Failed to create shipment",
        }),
      );
    }
  }

  async trackShipment(awb) {
    try {
      const headers = await this.getHeaders();

      const response = await axios.get(
        `${config.URBANEBOLT_BASE_URL}/services/tracking-pub/?awb=${awb}`,
        {
          headers,

          timeout: config.REQUEST_TIMEOUT,
        },
      );

      return {
        awb_number: awb,

        status: response.data?.status || "IN_TRANSIT",

        raw: response.data,
      };
    } catch (err) {
      console.error("TRACK ERROR:", err.response?.data || err.message);

      throw new Error(
        JSON.stringify({
          code: "TRACKING_FAILED",

          message: "Failed to track shipment",
        }),
      );
    }
  }

  async cancelShipment(awb) {
    try {
      const headers = await this.getHeaders();

      const response = await axios.post(
        `${config.URBANEBOLT_BASE_URL}/services/cancel/`,
        {
          awbs: awb,
        },
        {
          headers,

          timeout: config.REQUEST_TIMEOUT,
        },
      );

      return {
        awb_number: awb,

        status: "CANCELLED",

        raw: response.data,
      };
    } catch (err) {
      console.error("CANCEL ERROR:", err.response?.data || err.message);

      throw new Error(
        JSON.stringify({
          code: "CANCEL_FAILED",

          message: "Failed to cancel shipment",
        }),
      );
    }
  }
}

module.exports = new UrbaneBoltService();
