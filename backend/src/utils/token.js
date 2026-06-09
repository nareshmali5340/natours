const jwt = require("jsonwebtoken");

const generateToken = (userId, extraClaims = {}) =>
  jwt.sign({ id: userId, ...extraClaims }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

module.exports = generateToken;
