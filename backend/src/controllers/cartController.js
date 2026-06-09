const Cart = require("../models/Cart");
const Product = require("../models/Product");

const ensureCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate("items.product");
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await cart.populate("items.product");
  }
  return cart;
};

const getCart = async (req, res) => {
  const cart = await ensureCart(req.user._id);
  res.json(cart);
};

const addToCart = async (req, res) => {
  const { productId, quantity = 1, size = "" } = req.body;
  const product = await Product.findById(productId);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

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
};

const updateCartItem = async (req, res) => {
  const { quantity } = req.body;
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
};

const removeCartItem = async (req, res) => {
  const cart = await ensureCart(req.user._id);
  cart.items = cart.items.filter(
    (entry) => entry.product._id.toString() !== req.params.productId,
  );
  await cart.save();

  const updated = await Cart.findOne({ user: req.user._id }).populate(
    "items.product",
  );
  res.json(updated);
};

const clearCart = async (req, res) => {
  const cart = await ensureCart(req.user._id);
  cart.items = [];
  await cart.save();
  res.json(cart);
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
