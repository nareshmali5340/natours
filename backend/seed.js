require("dotenv").config();

const connectDB = require("./src/config/db");
const Product = require("./src/models/Product");
const User = require("./src/models/User");
const Review = require("./src/models/Review");
const Order = require("./src/models/Order");
const Cart = require("./src/models/Cart");
const Coupon = require("./src/models/Coupon");
const seedProducts = require("./src/data/seedProducts");
const bcrypt = require("bcryptjs");

const seed = async () => {
  try {
    await connectDB();

    await Product.deleteMany();
    await User.deleteMany();
    await Review.deleteMany();
    await Order.deleteMany();
    await Cart.deleteMany();
    await Coupon.deleteMany();

    const adminPassword = await bcrypt.hash("Admin@123", 10);
    await User.create({
      name: "Admin User",
      email: "admin@gehlot.com",
      password: adminPassword,
      role: "admin",
    });

    const reviewerPassword = await bcrypt.hash("Review@123", 10);
    const reviewerSeeds = Array.from({ length: 8 }, (_, index) => ({
      name: `Demo Reviewer ${index + 1}`,
      email: `reviewer${index + 1}@gehlot.com`,
      password: reviewerPassword,
      role: "user",
    }));

    const reviewers = await User.insertMany(reviewerSeeds);

    const products = await Product.insertMany(seedProducts);

    const reviewComments = [
      "Great quality and very good packaging.",
      "Fresh product and value for money.",
      "Tastes fresh and arrived on time.",
      "Good selection and reliable delivery.",
      "Highly recommended for daily use.",
    ];

    const reviews = products.flatMap((product, index) => {
      const firstReviewer = reviewers[index % reviewers.length];
      const secondReviewer = reviewers[(index + 3) % reviewers.length];
      return [
        {
          user: firstReviewer._id,
          product: product._id,
          rating: 5,
          comment: `${product.name}: ${reviewComments[index % reviewComments.length]}`,
        },
        {
          user: secondReviewer._id,
          product: product._id,
          rating: 4,
          comment: `${product.name}: ${reviewComments[(index + 1) % reviewComments.length]}`,
        },
      ];
    });

    await Review.insertMany(reviews);

    await Coupon.insertMany([
      {
        code: "WELCOME10",
        description: "10% off for first shopping experience",
        discountType: "percent",
        discountValue: 10,
        minOrderAmount: 299,
        maxDiscountAmount: 200,
        usageLimit: 0,
        isActive: true,
        expiresAt: null,
      },
      {
        code: "SAVE150",
        description: "Flat INR 150 off on larger carts",
        discountType: "flat",
        discountValue: 150,
        minOrderAmount: 999,
        maxDiscountAmount: 0,
        usageLimit: 0,
        isActive: true,
        expiresAt: null,
      },
      {
        code: "FRESH20",
        description: "20% off up to INR 250",
        discountType: "percent",
        discountValue: 20,
        minOrderAmount: 599,
        maxDiscountAmount: 250,
        usageLimit: 0,
        isActive: true,
        expiresAt: null,
      },
    ]);

    console.log("Database seeded successfully");
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exit(1);
  }
};

seed();
