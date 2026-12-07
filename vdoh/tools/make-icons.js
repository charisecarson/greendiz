const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const ROOT = path.resolve(__dirname, '..');
const svg = fs.readFileSync(path.join(__dirname, 'design/app-icon.svg'), 'utf8');
const OUT = { 'icon-512.png': 512, 'icon-192.png': 192, 'apple-touch-icon.png': 180 };
(async () => {
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  for (const [name, size] of Object.entries(OUT)) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<body style="margin:0">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body>`);
    await page.screenshot({ path: path.join(ROOT, 'site', name), omitBackground: false });
    await page.close();
  }
  await browser.close();
})();
