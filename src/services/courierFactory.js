const UrbaneBoltService = require("./couriers/urbanebolt/urbanebolt.service");
const MockCourierService = require("./couriers/mockCourier/mockCourier.service");

class CourierFactory {
  static getCourier(courierPartner) {
    if (!courierPartner) {
      throw new Error("Courier partner is required");
    }

    switch (courierPartner.toLowerCase().trim()) {
      case "urbanebolt":
        return UrbaneBoltService;
      case "mockcourier":
        return MockCourierService;
      default:
        throw new Error("Unsupported courier partner");
    }
  }
}

module.exports = CourierFactory;
