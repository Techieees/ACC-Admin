const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const PROJECT_URL =
  "https://acc.autodesk.com/build/home/projects/4c800f1f-6c6a-48c0-92dc-ec9e93c23b79";

const JSON_FOLDER =
  "C:\\Users\\FlorianDemir\\Desktop\\2026_Desktop_February\\ACC admin\\Autodesk Construction Cloud API\\JSON_output_quality_forms_acc\\CSA_Forms";

const FOLDER_UID = "db734415-c42b-46fd-aff6-47ca7b41a9c5";

(async () => {
  const browser = await chromium.launch({
    headless: false,
    slowMo: 300,
  });

  const page = await browser.newPage();

  console.log("Opening ACC...");
  await page.goto(PROJECT_URL);

  console.log("Press ENTER when the login is complete.");
  await new Promise((r) => process.stdin.once("data", r));

  // FORMS
  console.log("Opening Forms...");
  await page.getByRole("link", { name: "Forms", exact: true }).click();

  // TEMPLATES
  console.log("Opening Templates...");
  await page.getByRole("link", { name: "Templates", exact: true }).click();

  // TARGET FOLDER
  console.log("Opening CTS Inspection Check List...");
  await page.getByTestId(`FolderPickerRow.${FOLDER_UID}`).click();

  const files = fs
    .readdirSync(JSON_FOLDER)
    .filter((f) => f.endsWith(".json"));

  console.log(`Found ${files.length} JSON files`);

  for (const file of files) {
    const fullPath = path.join(JSON_FOLDER, file);

    console.log("Creating template:", file);

    // 🔥 1. CREATE DROPDOWN
    await page.getByRole("button", { name: "Create" }).click();

    // 🔥 2. WAIT MENU
    await page.waitForTimeout(1000);

    // 🔥 3. CLICK "Create template" (FORCE)
    await page
      .getByRole("menuitem", { name: "Create template" })
      .click({ force: true });

    // IMPORT
    await page.waitForTimeout(1500);
    await page.getByText("Import").click();

    // FILE UPLOAD
    const [chooser] = await Promise.all([
      page.waitForEvent("filechooser"),
      page.getByText("Upload").click(),
    ]);

    await chooser.setFiles(fullPath);

    // WAIT IMPORT
    await page.waitForTimeout(3000);

    // SAVE
    await page.getByRole("button", { name: "Save" }).click();

    await page.waitForTimeout(2000);
  }

  console.log("🎉 ALL TEMPLATES CREATED");
})();
