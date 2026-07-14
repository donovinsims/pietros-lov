import type { Category } from "@/ios/data";

export function mapMenuCategory(name: string): Category {
  const n = name.toLowerCase();
  if (n.includes("tray")) return "Family / Party Trays";
  if (n.includes("pizza")) return "Pizza";
  if (n.includes("chicken")) return "Chicken";
  if (n.includes("sandwich") || n.includes("calzone") || n.includes("stromboli")) return "Sandwiches";
  if (n.includes("pasta") || n.includes("dinner")) return "Dinners";
  if (n.includes("salad") || n.includes("appetizer") || n.includes("side")) return "Appetizers";
  if (n.includes("dessert")) return "Desserts";
  if (n.includes("drink") || n.includes("lunch") || n.includes("beverage")) return "Lunch";
  return "Appetizers";
}
