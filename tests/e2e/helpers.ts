import { expect, type Page } from "@playwright/test";

/** Ingreso: el cliente solo escribe su email; el equipo de Tana además pone su contraseña. */
export async function login(page: Page, email: string) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.getByLabel("Tu email").fill(email);
  await page.getByRole("button", { name: "Entrar" }).click();
  const pw = page.getByLabel("Contraseña");
  const outcome = await Promise.race([
    pw.waitFor({ state: "visible", timeout: 30_000 }).then(() => "password" as const),
    page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30_000 }).then(() => "in" as const),
  ]);
  if (outcome === "password") {
    await pw.fill("tana1234");
    await page.getByRole("button", { name: "Entrar" }).click();
    await page.waitForURL((u) => !u.pathname.startsWith("/login"));
  }
}

export async function expectToast(page: Page, text: string | RegExp) {
  await expect(page.getByText(text).first()).toBeVisible();
}
