import { chromium, expect } from "@playwright/test";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
const password = randomUUID(),
  url = process.env.DEMO_URL || "http://localhost:3751/";
let server;
if (!process.env.DEMO_URL) {
  server = spawn(process.execPath, ["server.mjs"], {
    env: {
      ...process.env,
      OWNER_PASSWORD: password,
      DATA_DIR: mkdtempSync(join(tmpdir(), "dokkan-")),
      SAMPLE_CATALOG: "yes",
      PORT: "3751",
    },
    stdio: ["ignore", "pipe", "inherit"],
  });
  await once(server.stdout, "data");
}
const b = await chromium.launch({ channel: process.env.CHANNEL || undefined });
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }),
    errors = [];
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(url);
  await p.locator(".inspect").first().waitFor();
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  if (process.env.PREVIEW) await p.screenshot({ path: "../store.png" });
  await p.locator(".inspect").first().click();
  await p.locator("aside .buy").click();
  await p.getByText("Checkout", { exact: true }).click();
  for (const [name, value] of Object.entries({
    name: "Test User",
    phone: "01000000099",
    gov: "Cairo",
    city: "Maadi",
    address: "Example street 15",
  }))
    await p.locator("input[name=" + name + "]").fill(value);
  await p.locator("form .buy").click();
  await expect(p.locator("aside h1")).toHaveText(
    server ? "DD-1001" : "DD-1036",
  );
  await expect(p.locator("aside")).toContainText("815 EGP");
  if (server) {
    const catalog = await (await p.request.get(url + "api/catalog")).json();
    expect(catalog.products[0].stock).toBe(17);
    expect(catalog.products[0].cost).toBeUndefined();
    expect((await p.request.get(url + "api/desk")).status()).toBe(401);
    const owner = await b.newPage();
    await owner.goto(url + "?desk");
    await owner.locator("input[name=password]").fill(password);
    await owner.getByText("Sign in").click();
    await owner.getByText("DD-1001").first().waitFor();
    await owner.getByText("Inventory", { exact: true }).click();
    await expect(
      owner.locator("tbody tr").first().locator("td").nth(3),
    ).toHaveText("17");
    await owner.getByText("Orders", { exact: true }).click();
    await owner.locator("tbody select").first().selectOption("5");
    await expect(owner.locator("tbody select").first()).toHaveValue("5");
    expect(
      (await (await p.request.get(url + "api/catalog")).json()).products[0]
        .stock,
    ).toBe(18);
  } else {
    await p.getByText("See order in DokkanDesk").click();
    await p.getByText("DD-1036").first().waitFor();
  }
  expect(errors).toEqual([]);
  console.log("Store checkout passed", url);
} finally {
  await b.close();
  server?.kill();
}
