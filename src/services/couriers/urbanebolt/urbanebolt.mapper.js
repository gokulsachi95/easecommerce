exports.mapCreateShipment = (payload) => {
  return [
    {
      customerCode: process.env.URBANEBOLT_CUSTOMER_CODE,

      orderNumber: payload.order_id,

      declaredValue: payload.items[0]?.declared_value || 0,

      itemDescription: payload.items[0]?.name || "ITEM",

      collectableValue:
        payload.payment_mode === "COD" ? payload.invoice.value : 0,

      height: payload.package.height,
      length: payload.package.length,
      breadth: payload.package.breadth,
      weight: payload.package.weight,
      pieces: payload.package.pieces,

      serviceType: payload.service_type,

      payMode: payload.payment_mode === "COD" ? "COD" : "PPD",

      rtnCity: payload.pickup.city,
      rtnName: payload.pickup.name,
      rtnEmail: payload.pickup.email,
      rtnState: payload.pickup.state,
      rtnMobile: payload.pickup.phone,
      rtnAddress: payload.pickup.address,
      rtnCountry: payload.pickup.country,
      rtnPincode: payload.pickup.pincode,
      rtnAddressType: "Seller",

      shprCity: payload.pickup.city,
      shprName: payload.pickup.name,
      shprEmail: payload.pickup.email,
      shprState: payload.pickup.state,
      shprMobile: payload.pickup.phone,
      shprAddress: payload.pickup.address,
      shprCountry: payload.pickup.country,
      shprPincode: payload.pickup.pincode,
      shprAddressType: "Seller",

      consCity: payload.delivery.city,
      consName: payload.delivery.name,
      consEmail: payload.delivery.email,
      consState: payload.delivery.state,
      consMobile: payload.delivery.phone,
      consAddress: payload.delivery.address,
      consCountry: payload.delivery.country,
      consPincode: payload.delivery.pincode,
      consAddressType: "Home",

      invoiceNumber: payload.invoice.number,
      invoiceDate: payload.invoice.date,
      invoiceValue: payload.invoice.value,

      itemQuantity: payload.items[0]?.quantity || 1,
    },
  ];
};
