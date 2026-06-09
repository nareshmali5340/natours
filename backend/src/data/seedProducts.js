const variantLabels = [
  { label: "Regular", priceOffset: 0, stockOffset: 0 },
  { label: "Value Pack", priceOffset: 18, stockOffset: 12 },
  { label: "Family Pack", priceOffset: 32, stockOffset: 20 },
  { label: "Premium Pack", priceOffset: 48, stockOffset: 8 },
];

const buildImagePool = (keywords, count = 20, lockOffset = 0) =>
  Array.from({ length: count }, (_, index) => {
    const lock = lockOffset + index + 1;
    const tagPath = keywords.replace(/\s*,\s*/g, ",").replace(/\s+/g, ",");
    return `https://loremflickr.com/1200/900/${tagPath}?lock=${lock}`;
  });

const toTagPath = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s]/g, " ")
    .trim()
    .replace(/\s+/g, ",");

const buildProductImage = (item, category, lockSeed) => {
  const itemTag = toTagPath(item);
  const categoryTag = toTagPath(category);
  return `https://loremflickr.com/1200/900/${itemTag},grocery,product,${categoryTag}?lock=${lockSeed}`;
};

const buildSpecificProductImage = (specificity, category, lockSeed) => {
  const specificTag = toTagPath(specificity);
  const categoryTag = toTagPath(category);
  return `https://loremflickr.com/1200/900/${specificTag},${categoryTag}?lock=${lockSeed}`;
};

const buildMultipleProductImages = (
  specificity,
  category,
  baseLockSeed,
  count = 3,
) => {
  return Array.from({ length: count }, (_, i) =>
    buildSpecificProductImage(specificity, category, baseLockSeed + i),
  );
};

const categories = [
  {
    category: "Fruits & Vegetables",
    description: "farm-fresh produce handpicked for daily meals",
    customProducts: [
      {
        name: "Fresh Coconut Big : 1 Piece (Approx. 450 - 550 g)",
        description: "Fresh coconut big sized for daily household use.",
        price: 34,
        stock: 44,
        sizes: ["1 pc"],
        colors: ["Brown"],
        images: [
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSHs2oGivOVrGPz9OX-FRgNTxstPTfeEpvXfg&s",
          buildSpecificProductImage("Coconut", "Fruits & Vegetables", 10011),
          buildSpecificProductImage("Coconut", "Fruits & Vegetables", 10012),
        ],
      },
      {
        name: "Fresh Coconut Small : 1 Unit (Approx. 250-350 g)",
        description: "Fresh small coconut for cooking and drinks.",
        price: 22,
        stock: 56,
        sizes: ["1 pc"],
        colors: ["Brown"],
        images: [
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSHs2oGivOVrGPz9OX-FRgNTxstPTfeEpvXfg&s",
          buildSpecificProductImage("Coconut", "Fruits & Vegetables", 10021),
          buildSpecificProductImage("Coconut", "Fruits & Vegetables", 10022),
        ],
      },
      {
        name: "Fresh Kiwi Green : 3 U",
        description: "Fresh green kiwi with premium quality and taste.",
        price: 115,
        stock: 23,
        sizes: ["3 pcs"],
        colors: ["Green"],
        images: [
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTAPNjXISiLerqGoIHBtv_k7_kWMZO8Anllcw&s",
          buildSpecificProductImage("Kiwi", "Fruits & Vegetables", 10031),
          buildSpecificProductImage("Kiwi", "Fruits & Vegetables", 10032),
        ],
      },
      {
        name: "Fresh Dragon Fruit (Pitaya) : 1 Piece (Approx. 300gm - 400gm)",
        description: "Exotic dragon fruit for healthy snacking.",
        price: 59,
        stock: 17,
        sizes: ["1 pc"],
        colors: ["Pink"],
        images: [
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTiNqKcBp4iGKbW1m3okbZ2SD4d8uZezHJ-CA&s",
          buildSpecificProductImage(
            "Dragon Fruit",
            "Fruits & Vegetables",
            10041,
          ),
          buildSpecificProductImage(
            "Dragon Fruit",
            "Fruits & Vegetables",
            10042,
          ),
        ],
      },
      {
        name: "Fresh Mosambi : 1kg",
        description: "Sweet and juicy mosambi for juice and fruit bowls.",
        price: 69,
        stock: 35,
        sizes: ["1 kg"],
        colors: ["Yellow"],
        images: [
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRZl4Q35E4diyWkPtWoAHHvF5iP5QQG-0DbJw&s",
          buildSpecificProductImage("Orange", "Fruits & Vegetables", 10051),
          buildSpecificProductImage("Orange", "Fruits & Vegetables", 10052),
        ],
      },
      {
        name: "Fresh Apple Royal Gala (Seb) : 4 Pieces (Approx. 500 - 600 g)",
        description: "Crunchy royal gala apples for premium fruit lovers.",
        price: 229,
        stock: 12,
        sizes: ["4 pcs"],
        colors: ["Red"],
        images: [
          "https://static.vecteezy.com/system/resources/thumbnails/041/153/128/small/ai-generated-front-view-wet-red-ripe-apple-on-black-background-fruit-with-water-drops-photo.jpg",
          buildSpecificProductImage("Apple", "Fruits & Vegetables", 10061),
          buildSpecificProductImage("Apple", "Fruits & Vegetables", 10062),
        ],
      },
      {
        name: "Fresh Baby Apple Shimla - Seb : 6 Pieces (Approx. 500 - 600 g)",
        description: "Juicy baby Shimla apples for healthy everyday bites.",
        price: 159,
        stock: 19,
        sizes: ["6 pcs"],
        colors: ["Red"],
        images: [
          "https://static.vecteezy.com/system/resources/thumbnails/041/153/128/small/ai-generated-front-view-wet-red-ripe-apple-on-black-background-fruit-with-water-drops-photo.jpg",
          buildSpecificProductImage("Apple", "Fruits & Vegetables", 10071),
          buildSpecificProductImage("Apple", "Fruits & Vegetables", 10072),
        ],
      },
      {
        name: "Fresh Pomegranate (Anar) : 1kg",
        description: "Bright pomegranate with rich taste and nutrition.",
        price: 229,
        stock: 29,
        sizes: ["1 kg"],
        colors: ["Red"],
        images: [
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR2SFW9MkpQDlZ8oovQq_iOcQYeU0v3ztpUXQ&s",
          buildSpecificProductImage(
            "Pomegranate",
            "Fruits & Vegetables",
            10081,
          ),
          buildSpecificProductImage(
            "Pomegranate",
            "Fruits & Vegetables",
            10082,
          ),
        ],
      },
      {
        name: "Fresh Apple Shimla - Seb : 4 Pieces (Approx. 500 - 650 g)",
        description: "Shimla apples with a balanced sweet crisp profile.",
        price: 179,
        stock: 26,
        sizes: ["4 pcs"],
        colors: ["Red"],
        images: [
          "https://static.vecteezy.com/system/resources/thumbnails/041/153/128/small/ai-generated-front-view-wet-red-ripe-apple-on-black-background-fruit-with-water-drops-photo.jpg",
          buildSpecificProductImage("Apple", "Fruits & Vegetables", 10091),
          buildSpecificProductImage("Apple", "Fruits & Vegetables", 10092),
        ],
      },
      {
        name: "Fresh Papaya (Papita) : 1 Piece (Approx. 650 - 750gm)",
        description: "Ripe papaya for breakfast bowls and smoothies.",
        price: 58,
        stock: 31,
        sizes: ["1 pc"],
        colors: ["Green Yellow"],
        images: [
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7hd4riCRhiCMYJg3vADJoHtZ1T7Iv0L31Rg&s",
          buildSpecificProductImage("Papaya", "Fruits & Vegetables", 10101),
          buildSpecificProductImage("Papaya", "Fruits & Vegetables", 10102),
        ],
      },
      {
        name: "Fresh Sapota (Chikku) : 500 g",
        description: "Sweet sapota fruit for a traditional healthy snack.",
        price: 44,
        stock: 27,
        sizes: ["500 g"],
        colors: ["Brown"],
        images: [
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSwc_rN82kJvLsn5OHkuxe6QSJkDcWyMmZSQ&s",
          buildSpecificProductImage("Sapota", "Fruits & Vegetables", 10111),
          buildSpecificProductImage("Sapota", "Fruits & Vegetables", 10112),
        ],
      },
      {
        name: "Fresh Tender Coconut (Nariyal)",
        description: "Refreshing tender coconut for natural hydration.",
        price: 39,
        stock: 21,
        sizes: ["1 pc"],
        colors: ["Green"],
        images: [
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSHs2oGivOVrGPz9OX-FRgNTxstPTfeEpvXfg&s",
          buildSpecificProductImage("Coconut", "Fruits & Vegetables", 10121),
          buildSpecificProductImage("Coconut", "Fruits & Vegetables", 10122),
        ],
      },
      {
        name: "Fresh Banana Yelakki (Kela) : 5 Pieces",
        description: "Small sweet bananas for quick energy and snacks.",
        price: 49,
        stock: 18,
        sizes: ["5 pcs"],
        colors: ["Yellow"],
        images: [
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQnyEUsHKHb42TRKcFNxenSI9vpUHi0ZMhD_g&s",
          buildSpecificProductImage("Banana", "Fruits & Vegetables", 10131),
          buildSpecificProductImage("Banana", "Fruits & Vegetables", 10132),
        ],
      },
      {
        name: "Fresh Blueberry Imported : 125 g",
        description: "Premium imported blueberries for bowls and desserts.",
        price: 199,
        stock: 9,
        sizes: ["125 g"],
        colors: ["Blue"],
        images: [
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7hd4riCRhiCMYJg3vADJoHtZ1T7Iv0L31Rg&s",
          buildSpecificProductImage("Blueberry", "Fruits & Vegetables", 10141),
          buildSpecificProductImage("Blueberry", "Fruits & Vegetables", 10142),
        ],
      },
      {
        name: "Fresh Pineapple (Ananas) : 1 Piece",
        description: "Sweet pineapple with tropical flavor and aroma.",
        price: 89,
        stock: 16,
        sizes: ["1 pc"],
        colors: ["Yellow"],
        images: [
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTMlg0TWhHkcPNn4RHSPkcqkL5j6cX6oh-0eg&s",
          buildSpecificProductImage("Pineapple", "Fruits & Vegetables", 10151),
          buildSpecificProductImage("Pineapple", "Fruits & Vegetables", 10152),
        ],
      },
      {
        name: "Fresh Potato : 1 kg",
        description: "Everyday potatoes for cooking and snacks.",
        price: 34,
        stock: 42,
        sizes: ["1 kg"],
        colors: ["Brown"],
        images: [
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRbTGE_fPg3zxsq7cRSW-FfuaQARFrtTIQYdA&s",
          buildSpecificProductImage("Potato", "Fruits & Vegetables", 10161),
          buildSpecificProductImage("Potato", "Fruits & Vegetables", 10162),
        ],
      },
      {
        name: "Fresh Onion : 1 kg",
        description: "Crisp onions for daily kitchen essentials.",
        price: 28,
        stock: 48,
        sizes: ["1 kg"],
        colors: ["Red"],
        images: [
          "https://chefsmandala.com/wp-content/uploads/2018/03/Onion-Red.jpg",
          buildSpecificProductImage("Onion", "Fruits & Vegetables", 10171),
          buildSpecificProductImage("Onion", "Fruits & Vegetables", 10172),
        ],
      },
      {
        name: "Fresh Tomato : 1 kg",
        description: "Juicy tomatoes for salads, curries and snacks.",
        price: 36,
        stock: 37,
        sizes: ["1 kg"],
        colors: ["Red"],
        images: [
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRp2-wGkyyHymPzZyVJp0RCrZoq8CWR0dsAlg&s",
          buildSpecificProductImage("Tomato", "Fruits & Vegetables", 10181),
          buildSpecificProductImage("Tomato", "Fruits & Vegetables", 10182),
        ],
      },
      {
        name: "Fresh Carrot : 1 kg",
        description: "Fresh carrots for juices, salads and cooking.",
        price: 44,
        stock: 29,
        sizes: ["1 kg"],
        colors: ["Orange"],
        images: [
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTAfkBmYDd4FYMT19HdDQ3ST5MDIHAkD-MiQg&s",
          buildSpecificProductImage("Carrot", "Fruits & Vegetables", 10191),
          buildSpecificProductImage("Carrot", "Fruits & Vegetables", 10192),
        ],
      },
    ],
  },
  {
    category: "Dairy & Bakery",
    description: "fresh dairy and bakery essentials for daily routines",
    priceStart: 35,
    stockStart: 90,
    imagePool: buildImagePool("milk,bread,butter,paneer,bakery", 20, 2000),
    sizes: ["200 g", "500 ml"],
    colors: ["Fresh"],
    items: ["Milk", "Curd", "Paneer", "Bread", "Butter"],
  },
  {
    category: "Snacks",
    description: "crunchy and ready-to-eat snack options for every mood",
    priceStart: 45,
    stockStart: 75,
    imagePool: buildImagePool("chips,biscuits,cookies,snacks", 20, 3000),
    sizes: ["150 g", "300 g"],
    colors: ["Pack"],
    items: ["Biscuits", "Cookies", "Wafers", "Namkeen", "Roasted Nuts"],
  },
  {
    category: "Beverages",
    description: "tea, coffee, juices and wellness beverages",
    priceStart: 20,
    stockStart: 85,
    imagePool: buildImagePool("tea,coffee,juice,beverage,bottle", 20, 4000),
    sizes: ["250 ml", "1 L"],
    colors: ["Liquid"],
    items: ["Tea", "Coffee", "Juice", "Buttermilk", "Energy Drink"],
  },
  {
    category: "Household",
    description: "cleaning and home maintenance essentials",
    priceStart: 35,
    stockStart: 70,
    imagePool: buildImagePool("detergent,cleaner,home,care", 20, 5000),
    sizes: ["500 ml", "1 L"],
    colors: ["Blue", "Green"],
    items: [
      "Dishwash",
      "Detergent",
      "Floor Cleaner",
      "Toilet Cleaner",
      "Air Freshener",
    ],
  },
  {
    category: "Personal Care",
    description: "daily grooming and hygiene essentials",
    priceStart: 40,
    stockStart: 65,
    imagePool: buildImagePool(
      "shampoo,soap,toothpaste,personal,care",
      20,
      6000,
    ),
    sizes: ["100 ml", "200 ml"],
    colors: ["Blue", "White"],
    items: ["Shampoo", "Body Wash", "Toothpaste", "Lotion", "Deodorant"],
  },
  {
    category: "Staples",
    description: "core kitchen staples for everyday cooking",
    priceStart: 32,
    stockStart: 72,
    imagePool: buildImagePool("rice,atta,dal,kitchen,staples", 20, 7000),
    sizes: ["1 kg", "5 kg"],
    colors: ["Natural"],
    items: ["Atta", "Rice", "Dal Mix", "Edible Oil", "Spices"],
  },
  {
    category: "Organic",
    description: "wellness and organic food choices",
    priceStart: 18,
    stockStart: 95,
    imagePool: buildImagePool("organic,millets,healthy,food", 20, 8000),
    sizes: ["500 g", "1 kg"],
    colors: ["Mixed"],
    items: ["Millets", "Organic Flour", "Seeds Mix", "Honey", "Green Tea"],
  },
  {
    category: "Kids Nutrition",
    description: "kids snacks, tiffin picks and growing nutrition essentials",
    priceStart: 30,
    stockStart: 85,
    imagePool: buildImagePool("kids,health,drink,snacks", 20, 9000),
    sizes: ["200 g", "400 g"],
    colors: ["Kids Pack"],
    items: [
      "Kids Cereal",
      "Chocolate Spread",
      "Peanut Butter",
      "Health Drink",
      "Tiffin Bites",
    ],
  },
  {
    category: "Premium Select",
    description: "imported, gourmet and festive special products",
    priceStart: 120,
    stockStart: 45,
    imagePool: buildImagePool("imported,gourmet,premium,food", 20, 10000),
    sizes: ["250 g", "500 g"],
    colors: ["Premium"],
    items: [
      "Imported Pasta",
      "Gourmet Sauce",
      "Olive Tapenade",
      "Gift Hamper",
      "Festive Box",
    ],
  },
];

const buildProducts = () =>
  categories.flatMap((group) =>
    group.customProducts
      ? group.customProducts.map((product) => ({
          ...product,
          category: group.category,
          rating: product.rating ?? 4.5,
          numReviews: product.numReviews ?? 2,
        }))
      : group.items.flatMap((item, itemIndex) =>
          variantLabels.map((variant, variantIndex) => {
            const categoryProductIndex =
              itemIndex * variantLabels.length + variantIndex;
            const baseLockSeed =
              (group.imagePool.length ? categoryProductIndex : itemIndex) +
              group.priceStart * 100;
            const images =
              group.category === "Staples" && item === "Atta"
                ? [
                    "https://m.media-amazon.com/images/I/9104JpXbv6L.jpg",
                    buildSpecificProductImage(
                      "Atta",
                      "Staples",
                      baseLockSeed + 1,
                    ),
                    buildSpecificProductImage(
                      "Atta",
                      "Staples",
                      baseLockSeed + 2,
                    ),
                  ]
                : group.category === "Staples" && item === "Spices"
                  ? [
                      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRdOQ7KUL6MUbEQBP5C66f6MdSqM2bOxfEvXg&s",
                      buildSpecificProductImage(
                        "Spices",
                        "Staples",
                        baseLockSeed + 1,
                      ),
                      buildSpecificProductImage(
                        "Spices",
                        "Staples",
                        baseLockSeed + 2,
                      ),
                    ]
                  : group.category === "Staples" && item === "Edible Oil"
                    ? [
                        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSl-o4QcX_lRFSI_w7e9OKl5RAVRUovz9ho9A&s",
                        buildSpecificProductImage(
                          "Edible Oil",
                          "Staples",
                          baseLockSeed + 1,
                        ),
                        buildSpecificProductImage(
                          "Edible Oil",
                          "Staples",
                          baseLockSeed + 2,
                        ),
                      ]
                    : group.category === "Staples" && item === "Dal Mix"
                      ? [
                          "https://www.mamtaskitchen.com/images/recipes/10381-1578244141.jpg",
                          buildSpecificProductImage(
                            "Dal Mix",
                            "Staples",
                            baseLockSeed + 1,
                          ),
                          buildSpecificProductImage(
                            "Dal Mix",
                            "Staples",
                            baseLockSeed + 2,
                          ),
                        ]
                      : group.category === "Dairy & Bakery" && item === "Bread"
                        ? [
                            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRG2bl-AVvTvYIdER05jX6n4SutGV7SNjUc0Q&s",
                            buildSpecificProductImage(
                              "Bread",
                              "Dairy & Bakery",
                              baseLockSeed + 1,
                            ),
                            buildSpecificProductImage(
                              "Bread",
                              "Dairy & Bakery",
                              baseLockSeed + 2,
                            ),
                          ]
                        : group.category === "Snacks" && item === "Namkeen"
                          ? [
                              "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUCnfTJ3JL4JR2Bg0dB8zLAzgvcPyAOC46YQ&s",
                              buildSpecificProductImage(
                                "Namkeen",
                                "Snacks",
                                baseLockSeed + 1,
                              ),
                              buildSpecificProductImage(
                                "Namkeen",
                                "Snacks",
                                baseLockSeed + 2,
                              ),
                            ]
                          : group.category === "Household" &&
                              item === "Air Freshener"
                            ? [
                                "https://m.media-amazon.com/images/G/31/img24/HPC/Stores/AirFresheners/Tile-3.png",
                                buildSpecificProductImage(
                                  "Air Freshener",
                                  "Household",
                                  baseLockSeed + 1,
                                ),
                                buildSpecificProductImage(
                                  "Air Freshener",
                                  "Household",
                                  baseLockSeed + 2,
                                ),
                              ]
                            : group.category === "Premium Select" &&
                                item === "Gift Hamper"
                              ? [
                                  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSK_BSg-TDM4B6hcOBEDYjYPevwrTew3k74zw&s",
                                  buildSpecificProductImage(
                                    "Gift Hamper",
                                    "Premium Select",
                                    baseLockSeed + 1,
                                  ),
                                  buildSpecificProductImage(
                                    "Gift Hamper",
                                    "Premium Select",
                                    baseLockSeed + 2,
                                  ),
                                ]
                              : group.category === "Organic" &&
                                  item === "Green Tea"
                                ? [
                                    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6WGu-K4oog1fBWtlI74pkdDBFLFThV0XW-w&s",
                                    buildSpecificProductImage(
                                      "Green Tea",
                                      "Organic",
                                      baseLockSeed + 1,
                                    ),
                                    buildSpecificProductImage(
                                      "Green Tea",
                                      "Organic",
                                      baseLockSeed + 2,
                                    ),
                                  ]
                                : group.category === "Kids Nutrition" &&
                                    item === "Peanut Butter"
                                  ? [
                                      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTkyGnL3ILmIEVM7T2h7HMxWKcx3ydxh96vHQ&s",
                                      buildSpecificProductImage(
                                        "Peanut Butter",
                                        "Kids Nutrition",
                                        baseLockSeed + 1,
                                      ),
                                      buildSpecificProductImage(
                                        "Peanut Butter",
                                        "Kids Nutrition",
                                        baseLockSeed + 2,
                                      ),
                                    ]
                                  : group.category === "Kids Nutrition" &&
                                      item === "Health Drink"
                                    ? [
                                        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSwc_rN82kJvLsn5OHkuxe6QSJkDcWyMmZSQ&s",
                                        buildSpecificProductImage(
                                          "Health Drink",
                                          "Kids Nutrition",
                                          baseLockSeed + 1,
                                        ),
                                        buildSpecificProductImage(
                                          "Health Drink",
                                          "Kids Nutrition",
                                          baseLockSeed + 2,
                                        ),
                                      ]
                                    : buildMultipleProductImages(
                                        item,
                                        group.category,
                                        baseLockSeed,
                                        3,
                                      );
            const price =
              group.priceStart + itemIndex * 8 + variant.priceOffset;
            const stock =
              group.stockStart - itemIndex * 2 + variant.stockOffset;

            return {
              name: `${item} ${variant.label}`,
              description: `${variant.label} ${item.toLowerCase()} from our ${group.category} collection, ideal for everyday grocery shopping and home essentials.`,
              price,
              category: group.category,
              stock: stock > 5 ? stock : 5,
              sizes: group.sizes,
              colors: group.colors,
              images: images,
              rating: 4.5,
              numReviews: 2,
            };
          }),
        ),
  );

module.exports = buildProducts();
