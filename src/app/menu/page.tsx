import type { Metadata } from "next";
import { MenuPage } from "@/components/menu-page";

export const metadata: Metadata = { title: "Menu", description: "Small plates, pasta, the grill, dessert and drinks, with dietary filters." };

export default function Page() {
  return <MenuPage />;
}
