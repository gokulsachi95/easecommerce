class MockCourierService {
  async createShipment(payload) {
    return {
      courier_partner: "mockCourier",

      order_id: payload.order_id,

      awb_number: `MOCK-${Date.now()}`,

      status: "CREATED",

      shipping_label: "https://mock-label.com",
    };
  }

  async trackShipment(awb) {
    return {
      awb_number: awb,

      status: "IN_TRANSIT",

      courier_partner: "mockCourier",
    };
  }

  async cancelShipment(awb) {
    return {
      awb_number: awb,

      status: "CANCELLED",

      courier_partner: "mockCourier",
    };
  }
}

module.exports = new MockCourierService();
