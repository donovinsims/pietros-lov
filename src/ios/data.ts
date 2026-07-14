export type Pizza = {
  id: string;
  name: string;
  price: number;
  rating: number;
  reviews: number;
  minutes: number;
  category: Category;
  description: string;
  image: string;
};

export const CATEGORIES = [
  "Pizza",
  "Chicken",
  "Appetizers",
  "Sandwiches",
  "Dinners",
  "Desserts",
  "Family / Party Trays",
  "Lunch",
] as const;
export type Category = (typeof CATEGORIES)[number];

// A small set of hosted photos we cycle through for items without a dedicated shot.
const IMG_MARGHERITA =
  "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=800&auto=format&fit=crop&q=70";
const IMG_DIAVOLA =
  "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&auto=format&fit=crop&q=70";
const IMG_FUNGHI =
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&auto=format&fit=crop&q=70";
const IMG_PROSCIUTTO =
  "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=800&auto=format&fit=crop&q=70";
const IMG_CHICKEN =
  "https://images.unsplash.com/photo-1562967914-608f82629710?w=800&auto=format&fit=crop&q=70";
const IMG_APPS =
  "https://images.unsplash.com/photo-1548340748-6d2b7d7da280?w=800&auto=format&fit=crop&q=70";
const IMG_SANDWICH =
  "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800&auto=format&fit=crop&q=70";
const IMG_PASTA =
  "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&auto=format&fit=crop&q=70";
const IMG_DESSERT =
  "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800&auto=format&fit=crop&q=70";
const IMG_LUNCH =
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=70";

const POOL = [IMG_MARGHERITA, IMG_DIAVOLA, IMG_FUNGHI, IMG_PROSCIUTTO];
const CATEGORY_IMG: Record<Category, string> = {
  Pizza: IMG_MARGHERITA,
  Chicken: IMG_CHICKEN,
  Appetizers: IMG_APPS,
  Sandwiches: IMG_SANDWICH,
  Dinners: IMG_PASTA,
  Desserts: IMG_DESSERT,
  "Family / Party Trays": IMG_PASTA,
  Lunch: IMG_LUNCH,
};
const img = (i: number) => POOL[i % POOL.length];
export const categoryImage = (c: Category) => CATEGORY_IMG[c];

// Pietro's Pizzeria — Roscoe, IL. Prices are for the Large (14") size when applicable.
export const PIZZAS: Pizza[] = [
  // ── Pizza (leading 4 keep dedicated photos — index 0..3 used by product/hero) ──
  {
    id: "cheese",
    name: 'Cheese Pizza — Large 14"',
    price: 13.35,
    rating: 4.8,
    reviews: 412,
    minutes: 22,
    category: "Pizza",
    description:
      "Our classic hand-tossed cheese pizza with house red sauce and a generous blanket of mozzarella. Also available 12\" $12.35, 16\" $14.35, or 10\" gluten-free crust $13.35.",
    image: IMG_MARGHERITA,
  },
  {
    id: "deluxe",
    name: "Pietro's Deluxe — Large 14\"",
    price: 23.05,
    rating: 4.9,
    reviews: 328,
    minutes: 25,
    category: "Pizza",
    description:
      "The house favorite: sausage, pepperoni, mushrooms, green pepper, onion and black olives on our signature crust. 12\" $21.05 / 16\" $25.05.",
    image: IMG_DIAVOLA,
  },
  {
    id: "stuffed",
    name: "Pietro's Stuffed — Large 14\"",
    price: 16.85,
    rating: 4.9,
    reviews: 214,
    minutes: 32,
    category: "Pizza",
    description:
      "Two layers of dough packed with mozzarella and topped with our red sauce. 12\" $15.85 / 16\" $17.85. Add toppings from $2.00.",
    image: IMG_FUNGHI,
  },
  {
    id: "pan",
    name: "Pietro's Pan — Large 14\"",
    price: 15.85,
    rating: 4.7,
    reviews: 176,
    minutes: 28,
    category: "Pizza",
    description:
      "Thick, buttery pan crust with crispy cheese edges. 12\" $14.85 / 16\" $16.85. Each topping $1.75–$2.25.",
    image: IMG_PROSCIUTTO,
  },
  {
    id: "thick",
    name: "Pietro's Thick — Large 14\"",
    price: 14.85,
    rating: 4.6,
    reviews: 121,
    minutes: 26,
    category: "Pizza",
    description:
      "Our hearty thick-crust pie. 12\" $13.85 / 16\" $15.85. Each topping $1.75–$2.25.",
    image: IMG_MARGHERITA,
  },
  {
    id: "gf-cauliflower",
    name: "Gluten-Free Cauliflower — 10\"",
    price: 14.35,
    rating: 4.5,
    reviews: 58,
    minutes: 22,
    category: "Pizza",
    description: "10\" cauliflower crust with red sauce and mozzarella. Gluten-free.",
    image: IMG_MARGHERITA,
  },

  // ── Broaster Chicken ──
  { id: "chick-4", name: "Broaster Chicken · 4 pc", price: 9.85, rating: 4.8, reviews: 190, minutes: 18, category: "Chicken", description: "Four pieces of our famous pressure-fried Broaster chicken.", image: IMG_CHICKEN },
  { id: "chick-8", name: "Broaster Chicken · 8 pc", price: 16.85, rating: 4.8, reviews: 142, minutes: 20, category: "Chicken", description: "Eight pieces — great for two.", image: IMG_CHICKEN },
  { id: "chick-12", name: "Broaster Chicken · 12 pc", price: 21.85, rating: 4.9, reviews: 88, minutes: 22, category: "Chicken", description: "Twelve pieces — feeds the family.", image: IMG_CHICKEN },
  { id: "chick-16", name: "Broaster Chicken · 16 pc", price: 27.60, rating: 4.8, reviews: 46, minutes: 24, category: "Chicken", description: "Sixteen pieces of Broaster chicken.", image: IMG_CHICKEN },
  { id: "chick-20", name: "Broaster Chicken · 20 pc", price: 31.60, rating: 4.8, reviews: 34, minutes: 26, category: "Chicken", description: "Twenty pieces of Broaster chicken.", image: IMG_CHICKEN },
  { id: "chick-24", name: "Broaster Chicken · 24 pc", price: 35.60, rating: 4.9, reviews: 22, minutes: 28, category: "Chicken", description: "Two dozen pieces — perfect for a party.", image: IMG_CHICKEN },
  { id: "wedges", name: "Potato Wedges (Lb.)", price: 5.85, rating: 4.6, reviews: 74, minutes: 12, category: "Chicken", description: "A pound of golden, seasoned potato wedges.", image: IMG_CHICKEN },

  // ── Appetizers ──
  { id: "fried-pickles", name: "Fried Pickles", price: 7.00, rating: 4.6, reviews: 82, minutes: 10, category: "Appetizers", description: "Crispy fried pickle chips with chipotle ranch.", image: IMG_APPS },
  { id: "fries", name: "French Fries", price: 3.50, rating: 4.5, reviews: 210, minutes: 8, category: "Appetizers", description: "Golden, salted fries.", image: IMG_APPS },
  { id: "onion-rings", name: "Onion Rings", price: 5.25, rating: 4.5, reviews: 65, minutes: 10, category: "Appetizers", description: "Beer-battered onion rings.", image: IMG_APPS },
  { id: "fried-mushrooms", name: "Fried Mushrooms", price: 5.75, rating: 4.4, reviews: 41, minutes: 10, category: "Appetizers", description: "Breaded button mushrooms fried crisp.", image: IMG_APPS },
  { id: "mozz-sticks", name: "Fried Mozzarella Sticks", price: 6.75, rating: 4.7, reviews: 118, minutes: 10, category: "Appetizers", description: "Six sticks of golden mozzarella with marinara.", image: IMG_APPS },
  { id: "reg-wings", name: "Regular Wings", price: 8.45, rating: 4.6, reviews: 96, minutes: 14, category: "Appetizers", description: "Classic bone-in wings. Add fries for $2.00.", image: IMG_APPS },
  { id: "hot-wings", name: "Hot Wings", price: 8.55, rating: 4.7, reviews: 88, minutes: 14, category: "Appetizers", description: "Tossed in our house hot sauce. Add fries for $2.00.", image: IMG_APPS },
  { id: "curds", name: "Fried Cheese Curds", price: 7.25, rating: 4.7, reviews: 71, minutes: 10, category: "Appetizers", description: "Wisconsin-style fried cheese curds.", image: IMG_APPS },
  { id: "poppers", name: "Jalapeño Poppers", price: 7.25, rating: 4.5, reviews: 54, minutes: 10, category: "Appetizers", description: "Cream-cheese stuffed jalapeños.", image: IMG_APPS },
  { id: "tenders", name: "Chicken Tenders", price: 7.95, rating: 4.6, reviews: 92, minutes: 12, category: "Appetizers", description: "Hand-breaded tenders. Add fries for $2.10.", image: IMG_APPS },
  { id: "shrimp", name: "Popcorn Shrimp", price: 8.00, rating: 4.4, reviews: 37, minutes: 12, category: "Appetizers", description: "Bite-size breaded shrimp.", image: IMG_APPS },
  { id: "garlic-bread", name: "Garlic Bread", price: 3.05, rating: 4.5, reviews: 68, minutes: 8, category: "Appetizers", description: "Fresh-baked garlic bread. Add cheese +$0.70.", image: IMG_APPS },
  { id: "pizza-bread", name: "Pizza Bread", price: 4.05, rating: 4.6, reviews: 51, minutes: 10, category: "Appetizers", description: "Melty pizza-topped garlic bread.", image: IMG_APPS },
  { id: "bread-sticks", name: "Bread Sticks (cheese-filled)", price: 5.05, rating: 4.7, reviews: 63, minutes: 10, category: "Appetizers", description: "Cheese-filled bread sticks with marinara.", image: IMG_APPS },
  { id: "fried-ravioli", name: "Fried Ravioli", price: 8.45, rating: 4.6, reviews: 42, minutes: 12, category: "Appetizers", description: "Toasted ravioli with marinara.", image: IMG_APPS },

  // ── Sandwiches (served with fries) ──
  { id: "italian-beef", name: "Italian Beef", price: 9.35, rating: 4.8, reviews: 154, minutes: 12, category: "Sandwiches", description: "Slow-roasted Italian beef on French bread. Served with fries.", image: IMG_SANDWICH },
  { id: "italian-sausage", name: "Italian Sausage", price: 9.15, rating: 4.7, reviews: 98, minutes: 12, category: "Sandwiches", description: "Grilled Italian sausage with peppers. Served with fries.", image: IMG_SANDWICH },
  { id: "meatball", name: "Italian Meatball", price: 9.15, rating: 4.7, reviews: 82, minutes: 12, category: "Sandwiches", description: "House meatballs in red sauce. Served with fries.", image: IMG_SANDWICH },
  { id: "combo", name: "Combo Sandwich", price: 11.70, rating: 4.9, reviews: 76, minutes: 14, category: "Sandwiches", description: "Italian beef and sausage together. Served with fries.", image: IMG_SANDWICH },
  { id: "fish", name: "Fish Sandwich", price: 9.60, rating: 4.5, reviews: 44, minutes: 12, category: "Sandwiches", description: "Breaded cod filet. Served with fries.", image: IMG_SANDWICH },
  { id: "chicken-sand", name: "Chicken Sandwich", price: 9.60, rating: 4.6, reviews: 61, minutes: 12, category: "Sandwiches", description: "Grilled chicken breast. Served with fries.", image: IMG_SANDWICH },
  { id: "chicken-parm-sand", name: "Chicken Parm. Sandwich", price: 10.00, rating: 4.7, reviews: 58, minutes: 14, category: "Sandwiches", description: "Chicken parm with red sauce and mozzarella. Served with fries.", image: IMG_SANDWICH },
  { id: "hot-calzone", name: "Hot Calzone", price: 9.10, rating: 4.6, reviews: 39, minutes: 16, category: "Sandwiches", description: "Folded pizza pocket with the works.", image: IMG_SANDWICH },
  { id: "calzone", name: "Build-Your-Own Calzone", price: 9.60, rating: 4.6, reviews: 47, minutes: 16, category: "Sandwiches", description: "Choose up to 3 toppings. Additional toppings $0.90 ea.", image: IMG_SANDWICH },

  // ── Dinners (served with salad & bread) ──
  { id: "spaghetti", name: "Spaghetti", price: 9.85, rating: 4.6, reviews: 132, minutes: 18, category: "Dinners", description: "Classic spaghetti with red sauce. Served with salad & bread.", image: IMG_PASTA },
  { id: "mostaccioli", name: "Mostaccioli", price: 9.85, rating: 4.6, reviews: 89, minutes: 18, category: "Dinners", description: "Baked mostaccioli. Served with salad & bread.", image: IMG_PASTA },
  { id: "lasagna", name: "Meat Lasagna", price: 11.35, rating: 4.9, reviews: 168, minutes: 22, category: "Dinners", description: "Layers of pasta, seasoned meat, ricotta and mozzarella.", image: IMG_PASTA },
  { id: "tortellini", name: "Meat Tortellini", price: 11.35, rating: 4.7, reviews: 71, minutes: 20, category: "Dinners", description: "Meat tortellini in red sauce.", image: IMG_PASTA },
  { id: "meat-ravioli", name: "Meat Ravioli", price: 11.35, rating: 4.7, reviews: 84, minutes: 20, category: "Dinners", description: "Meat-stuffed ravioli in red sauce.", image: IMG_PASTA },
  { id: "cheese-ravioli", name: "Cheese Ravioli", price: 11.35, rating: 4.7, reviews: 76, minutes: 20, category: "Dinners", description: "Cheese-stuffed ravioli in red sauce.", image: IMG_PASTA },
  { id: "chicken-parm", name: "Chicken Parm.", price: 11.35, rating: 4.8, reviews: 112, minutes: 22, category: "Dinners", description: "Breaded chicken breast with mozzarella and red sauce.", image: IMG_PASTA },
  { id: "veal-parm", name: "Veal Parm.", price: 11.35, rating: 4.7, reviews: 48, minutes: 22, category: "Dinners", description: "Breaded veal with mozzarella and red sauce.", image: IMG_PASTA },
  { id: "shrimp-parm", name: "Shrimp Parm.", price: 12.85, rating: 4.6, reviews: 33, minutes: 22, category: "Dinners", description: "Breaded shrimp with mozzarella and red sauce.", image: IMG_PASTA },
  { id: "half-chicken", name: "1/2 Fried Chicken", price: 11.60, rating: 4.8, reviews: 96, minutes: 24, category: "Dinners", description: "Half chicken with fries.", image: IMG_PASTA },
  { id: "fried-cod", name: "Fried Cod", price: 13.75, rating: 4.7, reviews: 52, minutes: 20, category: "Dinners", description: "Beer-battered cod with fries.", image: IMG_PASTA },
  { id: "fried-shrimp", name: "Fried Shrimp", price: 12.85, rating: 4.6, reviews: 41, minutes: 20, category: "Dinners", description: "Breaded shrimp with fries.", image: IMG_PASTA },
  { id: "pietros-salad", name: "Pietro's Salad", price: 9.85, rating: 4.5, reviews: 68, minutes: 8, category: "Dinners", description: "Our signature Italian chopped salad.", image: IMG_PASTA },

  // ── Desserts ──
  { id: "cannoli-cake", name: "Cannoli Cake", price: 6.00, rating: 4.8, reviews: 92, minutes: 5, category: "Desserts", description: "Cannoli-cream layer cake.", image: IMG_DESSERT },
  { id: "red-velvet", name: "Red Velvet Cake", price: 6.00, rating: 4.7, reviews: 71, minutes: 5, category: "Desserts", description: "Classic red velvet with cream cheese frosting.", image: IMG_DESSERT },
  { id: "confetti", name: "Vanilla Confetti Cake", price: 6.00, rating: 4.6, reviews: 44, minutes: 5, category: "Desserts", description: "Vanilla sprinkle celebration cake.", image: IMG_DESSERT },
  { id: "black-white", name: "Black & White Cake", price: 6.00, rating: 4.6, reviews: 38, minutes: 5, category: "Desserts", description: "Layered vanilla and chocolate.", image: IMG_DESSERT },
  { id: "brownie", name: "Brownie Bites", price: 4.95, rating: 4.7, reviews: 88, minutes: 5, category: "Desserts", description: "Warm fudgy brownie bites.", image: IMG_DESSERT },
  { id: "carrot", name: "Carrot Cake", price: 6.00, rating: 4.7, reviews: 52, minutes: 5, category: "Desserts", description: "Spiced carrot cake with cream cheese frosting.", image: IMG_DESSERT },
  { id: "rainbow", name: "Vanilla Rainbow Cake", price: 6.00, rating: 4.5, reviews: 29, minutes: 5, category: "Desserts", description: "Rainbow vanilla layer cake.", image: IMG_DESSERT },
  { id: "fudge", name: "Chocolate Fudge Cake", price: 6.00, rating: 4.8, reviews: 74, minutes: 5, category: "Desserts", description: "Rich chocolate fudge layer cake.", image: IMG_DESSERT },
  { id: "lava", name: "Lava Cake", price: 4.95, rating: 4.9, reviews: 121, minutes: 6, category: "Desserts", description: "Molten chocolate lava cake.", image: IMG_DESSERT },

  // ── Lunch Specials ──
  { id: "personal", name: "Personal Pizza + Pop", price: 5.50, rating: 4.7, reviews: 61, minutes: 15, category: "Lunch", description: "Personal one-topping pizza and a drink. Add'l toppings $0.50.", image: IMG_LUNCH },
  { id: "large-1t", name: "Large 1-Topping Pizza", price: 14.60, rating: 4.7, reviews: 48, minutes: 20, category: "Lunch", description: "Lunch special: large pizza with one topping.", image: IMG_LUNCH },
  { id: "slice-1", name: "1 Slice + Pop", price: 4.20, rating: 4.6, reviews: 84, minutes: 6, category: "Lunch", description: "Grab-and-go slice with a drink.", image: IMG_LUNCH },
  { id: "slice-2", name: "2 Slices + Pop", price: 7.20, rating: 4.7, reviews: 72, minutes: 6, category: "Lunch", description: "Two slices and a drink.", image: IMG_LUNCH },
  { id: "half-pasta", name: "1/2 Spaghetti or Mostaccioli", price: 5.50, rating: 4.5, reviews: 33, minutes: 12, category: "Lunch", description: "Half-order of pasta with half loaf of bread and a drink.", image: IMG_LUNCH },
  { id: "half-sand", name: "1/2 Sandwich + 1/2 Fries", price: 5.50, rating: 4.6, reviews: 41, minutes: 10, category: "Lunch", description: "Half sandwich with half fries and a drink.", image: IMG_LUNCH },
];
