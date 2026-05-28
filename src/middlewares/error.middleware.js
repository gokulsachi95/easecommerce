module.exports = (err, req, res, next) => {
  console.error(err);

  try {
    const parsedError = JSON.parse(err.message);

    return res.status(400).json({
      success: false,
      error: parsedError,
    });
  } catch (parseError) {
    return res.status(500).json({
      success: false,

      error: {
        code: "INTERNAL_SERVER_ERROR",

        message: err.message || "Something went wrong",
      },
    });
  }
};
