require("dotenv").config();

module.exports = {
  PORT: process.env.PORT || 5000,

  MONGO_URI: process.env.MONGO_URI,

  URBANEBOLT_BASE_URL: process.env.URBANEBOLT_BASE_URL,

  URBANEBOLT_USERNAME: process.env.URBANEBOLT_USERNAME,

  URBANEBOLT_PASSWORD: process.env.URBANEBOLT_PASSWORD,

  REQUEST_TIMEOUT: process.env.REQUEST_TIMEOUT || 10000,

  RETRY_COUNT: process.env.RETRY_COUNT || 3,
};
