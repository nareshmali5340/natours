const Cart = require("../models/Cart");
const Product = require("../models/Product");
const seedProducts = require("../data/seedProducts");

const fallbackCarts = new Map();
const fallbackProducts = seedProducts.map((product, index) => ({
  ...product,
  _id: `fallback-${index + 1}`,
}));

const isDbUnavailableError = (error) =>
  /initial connection is complete|bufferCommands = false|buffering timed out|querySrv|server selection|ECONNREFUSED|ENOTFOUND|EAI_AGAIN/i.test(
    String(error?.message || ""),
  );

const getFallbackCart = (userId) => {
  if (!fallbackCarts.has(String(userId))) {
    fallbackCarts.set(String(userId), { _id: `fallback-cart-${userId}`, items: [] });
  }
  return fallbackCarts.get(String(userId));
};

const getFallbackProduct = (productId) =>
  fallbackProducts.find((product) => product._id === String(productId));

const ensureCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate("items.product");
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await cart.populate("items.product");
  }
  return cart;
};

const getCart = async (req, res) => {
  try {
    const cart = await ensureCart(req.user._id);
    res.json(cart);
  } catch (error) {
    if (!isDbUnavailableError(error)) throw error;
    res.json(getFallbackCart(req.user._id));
  }
};

const addToCart = async (req, res) => {
  const { productId, quantity = 1, size = "" } = req.body;
  let product = getFallbackProduct(productId);

  if (!product) {
    try {
      product = await Product.findById(productId);
    } catch (error) {
      if (!isDbUnavailableError(error)) throw error;
      product = getFallbackProduct(productId);
    }
  }

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  try {
    const cart = await ensureCart(req.user._id);
    const existing = cart.items.find(
      (item) => item.product._id.toString() === productId,
    );

    if (existing) {
      existing.quantity += Number(quantity);
      existing.size = size || existing.size || "";
    } else {
      cart.items.push({
        product: productId,
        quantity: Number(quantity),
        size: String(size || ""),
      });
    }

    await cart.save();
    const updated = await Cart.findOne({ user: req.user._id }).populate(
      "items.product",
    );
    res.json(updated);
  } catch (error) {
    if (!isDbUnavailableError(error)) throw error;
    const cart = getFallbackCart(req.user._id);
    const existing = cart.items.find((item) => item.product._id === productId);
    if (existing) {
      existing.quantity += Number(quantity);
      existing.size = size || existing.size || "";
    } else {
      cart.items.push({
        product,
        quantity: Number(quantity),
        size: String(size || ""),
      });
    }
    res.json(cart);
  }
};

const updateCartItem = async (req, res) => {
  const { quantity } = req.body;
  try {
    const cart = await ensureCart(req.user._id);
    const item = cart.items.find(
      (entry) => entry.product._id.toString() === req.params.productId,
    );

    if (!item) {
      return res.status(404).json({ message: "Cart item not found" });
    }

    if (Number(quantity) <= 0) {
      cart.items = cart.items.filter(
        (entry) => entry.product._id.toString() !== req.params.productId,
      );
    } else {
      item.quantity = Number(quantity);
    }

    await cart.save();
    const updated = await Cart.findOne({ user: req.user._id }).populate(
      "items.product",
    );
    res.json(updated);
  } catch (error) {
    if (!isDbUnavailableError(error)) throw error;
    const cart = getFallbackCart(req.user._id);
    const item = cart.items.find(
      (entry) => entry.product._id === req.params.productId,
    );
    if (!item) return res.status(404).json({ message: "Cart item not found" });
    if (Number(quantity) <= 0) {
      cart.items = cart.items.filter(
        (entry) => entry.product._id !== req.params.productId,
      );
    } else {
      item.quantity = Number(quantity);
    }
    res.json(cart);
  }
};

const removeCartItem = async (req, res) => {
  try {
    const cart = await ensureCart(req.user._id);
    cart.items = cart.items.filter(
      (entry) => entry.product._id.toString() !== req.params.productId,
    );
    await cart.save();

    const updated = await Cart.findOne({ user: req.user._id }).populate(
      "items.product",
    );
    res.json(updated);
  } catch (error) {
    if (!isDbUnavailableError(error)) throw error;
    const cart = getFallbackCart(req.user._id);
    cart.items = cart.items.filter(
      (entry) => entry.product._id !== req.params.productId,
    );
    res.json(cart);
  }
};

const clearCart = async (req, res) => {
  try {
    const cart = await ensureCart(req.user._id);
    cart.items = [];
    await cart.save();
    res.json(cart);
  } catch (error) {
    if (!isDbUnavailableError(error)) throw error;
    const cart = getFallbackCart(req.user._id);
    cart.items = [];
    res.json(cart);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
