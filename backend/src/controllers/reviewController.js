const Review = require("../models/Review");
const Product = require("../models/Product");

const getProductReviews = async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .populate("user", "name")
    .sort({ createdAt: -1 });
  res.json(reviews);
};

const createReview = async (req, res) => {
  const { rating, comment } = req.body;
  const product = await Product.findById(req.params.productId);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  const review = await Review.create({
    user: req.user._id,
    product: req.params.productId,
    rating,
    comment,
  });

  const allReviews = await Review.find({ product: req.params.productId });
  const total = allReviews.reduce((sum, item) => sum + item.rating, 0);
  product.numReviews = allReviews.length;
  product.rating = total / allReviews.length;
  await product.save();

  res.status(201).json(review);
};

module.exports = { getProductReviews, createReview };
