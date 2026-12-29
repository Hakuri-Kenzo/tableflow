export const SECTIONS = ["Small plates", "Pasta", "From the grill", "Dessert", "Drinks"] as const;
export type Section = (typeof SECTIONS)[number];

export const TAGS = ["Vegetarian", "Vegan", "Gluten free", "Contains nuts"] as const;
export type Tag = (typeof TAGS)[number];

export interface MenuItem {
  id: string;
  name: string;
  section: Section;
  /** US cents. */
  price: number;
  description: string;
  image: string | null;
  tags: Tag[];
  available: boolean;
  position: number;
}

export const STATUSES = ["Confirmed", "Seated", "Finished", "Cancelled", "No-show"] as const;
export type Status = (typeof STATUSES)[number];

export interface Reservation {
  /** The code guests use to find their booking. */
  id: string;
  tableId: string;
  /** yyyy-mm-dd, in the restaurant's own time. */
  date: string;
  /** hh:mm, 24-hour. */
  time: string;
  guests: number;
  name: string;
  email: string;
  phone: string;
  notes: string;
  status: Status;
  createdAt: string;
}

export type Zone = "Terrace" | "Dining room" | "Bar";

export interface Table {
  id: string;
  zone: Zone;
  seats: number;
  /** Position on the floor plan, in percent of its width and height. */
  x: number;
  y: number;
  w: number;
  h: number;
  round?: boolean;
  about: string;
}
