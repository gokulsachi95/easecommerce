const logger = {

  info(data) {

    console.log(
      JSON.stringify({
        level: "INFO",
        timestamp: new Date().toISOString(),
        ...data
      })
    );
  },

  error(data) {

    console.error(
      JSON.stringify({
        level: "ERROR",
        timestamp: new Date().toISOString(),
        ...data
      })
    );
  }
};

module.exports = logger;