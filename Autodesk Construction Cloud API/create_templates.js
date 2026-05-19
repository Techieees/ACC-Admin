const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const JSON_FOLDER =
  "C:\\Users\\FlorianDemir\\Desktop\\2026_Desktop_February\\ACC admin\\Autodesk Construction Cloud API\\JSON_output_quality_forms_acc\\CSA_Forms";

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  console.log("Opening ACC login page...");

  // 🔐 Login sayfasını aç
  await page.goto("https://acc.autodesk.com");

  console.log("👉 Please access Manually");
  console.log("👉 Press ENTER when the login is complete.");

  // ⏳ Terminalden ENTER bekle
  await new Promise((resolve) => {
    process.stdin.once("data", () => resolve());
  });

  console.log("Login confirmed. Opening templates page...");

  // 📂 Templates sayfası
  await page.goto(
    "https://acc.autodesk.com/build/quality/projects/4c800f1f-6c6a-48c0-92dc-ec9e93c23b79/field-reports/all?folder_uid=db734415-c42b-46fd-aff6-47ca7b41a9c5"
  );

  await page.waitForLoadState("networkidle");

  const files = fs
    .readdirSync(JSON_FOLDER)
    .filter((f) => f.endsWith(".json"));

  console.log(`Found ${files.length} JSON files`);

  for (const file of files) {
    console.log("Creating template:", file);

    const filePath = path.join(JSON_FOLDER, file);
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));

    await page.click("text=Create template");

    await page.waitForSelector('input[placeholder="Template name"]');

    await page.fill(
      'input[placeholder="Template name"]',
      data.template_name || file
    );

    for (const item of data.items) {
      await page.click("text=Add item");

      await page.fill(
        'textarea[placeholder="Question"]',
        item.question
      );

      await page.click("text=Multiple choice");

      const choices = item.response_fields[0].choices;

      await page.fill('input[placeholder="Option 1"]', choices[0] || "Yes");
      await page.fill('input[placeholder="Option 2"]', choices[1] || "No");
      await page.fill('input[placeholder="Option 3"]', choices[2] || "N/A");
    }

    await page.click("text=Save");

    await page.waitForTimeout(3000);
  }

  console.log("ALL TEMPLATES CREATED ✅");
})();
