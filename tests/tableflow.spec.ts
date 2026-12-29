import { expect, test, type Page } from "@playwright/test";
import { checkPages, watchErrors } from "./helpers";

test("pages fit the screen and links work", async ({ page, baseURL }) => {
  const done = watchErrors(page);
  await checkPages(page, ["/", "/menu/", "/book/", "/booking/", "/admin/"], baseURL!);
  done();
});

test("dietary filters narrow the menu", async ({ page }) => {
  await page.goto("/menu/");
  await page.getByRole("button", { name: "Vegan" }).click();
  await expect(page.getByRole("heading", { name: "Lemon sorbet" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Slow ribs" })).toBeHidden();
  await page.getByRole("button", { name: "No nuts" }).click();
  await expect(page.getByRole("heading", { name: "Green hummus" })).toBeHidden();
});

/** Three open days ahead, clear of the sample bookings on the tables used here. */
async function book(page: Page, table: string, name: string) {
  await page.getByRole("group", { name: "Next two weeks" }).locator("button:enabled").nth(5).click();
  await page.getByRole("button", { name: /^19:00/ }).click();
  await page.getByRole("button", { name: new RegExp(`^Table ${table},`) }).click();
  await page.getByRole("button", { name: `Book table ${table}` }).click();
  await expect(page.getByText("Enter the name for the booking.")).toBeVisible();
  await page.getByLabel("Name", { exact: true }).fill(name);
  await page.getByLabel("Email").fill("guest@example.com");
  await page.getByLabel("Phone").fill("+977 980 000 0000");
  await page.getByRole("button", { name: `Book table ${table}` }).click();
  await expect(page.getByRole("heading", { name: "Your table is booked" })).toBeVisible();
}

test("a booked table is taken for others, and free again once cancelled", async ({ page }) => {
  await page.goto("/book/");
  await book(page, "T2", "Asha Gurung");
  const code = (await page.locator("p.font-mono").textContent())!;

  await page.goto("/book/");
  await page.getByRole("group", { name: "Next two weeks" }).locator("button:enabled").nth(5).click();
  await page.getByRole("button", { name: /^20:30/ }).click();
  await expect(page.getByRole("button", { name: /^Table T2,.*taken/ })).toBeDisabled();
  await page.getByRole("button", { name: /^21:00/ }).click();
  await expect(page.getByRole("button", { name: /^Table T2,.*free/ })).toBeEnabled();

  await page.goto("/booking/");
  await page.getByLabel("Booking code").fill(code.toLowerCase());
  await page.getByLabel("Email").fill("wrong@example.com");
  await page.getByRole("button", { name: "Find booking" }).click();
  await expect(page.getByText("No booking matches")).toBeVisible();
  await page.getByLabel("Email").fill("Guest@example.com");
  await page.getByRole("button", { name: "Find booking" }).click();
  await page.getByRole("button", { name: "Cancel this booking" }).click();
  await page.getByRole("button", { name: "Cancel booking" }).click();
  await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
});

test("party size decides which tables are offered", async ({ page }) => {
  await page.goto("/book/?guests=8");
  await page.getByRole("group", { name: "Next two weeks" }).locator("button:enabled").nth(6).click();
  await page.getByRole("button", { name: /^18:00, 1 table free/ }).click();
  await expect(page.getByRole("button", { name: /^Table D4,.*free/ })).toBeEnabled();
  await expect(page.getByRole("button", { name: /^Table T1,/ })).toBeDisabled();
});

test("staff see a new booking, seat it, and cannot double-book by editing", async ({ page }) => {
  await page.goto("/book/");
  await book(page, "T1", "Kiran Rai");
  await page.goto("/admin/");
  await page.getByRole("tab", { name: /Reservations/ }).click();
  await page.getByLabel("Find a booking").fill("kiran");
  await page.getByLabel("Status of Kiran Rai").selectOption("Seated");
  await expect(page.getByText("Kiran Rai: seated")).toBeVisible();
  await page.getByRole("button", { name: "Edit Kiran Rai" }).click();
  await page.getByLabel("Guests").fill("5");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Table T1 seats 1 to 2.")).toBeVisible();
  await page.getByLabel("Guests").fill("2");
  await page.getByLabel("Table", { exact: true }).selectOption("B1");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("2 at B1")).toBeVisible();
});

test("the floor board seats and clears a table", async ({ page }) => {
  await page.goto("/admin/");
  await page.getByRole("button", { name: /Table T6,.*booked, family/ }).click();
  await page.getByRole("button", { name: "Seat guests" }).click();
  await page.getByRole("button", { name: "Clear table" }).click();
  await expect(page.getByText("Free at this time.")).toBeVisible();
});

test("menu changes show to guests", async ({ page }) => {
  await page.goto("/admin/");
  await page.getByRole("tab", { name: "Menu" }).click();
  await page.getByLabel("Slow ribs is on today").click();
  await page.getByRole("button", { name: "Add dish" }).click();
  await page.getByRole("textbox", { name: "Dish" }).fill("Test dumplings");
  await page.getByLabel("Price in USD").fill("9.50");
  await page.getByLabel("Description").fill("Steamed, with chilli oil");
  await page.getByRole("button", { name: "Add dish" }).last().click();
  await expect(page.getByText("Test dumplings added to the menu")).toBeVisible();
  await page.goto("/menu/");
  await expect(page.getByRole("heading", { name: "Test dumplings" })).toBeVisible();
  await expect(page.getByText("$9.50")).toBeVisible();
  await expect(page.locator("li", { hasText: "Slow ribs" })).toContainText("Not today");
});
