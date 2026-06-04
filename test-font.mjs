const { chromium } = require("playwright-core");

(async () => {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
    args: ["--no-sandbox"]
  });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });

  // Login first
  await page.goto("http://localhost:3000/login");
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "test-login.png" });
  
  // Try to login
  try {
    await page.fill('input[type="text"], input[name="email"]', "teste@margem.app");
    await page.fill('input[type="password"]', "123456");
    await page.click('button[type="submit"]');
    await page.waitForTimeout(1500);
  } catch(e) {
    // try clicking any button
    const btns = await page.$$("button");
    if (btns.length > 0) await btns[btns.length - 1].click();
    await page.waitForTimeout(1000);
  }
  
  await page.screenshot({ path: "test-dashboard.png" });
  
  // Find and click the Aa font button
  const fontBtn = await page.$('button[aria-label="Tipografia"]');
  if (fontBtn) {
    await fontBtn.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: "test-font-picker-open.png" });
    
    // Click "Jakarta" option
    const buttons = await page.$$eval("button", btns => btns.map(b => b.textContent?.trim()).filter(Boolean));
    console.log("Buttons found:", JSON.stringify(buttons));
    
    // Find button with Jakarta text
    const jakartaBtn = await page.locator('button', { hasText: 'Jakarta' }).first();
    await jakartaBtn.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: "test-font-jakarta.png" });
    
    // Open again and pick Syne
    if (fontBtn) {
      await fontBtn.click();
      await page.waitForTimeout(300);
      const syneBtn = await page.locator('button', { hasText: 'Syne' }).first();
      await syneBtn.click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: "test-font-syne.png" });
    }
  } else {
    console.log("Font button NOT found");
    const allBtns = await page.$$eval("button", btns => btns.map(b => ({ label: b.getAttribute("aria-label"), text: b.textContent?.trim() })));
    console.log("All buttons:", JSON.stringify(allBtns.slice(0, 20)));
  }

  await browser.close();
  console.log("DONE");
})().catch(console.error);
