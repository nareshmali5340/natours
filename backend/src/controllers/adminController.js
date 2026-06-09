const Product = require("../models/Product");
const Order = require("../models/Order");
const User = require("../models/User");

const getDashboardStats = async (req, res) => {
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startYesterday = new Date(startToday);
  startYesterday.setDate(startToday.getDate() - 1);

  const [
    totalProducts,
    totalUsers,
    totalOrders,
    paidOrders,
    todayOrders,
    yesterdayOrders,
    lowStockCount,
    pendingPayments,
    recentOrders,
  ] = await Promise.all([
    Product.countDocuments(),
    User.countDocuments(),
    Order.countDocuments(),
    Order.find({ paymentStatus: "paid" }),
    Order.find({ createdAt: { $gte: startToday } }),
    Order.find({
      createdAt: { $gte: startYesterday, $lt: startToday },
    }),
    Product.countDocuments({ stock: { $lte: 10 } }),
    Order.countDocuments({ paymentStatus: "pending" }),
    Order.find({}).sort({ createdAt: -1 }).limit(250),
  ]);

  const totalRevenue = paidOrders.reduce(
    (sum, order) => sum + order.totalPrice,
    0,
  );
  const todayRevenue = todayOrders
    .filter((order) => order.paymentStatus === "paid")
    .reduce((sum, order) => sum + order.totalPrice, 0);
  const yesterdayRevenue = yesterdayOrders
    .filter((order) => order.paymentStatus === "paid")
    .reduce((sum, order) => sum + order.totalPrice, 0);

  const safeTrend = (current, previous) => {
    if (!previous) return current ? 100 : 0;
    return Number((((current - previous) / previous) * 100).toFixed(1));
  };

  const productSales = {};
  recentOrders.forEach((order) => {
    (order.orderItems || []).forEach((item) => {
      const key = String(item.product || item.name);
      if (!productSales[key]) {
        productSales[key] = {
          productId: item.product,
          name: item.name,
          quantitySold: 0,
          revenue: 0,
        };
      }
      productSales[key].quantitySold += Number(item.quantity || 0);
      productSales[key].revenue +=
        Number(item.price || 0) * Number(item.quantity || 0);
    });
  });

  const topProducts = Object.values(productSales)
    .sort((a, b) => b.quantitySold - a.quantitySold)
    .slice(0, 5);

  res.json({
    totalProducts,
    totalUsers,
    totalOrders,
    totalRevenue,
    todayOrders: todayOrders.length,
    todayRevenue,
    pendingPayments,
    lowStockCount,
    orderTrendPct: safeTrend(todayOrders.length, yesterdayOrders.length),
    revenueTrendPct: safeTrend(todayRevenue, yesterdayRevenue),
    topProducts,
  });
};

const getUsers = async (req, res) => {
  const users = await User.find({}).select("-password").sort({ createdAt: -1 });
  res.json(users);
};

module.exports = { getDashboardStats, getUsers };
