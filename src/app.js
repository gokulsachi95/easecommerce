const express = require("express");
const morgan = require("morgan");

const orderRoutes = require("./routes/order.routes");
const errorMiddleware = require("./middlewares/error.middleware");

const app = express();

app.use(express.json());
app.use(morgan("dev"));

app.use("/api/v1/orders", orderRoutes);

app.use(errorMiddleware);

module.exports = app;
