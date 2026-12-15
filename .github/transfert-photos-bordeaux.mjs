import { chromium } from 'playwright';

const output = `${process.env.RUNNER_TEMP}/bordeaux.patch.enc`;
const browser = await chromium.launch({ headless: true });

try {
  const page = await browser.newPage({ acceptDownloads: true });
  await page.goto(process.env.GOFILE_PAGE, { waitUntil: 'domcontentloaded' });
  const button = page.getByRole('button', { name: 'Download', exact: true });
  await button.waitFor({ state: 'visible', timeout: 90000 });
  const pendingDownload = page.waitForEvent('download', { timeout: 120000 });
  await button.click();
  const download = await pendingDownload;
  await download.saveAs(output);
  console.log('Correctif chiffré téléchargé.');
} finally {
  await browser.close();
}
