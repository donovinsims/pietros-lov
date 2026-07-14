import type { Pizza } from "./data";

export type OptionChoice = { id: string; label: string; priceDelta: number };
export type OptionGroup = {
  id: string;
  title: string;
  kind: "single" | "multi";
  required?: boolean;
  choices: OptionChoice[];
  defaultChoiceId?: string;
  maxSelections?: number;
};

// ── Pizza options ───────────────────────────────────────────────────────────
const PIZZA_SIZES: OptionChoice[] = [
  { id: "12", label: '12" Medium', priceDelta: -1.0 },
  { id: "14", label: '14" Large', priceDelta: 0 },
  { id: "16", label: '16" X-Large', priceDelta: 1.0 },
];

const STANDARD_TOPPINGS = [
  "Pepperoni", "Sausage", "Italian Beef", "Ham", "Bacon", "Meatball", "Chicken",
  "Mushroom", "Green pepper", "Onion", "Black olive", "Green olive", "Tomato",
  "Pineapple", "Jalapeño", "Banana pepper", "Spinach", "Extra cheese",
];

const CRUSTS: OptionChoice[] = [
  { id: "hand", label: "Hand-tossed", priceDelta: 0 },
  { id: "thick", label: "Thick", priceDelta: 1.5 },
  { id: "pan", label: "Pan", priceDelta: 2.5 },
  { id: "stuffed", label: "Stuffed", priceDelta: 3.5 },
  { id: "gf", label: 'Gluten-free 10"', priceDelta: 1.0 },
];

const PIZZA_SIDES: OptionChoice[] = [
  { id: "sauce", label: "Extra sauce", priceDelta: 0.9 },
  { id: "garlic-butter", label: "Garlic butter", priceDelta: 0.9 },
  { id: "pepperoncini", label: "Pepperoncini", priceDelta: 0.9 },
  { id: "giardiniera", label: "Hot giardiniera", priceDelta: 1.4 },
];

// ── Sandwich extras ─────────────────────────────────────────────────────────
const SANDWICH_EXTRAS: OptionChoice[] = [
  { id: "aujus", label: "Au jus", priceDelta: 1.0 },
  { id: "cheese", label: "Extra cheese", priceDelta: 1.65 },
];

// ── Dinner add-ons ──────────────────────────────────────────────────────────
const DINNER_EXTRAS: OptionChoice[] = [
  { id: "meatball", label: "Add a meatball", priceDelta: 2.45 },
  { id: "sausage", label: "Add sausage", priceDelta: 3.2 },
];

// ── Chicken piece counts (returns override price via option delta) ──────────
const CHICKEN_COUNTS: Record<string, OptionChoice[]> = {};

export function getOptionsFor(p: Pizza): OptionGroup[] {
  const groups: OptionGroup[] = [];

  if (p.category === "Pizza") {
    // Cauliflower is fixed size only
    if (p.id !== "gf-cauliflower") {
      groups.push({
        id: "size", title: "Size", kind: "single", required: true,
        choices: PIZZA_SIZES, defaultChoiceId: "14",
      });
      groups.push({
        id: "crust", title: "Crust", kind: "single", required: true,
        choices: CRUSTS, defaultChoiceId: p.id === "stuffed" ? "stuffed"
          : p.id === "pan" ? "pan" : p.id === "thick" ? "thick" : "hand",
      });
    }
    groups.push({
      id: "toppings", title: "Toppings", kind: "multi",
      choices: STANDARD_TOPPINGS.map((t) => ({
        id: t.toLowerCase().replace(/\s+/g, "-"),
        label: t,
        priceDelta: 1.75,
      })),
    });
    groups.push({
      id: "sides", title: "On the side", kind: "multi",
      choices: PIZZA_SIDES,
    });
  }

  if (p.category === "Sandwiches") {
    groups.push({
      id: "extras", title: "Add-ons", kind: "multi",
      choices: SANDWICH_EXTRAS,
    });
    if (p.id === "calzone") {
      groups.push({
        id: "cz-toppings", title: "Toppings (up to 3 free)", kind: "multi",
        maxSelections: 6,
        choices: STANDARD_TOPPINGS.slice(0, 10).map((t, i) => ({
          id: t.toLowerCase().replace(/\s+/g, "-"),
          label: t,
          priceDelta: i < 3 ? 0 : 0.9,
        })),
      });
    }
  }

  if (p.category === "Dinners") {
    groups.push({
      id: "extras", title: "Add-ons", kind: "multi",
      choices: DINNER_EXTRAS,
    });
  }

  if (p.category === "Appetizers") {
    if (p.id === "reg-wings" || p.id === "hot-wings" || p.id === "tenders") {
      groups.push({
        id: "add-fries", title: "Make it a combo", kind: "single",
        choices: [
          { id: "no", label: "Just the item", priceDelta: 0 },
          { id: "yes", label: "Add fries", priceDelta: 2.0 },
        ],
        defaultChoiceId: "no",
      });
    }
    if (p.id === "garlic-bread") {
      groups.push({
        id: "cheese", title: "Add cheese", kind: "single",
        choices: [
          { id: "no", label: "No", priceDelta: 0 },
          { id: "yes", label: "Yes (+$0.70)", priceDelta: 0.7 },
        ],
        defaultChoiceId: "no",
      });
    }
  }

  // Always allow special instructions via the notes field on the product page.
  return groups;
}

export function priceFor(p: Pizza, selected: Record<string, string | string[]>): number {
  let total = p.price;
  const opts = getOptionsFor(p);
  for (const g of opts) {
    const value = selected[g.id];
    if (!value) continue;
    if (g.kind === "single") {
      const c = g.choices.find((x) => x.id === value);
      if (c) total += c.priceDelta;
    } else if (Array.isArray(value)) {
      for (const id of value) {
        const c = g.choices.find((x) => x.id === id);
        if (c) total += c.priceDelta;
      }
    }
  }
  return total;
}
