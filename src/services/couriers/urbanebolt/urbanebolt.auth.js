const axios = require("axios");
const config = require("../../../config/env");

class UrbaneBoltAuth {
  constructor() {
    this.token = null;
  }

  async getToken() {
    try {
      if (this.token) {
        return this.token;
      }

      const response = await axios.post(
        `${config.URBANEBOLT_BASE_URL}/auth/getToken/`,
        {
          username: config.URBANEBOLT_USERNAME,
          password: config.URBANEBOLT_PASSWORD,
        },
        {
          timeout: config.REQUEST_TIMEOUT,
        }
      );

      console.log("AUTH RESPONSE:", response.data);

      if (response.data.status !== "Success") {
        throw new Error("Authentication failed");
      }

      this.token = response.data.access_token;
      return this.token;
    } catch (err) {
      console.error("AUTH ERROR:", err.response?.data || err.message);
      throw new Error("UrbaneBolt authentication failed");
    }
  }
}

module.exports = UrbaneBoltAuth;
