import { addDays, isOpenOn, isoDate } from "./restaurant";
import type { MenuItem, Reservation, Section, Status, Tag } from "./types";

type Dish = [id: string, name: string, dollars: number, description: string, tags: Tag[], image?: string];

const menu: Record<Section, Dish[]> = {
  "Small plates": [
    ["green-hummus", "Green hummus", 13, "Broad beans, tomatoes, pomegranate, toasted almonds and flowers from the garden", ["Vegan", "Gluten free", "Contains nuts"], "1484980972926-edee96e0960d"],
    ["garden-salad", "Garden salad", 12, "Leaves, carrot, olives, red onion, white cheese and walnuts", ["Vegetarian", "Gluten free", "Contains nuts"], "1540189549336-e6e99c3679fe"],
    ["warm-bread", "Warm bread", 6, "Baked at four each afternoon, with cultured butter and sea salt", ["Vegetarian"]],
    ["chilled-tomato", "Chilled tomato soup", 10, "Ripe tomatoes, cucumber, sherry vinegar and good oil", ["Vegan", "Gluten free"]],
  ],
  Pasta: [
    ["prawn-spaghetti", "Prawn spaghetti", 26, "Whole prawns, cherry tomatoes, garlic and parsley, brought in the pan", [], "1563379926898-05f4575a45d8"],
    ["pesto-farfalle", "Pesto farfalle", 19, "Basil pesto, tomatoes and rocket", ["Vegetarian", "Contains nuts"], "1473093295043-cdd812d0e601"],
    ["spring-spaghetti", "Spring spaghetti", 21, "Broad beans, cured ham and a spoon of ricotta", [], "1481931098730-318b6f776db0"],
  ],
  "From the grill": [
    ["lake-salmon", "Salmon and spinach", 29, "Crisp skin, wilted spinach, cucumber relish and soy butter", ["Gluten free"], "1467003909585-2f8a72700288"],
    ["seared-beef", "Seared beef, chilli and herbs", 34, "Served pink and sliced, with cashews, red onion and a sharp dressing", ["Gluten free", "Contains nuts"], "1504674900247-0877df9cc836"],
    ["grilled-squid", "Grilled squid", 27, "Roast potatoes, parsley, leaves and a smoky sauce for the bread", [], "1476224203421-9ac39bcb3327"],
    ["slow-ribs", "Slow ribs", 31, "Eight hours in a low oven, finished over coals, with pickles and chips", [], "1544025162-d76694265947"],
  ],
  Dessert: [
    ["strawberry-panna-cotta", "Strawberry panna cotta", 11, "Set just firm, with strawberries and rosemary", ["Gluten free"], "1488477181946-6428a0291777"],
    ["caramel-sundae", "Brownie, ice cream, caramel", 12, "Poured at the table", ["Vegetarian"], "1551024506-0bccd828d307"],
    ["lemon-sorbet", "Lemon sorbet", 8, "Two scoops, nothing else", ["Vegan", "Gluten free"]],
  ],
  Drinks: [
    ["old-fashioned", "House old fashioned", 15, "Bourbon, burnt sugar, bitters and orange", ["Vegan", "Gluten free"], "1470337458703-46ad1756a187"],
    ["house-red", "House red", 11, "A light red that likes to be slightly cold. By the glass", ["Vegan", "Gluten free"]],
    ["mint-lemonade", "Mint lemonade", 7, "Pressed to order", ["Vegan", "Gluten free"]],
  ],
};

export const seedMenu: MenuItem[] = Object.entries(menu).flatMap(([section, dishes], s) =>
  dishes.map(([id, name, dollars, description, tags, image], i) => ({
    id,
    name,
    section: section as Section,
    price: dollars * 100,
    description,
    image: image ?? null,
    tags,
    available: id !== "chilled-tomato",
    position: s * 100 + i,
  })),
);

// [open day, table, time, guests, name, status when in the past or today, note]
const book: [number, string, string, number, string, Status, string?][] = [
  [-2, "T3", "19:00", 4, "Elena Petrov", "Finished"],
  [-2, "D1", "20:00", 2, "Marcus Bell", "Finished"],
  [-1, "D4", "19:30", 7, "Fatima Zahra", "Finished", "Birthday, bringing a cake"],
  [-1, "T1", "18:30", 2, "Oliver Grant", "No-show"],
  [0, "T2", "12:30", 2, "Rosa Lindqvist", "Confirmed"],
  [0, "D3", "13:00", 3, "Tariq Aziz", "Confirmed", "One high chair"],
  [0, "T4", "18:30", 4, "Hana Kovac", "Confirmed", "Asked for the sunset side"],
  [0, "T6", "19:00", 6, "The Adeyemi family", "Confirmed"],
  [0, "D1", "19:00", 2, "Sam Whitlock", "Confirmed", "Nut allergy"],
  [0, "D5", "19:30", 4, "Ines Moreau", "Confirmed"],
  [0, "B2", "20:00", 2, "Jonas Weber", "Confirmed"],
  [0, "T1", "20:00", 2, "Leila Haddad", "Confirmed"],
  [1, "D4", "19:00", 8, "Bikram Thapa", "Confirmed", "Work dinner, one bill"],
  [1, "T3", "19:30", 3, "Clara Jensen", "Confirmed"],
  [1, "T5", "18:00", 4, "Noah Fields", "Confirmed"],
  [2, "T1", "19:00", 2, "Mina Park", "Confirmed", "Anniversary"],
  [2, "D6", "20:30", 4, "Pedro Alves", "Confirmed"],
  [3, "T6", "13:00", 5, "Greta Olsen", "Confirmed"],
];

/** Dated around today, on days the restaurant is open, so the floor is never empty. */
function buildReservations(): Reservation[] {
  const today = isoDate(new Date());
  const openDay = (offset: number) => {
    let date = today;
    while (!isOpenOn(date)) date = addDays(date, 1);
    for (let left = Math.abs(offset); left > 0; ) {
      date = addDays(date, Math.sign(offset));
      if (isOpenOn(date)) left--;
    }
    return date;
  };
  return book.map(([day, tableId, time, guests, name, status, notes = ""], i) => ({
    id: `DEMO${String(i + 1).padStart(2, "0")}`,
    tableId,
    date: openDay(day),
    time,
    guests,
    name,
    email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`,
    phone: "+1 555 0100",
    notes,
    status,
    createdAt: new Date(Date.now() - (i + 1) * 5400000).toISOString(),
  }));
}

export const seedReservations = buildReservations();
