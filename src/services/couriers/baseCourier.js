class BaseCourier {
  async authenticate() {
    throw new Error("authenticate() not implemented");
  }

  async createShipment(payload) {
    throw new Error("createShipment() not implemented");
  }

  async trackShipment(orderId) {
    throw new Error("trackShipment() not implemented");
  }

  async cancelShipment(orderId) {
    throw new Error("cancelShipment() not implemented");
  }
}

module.exports = BaseCourier;
