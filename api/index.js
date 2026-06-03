const { requestHandler } = require("../server");

module.exports = (req, res) => {
  requestHandler(req, res).catch((error) => {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: error.message }));
  });
};
