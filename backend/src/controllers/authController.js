const bcrypt = require("bcryptjs");
const User = require("../models/User");
const generateToken = require("../utils/token");

const FALLBACK_ADMIN_ID = "64b64cfa12ab34cd56ef7890";

const isDbUnavailableError = (error) =>
  /buffering timed out|querySrv|server selection|ECONNREFUSED|ENOTFOUND|EAI_AGAIN/i.test(
    String(error?.message || ""),
  );

const getFallbackUserFromCredentials = (email, password) => {
  const normalizedEmail = String(email || "")
    .toLowerCase()
    .trim();

  if (normalizedEmail === "admin@gehlot.com" && password === "Admin@123") {
    return {
      _id: FALLBACK_ADMIN_ID,
      name: "Admin User",
      email: "admin@gehlot.com",
      role: "admin",
    };
  }

  return null;
};

const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ message: "Name, email and password are required" });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id, {
        name: user.name,
        email: user.email,
        role: user.role,
      }),
    });
  } catch (error) {
    if (isDbUnavailableError(error)) {
      return res.status(503).json({
        message:
          "Database is temporarily unavailable. Please try login with admin demo account or retry shortly.",
      });
    }
    throw error;
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id, {
        name: user.name,
        email: user.email,
        role: user.role,
      }),
    });
  } catch (error) {
    if (!isDbUnavailableError(error)) {
      throw error;
    }

    const fallbackUser = getFallbackUserFromCredentials(email, password);
    if (!fallbackUser) {
      return res.status(503).json({
        message: "Login service is temporarily unavailable. Try again shortly.",
      });
    }

    res.json({
      ...fallbackUser,
      token: generateToken(fallbackUser._id, {
        name: fallbackUser.name,
        email: fallbackUser.email,
        role: fallbackUser.role,
        fallback: true,
      }),
    });
  }
};

const getProfile = async (req, res) => {
  res.json(req.user);
};

module.exports = { registerUser, loginUser, getProfile };
