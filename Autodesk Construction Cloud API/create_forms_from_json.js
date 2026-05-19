const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const PROJECT_ID = "4c800f1f-6c6a-48c0-92dc-ec9e93c23b79";

const FORMS_FOLDER =
  "C:\\Users\\FlorianDemir\\Desktop\\2026_Desktop_February\\ACC admin\\Autodesk Construction Cloud API\\JSON_output_quality_forms_acc\\CSA_Forms";

(async () => {
  const browser = await chromium.launch({
    headless: false,
    slowMo: 300,
  });

  const page = await browser.newPage();

  console.log("Opening ACC...");
  await page.goto("https://acc.autodesk.com");

  console.log("Login yap, sonra ENTER bas.");
  await new Promise(resolve => process.stdin.once("data", resolve));

  console.log("Opening Forms page...");

  await page.goto(
    `https://acc.autodesk.com/build/forms/projects/${PROJECT_ID}/field-reports/all`
  );

  await page.waitForTimeout(6000);

  // 📁 Template folder aç
  await page.click("text=Template Folders");
  await page.waitForTimeout(2000);

  await page.click("text=CTS Inspection Check List");
  await page.waitForTimeout(3000);

  const files = fs
    .readdirSync(FORMS_FOLDER)
    .filter(f => f.endsWith(".json"));

  console.log(`Found ${files.length} JSON files`);

  for (const file of files) {
    const formName = path.basename(file, ".json");

    console.log("Creating:", formName);

    // ➜ Create form
    await page.click("button:has-text('Create form')");
    await page.waitForTimeout(2000);

    // ➜ Template arama kutusu
    await page.fill(
      "input[placeholder='Search by name']",
      "Attenuation"
    );

    await page.waitForTimeout(2000);

    // ➜ Template seç
    await page.click("text=Attenuation Tank Installation");

    await page.waitForTimeout(2000);

    // ➜ Form adı gir
    const nameInput = page.locator("input[type='text']").first();

    await nameInput.fill("");
    await nameInput.type(formName);

    await page.waitForTimeout(1000);

    // ➜ Create butonu
    await page.click("button:has-text('Create')");

    await page.waitForTimeout(5000);
  }

  console.log("🎉 ALL FORMS CREATED!");
})();
