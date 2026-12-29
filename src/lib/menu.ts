import { money } from "./utils";

export const price = (cents: number) => money(cents / 100, "USD", cents % 100 ? 2 : 0);
