export const FOOD_ITEMS = [
  {
    id: "salmon-sushi",
    name: "Salmon Nigiri & Roll Set",
    japaneseName: "サーモン寿司セット",
    description: "Fresh Atlantic salmon over seasoned sushi rice with avocado roll slices, served with pickled ginger and wasabi.",
    price: 18500,
    category: "Sushi",
    image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80",
    ingredients: ["Atlantic Salmon", "Koshihikari Rice", "Avocado", "Nori", "Wasabi", "Pickled Ginger"],
    prepTime: "15 - 20 mins",
    spicy: false,
    isPopular: true
  },
  {
    id: "california-roll",
    name: "Classic California Roll",
    japaneseName: "カリフォルニアロール",
    description: "Crab meat stick, cucumber, and creamy avocado rolled inside out with toasted sesame seeds and flying fish roe.",
    price: 14000,
    category: "Sushi",
    image: "https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=800&q=80",
    ingredients: ["Crab Stick", "Avocado", "Cucumber", "Tobiko", "Sushi Rice", "Sesame Seeds"],
    prepTime: "12 - 15 mins",
    spicy: false,
    isPopular: false
  },
  {
    id: "spicy-tuna-roll",
    name: "Spicy Dragon Roll",
    japaneseName: "スパイシードラゴンロール",
    description: "Shrimp tempura and cucumber topped with spicy tuna, avocado slices, unagi sauce, and crispy shallots.",
    price: 21000,
    category: "Sushi",
    image: "https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=800&q=80",
    ingredients: ["Shrimp Tempura", "Yellowfin Tuna", "Sriracha Mayo", "Avocado", "Unagi Sauce", "Shallots"],
    prepTime: "15 - 20 mins",
    spicy: true,
    isPopular: true
  },
  {
    id: "tonkotsu-ramen",
    name: "Classic Tonkotsu Ramen",
    japaneseName: "豚骨ラーメン",
    description: "Rich 18-hour pork bone broth served with tender Chashu pork belly, ajitsuke tamago egg, bamboo shoots, and green onion.",
    price: 19500,
    category: "Ramen",
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80",
    ingredients: ["Rich Pork Broth", "Chashu Pork Belly", "Ramen Noodles", "Ramen Egg", "Menma Bamboo", "Scallions"],
    prepTime: "20 - 25 mins",
    spicy: false,
    isPopular: true
  },
  {
    id: "chicken-katsu-ramen",
    name: "Spicy Chicken Katsu Ramen",
    japaneseName: "スパイシーチキンカツラーメン",
    description: "Crispy panko-crusted chicken fillet served over spicy sesame miso broth with ramen noodles, wood ear mushrooms, and chili oil.",
    price: 17500,
    category: "Ramen",
    image: "https://images.unsplash.com/photo-1591814468924-caf88d1232e1?auto=format&fit=crop&w=800&q=80",
    ingredients: ["Panko Chicken Fillet", "Spicy Miso Broth", "Chili Oil", "Wood Ear Mushroom", "Sweet Corn", "Noodles"],
    prepTime: "20 - 25 mins",
    spicy: true,
    isPopular: true
  },
  {
    id: "veggie-shoyu-ramen",
    name: "Wild Mushroom Shoyu Ramen",
    japaneseName: "野茸醤油ラーメン",
    description: "Savory soy sauce broth infused with kombu and shiitake mushrooms, served with bok choy, tofu, and sweet corn.",
    price: 15500,
    category: "Ramen",
    image: "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=800&q=80",
    ingredients: ["Shiitake Dashi Broth", "Seared Tofu", "Bok Choy", "Enoki Mushrooms", "Sweet Corn", "Nori"],
    prepTime: "18 - 22 mins",
    spicy: false,
    isPopular: false
  },
  {
    id: "beef-gyudon",
    name: "Signature Beef Gyudon",
    japaneseName: "牛丼",
    description: "Thinly sliced Ribeye beef and caramelized onions simmered in sweet dashi broth, served over steamed Japanese rice with poached egg.",
    price: 18000,
    category: "Donburi",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    ingredients: ["Ribeye Beef", "Sweet Dashi Sauce", "Onions", "Poached Onsen Egg", "Steamed Rice", "Beni Shoga"],
    prepTime: "15 - 20 mins",
    spicy: false,
    isPopular: true
  },
  {
    id: "chicken-teriyaki-don",
    name: "Grilled Chicken Teriyaki Don",
    japaneseName: "照り焼きチキン丼",
    description: "Succulent grilled chicken thigh glazed in house-made mirin teriyaki sauce, served on rice with steamed broccolini and sesame.",
    price: 16500,
    category: "Donburi",
    image: "https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=800&q=80",
    ingredients: ["Chicken Thigh", "House Teriyaki Glaze", "Steamed Rice", "Broccolini", "Pickled Daikon", "Toasted Sesame"],
    prepTime: "15 - 20 mins",
    spicy: false,
    isPopular: false
  },
  {
    id: "ebi-tempura",
    name: "Crispy Ebi Shrimp Tempura",
    japaneseName: "海老天ぷら",
    description: "Jumbo tiger prawns dipped in light tempura batter and fried to golden perfection, served with warm dashi dipping sauce.",
    price: 16000,
    category: "Tempura",
    image: "https://images.unsplash.com/photo-1581515282460-013d31e2c608?auto=format&fit=crop&w=800&q=80",
    ingredients: ["Jumbo Tiger Prawns", "Tempura Batter", "Tentsuyu Sauce", "Grated Daikon", "Ginger"],
    prepTime: "12 - 15 mins",
    spicy: false,
    isPopular: true
  },
  {
    id: "veggie-tempura",
    name: "Assorted Vegetable Tempura",
    japaneseName: "野菜天ぷら",
    description: "Crispy seasonal vegetables including sweet potato, kabocha pumpkin, lotus root, and shishito peppers with seasoned salt.",
    price: 12500,
    category: "Tempura",
    image: "https://images.unsplash.com/photo-1615361200141-f45040f367be?auto=format&fit=crop&w=800&q=80",
    ingredients: ["Sweet Potato", "Kabocha Squash", "Lotus Root", "Shishito Pepper", "Matcha Salt"],
    prepTime: "12 - 15 mins",
    spicy: false,
    isPopular: false
  },
  {
    id: "pan-seared-gyoza",
    name: "Pan-Seared Pork Gyoza (6pcs)",
    japaneseName: "焼き餃子",
    description: "Handmade dumplings filled with minced pork, cabbage, garlic, and ginger, seared crispy on bottom and steamed juicy.",
    price: 9500,
    category: "Sides",
    image: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=800&q=80",
    ingredients: ["Pork Shoulder", "Napa Cabbage", "Garlic Chives", "Ginger", "Sesame Ponzu Sauce"],
    prepTime: "10 - 12 mins",
    spicy: false,
    isPopular: true
  },
  {
    id: "salted-edamame",
    name: "Steamed Sea Salt Edamame",
    japaneseName: "枝豆",
    description: "Young tender soybeans steamed in pod and tossed with flaky Japanese Maldon sea salt.",
    price: 6500,
    category: "Sides",
    image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80",
    ingredients: ["Young Soybeans", "Flaky Sea Salt", "Sesame Oil Touch"],
    prepTime: "5 - 8 mins",
    spicy: false,
    isPopular: false
  },
  {
    id: "miso-soup",
    name: "Traditional Red Miso Soup",
    japaneseName: "味噌汁",
    description: "Warm red miso dashi broth with silky silken tofu, wakame seaweed, and freshly chopped scallions.",
    price: 5500,
    category: "Sides",
    image: "https://images.unsplash.com/photo-1607528971899-2e89e6c0ec69?auto=format&fit=crop&w=800&q=80",
    ingredients: ["Aka Miso Paste", "Dashi Stock", "Silken Tofu", "Wakame Seaweed", "Spring Onions"],
    prepTime: "5 - 8 mins",
    spicy: false,
    isPopular: false
  },
  {
    id: "matcha-cheesecake",
    name: "Uji Matcha Japanese Cheesecake",
    japaneseName: "抹茶チーズケーキ",
    description: "Light and fluffy soufflé cheesecake infused with authentic Uji green tea matcha powder, served with sweet red bean paste.",
    price: 11000,
    category: "Drinks",
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80",
    ingredients: ["Uji Matcha", "Japanese Cream Cheese", "Whipped Egg White", "Azuki Red Bean"],
    prepTime: "5 mins",
    spicy: false,
    isPopular: true
  },
  {
    id: "iced-matcha-latte",
    name: "Iced Uji Matcha Cream Latte",
    japaneseName: "アイス抹茶ラテ",
    description: "Ceremonial grade Japanese green tea whisked fresh, poured over chilled oat milk and sea salt cream foam.",
    price: 7500,
    category: "Drinks",
    image: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80",
    ingredients: ["Ceremonial Matcha", "Oat Milk", "Sea Salt Cream", "Organic Agave"],
    prepTime: "5 mins",
    spicy: false,
    isPopular: true
  },
  {
    id: "ramune-original",
    name: "Classic Japanese Ramune Soda",
    japaneseName: "ラムネ",
    description: "Iconic Japanese marble soda with bubbly lemon-lime refreshment in a traditional glass bottle.",
    price: 4500,
    category: "Drinks",
    image: "https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=800&q=80",
    ingredients: ["Carbonated Water", "Citric Acid", "Natural Citrus Flavor"],
    prepTime: "2 mins",
    spicy: false,
    isPopular: false
  }
];

export const CATEGORIES = ["All", "Sushi", "Ramen", "Donburi", "Tempura", "Sides", "Drinks"];

export const DELIVERY_FEE = 2000;

export const formatPrice = (price) => {
  return "₦" + price.toLocaleString("en-NG");
};
