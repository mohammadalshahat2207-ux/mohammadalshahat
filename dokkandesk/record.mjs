import { chromium, expect } from "@playwright/test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
const server = createServer(async (req, res) => {
  try {
    const path = resolve(
      "out",
      "." +
        (req.url.split("?")[0] === "/" ? "/index.html" : req.url.split("?")[0]),
    );
    if (!path.startsWith(resolve("out") + sep)) throw Error();
    const data = await readFile(path);
    res.setHeader(
      "Content-Type",
      {
        ".js": "text/javascript",
        ".css": "text/css",
        ".html": "text/html",
        ".woff2": "font/woff2",
      }[extname(path)] || "application/octet-stream",
    );
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const quick = process.argv.includes("--test"),
  vertical = process.argv.includes("--vertical");
const browser = await chromium.launch({
  channel: process.env.CHANNEL || undefined,
});
try {
  const size = vertical
    ? { width: 1080, height: 1920 }
    : { width: 1920, height: 1080 };
  const context = await browser.newContext({
    viewport: size,
    ...(quick ? {} : { recordVideo: { dir: "demo", size } }),
  });
  const p = await context.newPage();
  p.setDefaultTimeout(8000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const click = (s) => p.getByText(s, { exact: true }).first().click(),
    wait = (ms) => p.waitForTimeout(quick ? 80 : ms);
  await p.goto("http://127.0.0.1:" + server.address().port + "/?desk");
  await p.waitForSelector("h1");
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  if (quick) await p.screenshot({ path: "../screen.png" });
  await wait(2000);
  await click("New order");
  const form = p.getByRole("dialog");
  for (const [key, v] of Object.entries({
    "Customer name": "Dina Ali",
    Phone: "01000000099",
    Governorate: "Cairo",
    City: "Maadi",
    Address: "15 Road 9",
  })) {
    await form
      .getByLabel(key, { exact: true })
      .pressSequentially(v, { delay: quick ? 0 : 78 });
  }
  await form.getByLabel("Status").selectOption("1");
  await wait(1800);
  await click("Save changes");
  await p.getByText("DD-1036").first().waitFor();
  await wait(1400);
  await click("Inventory");
  await expect(p.locator("tbody tr").first().locator("td").nth(3)).toHaveText(
    "17",
  );
  await wait(4200);
  await click("Orders");
  const row = p.locator("tbody tr").first();
  await row.getByTitle("Print").click();
  await p.locator("article img").waitFor();
  await wait(5000);
  await click("×");
  await row.getByTitle("WhatsApp").click();
  await wait(1800);
  await context.route("https://wa.me/**", (r) => r.abort());
  const link = p.getByText("Confirm order", { exact: false });
  expect(await link.getAttribute("href")).toContain(
    "https://wa.me/201000000099",
  );
  const popup = context.waitForEvent("page");
  await link.click();
  await (await popup).close();
  await wait(1700);
  await click("×");
  await click("Overview");
  await wait(4400);
  await click("Courier COD");
  await wait(4600);
  if (quick) {
    p.once("dialog", (d) => d.accept("TEST-1"));
    await click("Mark settled");
    await p.getByText("✓ TEST-1").waitFor();
    await click("Orders");
    await row.locator("select").selectOption("5");
    await expect(row.locator("select")).toHaveValue("5");
    await click("Inventory");
    await expect(p.locator("tbody tr").first().locator("td").nth(3)).toHaveText(
      "18",
    );
    await context.setOffline(true);
    await p.reload();
    await p.getByText("DD-1036").first().waitFor();
    await click("العربية");
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(600);
    await p.screenshot({ path: "../phone.png" });
    expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
      390,
    );
    expect(errors).toEqual([]);
  }
  await context.close();
  if (!quick) console.log(await p.video().path());
  console.log("PASS");
} finally {
  server.close();
  await browser.close();
}
