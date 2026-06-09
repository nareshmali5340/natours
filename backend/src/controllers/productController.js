const Product = require("../models/Product");
const seedProducts = require("../data/seedProducts");

const FALLBACK_QUERY_TIMEOUT_MS = 6000;

const fallbackCatalog = seedProducts.map((product, index) => ({
  ...product,
  _id: `fallback-${index + 1}`,
}));

const applyFilter = (products, filter) =>
  products.filter((product) => {
    const matchesKeyword =
      !filter.keyword ||
      `${product.name} ${product.description}`
        .toLowerCase()
        .includes(filter.keyword.toLowerCase());
    const matchesCategory =
      !filter.category || product.category === filter.category;
    const matchesMinPrice =
      filter.minPrice === undefined ||
      Number(product.price) >= Number(filter.minPrice);
    const matchesMaxPrice =
      filter.maxPrice === undefined ||
      Number(product.price) <= Number(filter.maxPrice);

    return (
      matchesKeyword && matchesCategory && matchesMinPrice && matchesMaxPrice
    );
  });

const withTimeout = (promise, timeoutMs = FALLBACK_QUERY_TIMEOUT_MS) =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Product query timed out")), timeoutMs),
    ),
  ]);

const getProducts = async (req, res) => {
  const { keyword = "", category = "", minPrice, maxPrice } = req.query;
  const filter = {};

  if (keyword) {
    filter.$or = [
      { name: { $regex: keyword, $options: "i" } },
      { description: { $regex: keyword, $options: "i" } },
      { category: { $regex: keyword, $options: "i" } },
    ];
  }

  if (category) {
    filter.category = category;
  }

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const fallbackFilter = { keyword, category, minPrice, maxPrice };

  try {
    const products = await withTimeout(
      Product.find(filter).sort({ createdAt: -1 }).lean(),
    );
    res.json(products);
  } catch (error) {
    console.error("Product query fallback:", error.message);
    res.json(applyFilter(fallbackCatalog, fallbackFilter));
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await withTimeout(Product.findById(req.params.id).lean());

    if (product) {
      return res.json(product);
    }
  } catch (error) {
    console.error("Product detail fallback:", error.message);
  }

  const fallbackProduct = fallbackCatalog.find(
    (product) => product._id === req.params.id,
  );

  if (!fallbackProduct) {
    return res.status(404).json({ message: "Product not found" });
  }

  res.json(fallbackProduct);
};

const createProduct = async (req, res) => {
  const { name, description, price, category, stock, sizes, colors, images } =
    req.body;

  const product = await Product.create({
    name,
    description,
    price,
    category,
    stock,
    sizes: sizes || [],
    colors: colors || [],
    images: images || [],
  });

  res.status(201).json(product);
};

const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  const fields = [
    "name",
    "description",
    "price",
    "category",
    "stock",
    "sizes",
    "colors",
    "images",
  ];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  });

  const updated = await product.save();
  res.json(updated);
};

const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  await product.deleteOne();
  res.json({ message: "Product deleted" });
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
