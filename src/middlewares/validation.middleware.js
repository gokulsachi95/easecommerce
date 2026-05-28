const Joi = require("joi");

const orderSchema = Joi.object({
  courier_partner: Joi.string().required(),

  order_id: Joi.string().required(),

  payment_mode: Joi.string().required(),
}).unknown(true);

module.exports = (req, res, next) => {
  const { error } = orderSchema.validate(req.body, {
    abortEarly: false,
  });

  if (error) {
    return res.status(400).json({
      success: false,

      error: {
        code: "VALIDATION_ERROR",

        message: "Validation failed",

        details: error.details.map((d) => ({
          field: d.path[0],

          message: d.message,
        })),
      },
    });
  }

  next();
};
