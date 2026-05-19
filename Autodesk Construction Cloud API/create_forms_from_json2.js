const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const JSON_FOLDER =
  "C:\\Users\\FlorianDemir\\Desktop\\2026_Desktop_February\\ACC admin\\Autodesk Construction Cloud API\\JSON_output_quality_forms_acc\\CSA_Forms";

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  console.log("Opening ACC...");
  await page.goto("https://acc.autodesk.com");
  console.log("Press ENTER when the login is complete.");
  await new Promise(resolve => process.stdin.once("data", resolve));

  // PROJECT BUILD HOME
  await page.goto("https://acc.autodesk.com/build/home/projects/4c800f1f-6c6a-48c0-92dc-ec9e93c23b79");

  console.log("Opening Forms...");
  await page.getByText("Forms").click();

  console.log("Opening Templates...");
  await page.getByText("Templates").click();

  console.log("Opening folder...");
  await page.getByText("CTS Inspection Check List").click();

  const files = fs.readdirSync(JSON_FOLDER).filter(f => f.endsWith(".json"));
  console.log(`Found ${files.length} JSON files`);

  for (const file of files) {

    const filePath = path.join(JSON_FOLDER, file);
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));

    const templateName = path.basename(file, ".json");

    console.log(`Creating template: ${templateName}`);

    await page.getByText("Create template").click();

    // TEMPLATE NAME
    await page.getByPlaceholder("Template name").fill(templateName);

    // ADD QUESTIONS
    if (data.questions) {
      for (const q of data.questions) {

        await page.getByText("Add question").click();

        await page.getByPlaceholder("Question").fill(q.text);

        if (q.type === "checkbox") {
          await page.getByText("Checkbox").click();
        } else {
          await page.getByText("Text").click();
        }
      }
    }

    if (data.templateName) {
        for (const q of data.templateName) {
            await page.getByText("Create template").click();

            await page.getByPlaceholder("Templates").fill(q.text)

            if (q.type === "Template Folders") {
                await page.getByText("Template Folders"). click();
            } else {
                await page. getByText("Text").click();
            }
        }
    }


    if (data.CreateFolder) {
        for (const q of data.CreateFolder) {
            await page.getByText("Create Folder").click();

            await page.getByPlaceholder("Templates").fill(q.text)

            if (q.type === "Create Folders") {
                await page.getByText("Create Folders"). click();

            } else { 
                await page. getByText("Text"). click();
            }
        }
    }



    // SAVE
    await page.getByText("Save").click();

    console.log(`✔ Template created: ${templateName}`);

    await page.waitForTimeout(2000);
  }

  console.log("ALL TEMPLATES CREATED 🚀");
})();
