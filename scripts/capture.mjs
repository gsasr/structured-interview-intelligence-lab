import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, devices } from 'playwright';

const directory = await mkdtemp(join(tmpdir(), 'interview-lab-'));
const output = new URL('../evidence/', import.meta.url);
await mkdir(output, { recursive: true });
const browser = await chromium.launch(process.env.LAB_CHROME ? { executablePath: process.env.LAB_CHROME } : {});
const url = process.env.LAB_PUBLIC_URL || 'http://127.0.0.1:4173/';
try {
  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1,
    recordVideo: { dir: directory, size: { width: 1152, height: 760 } }
  });
  const page = await desktop.newPage();
  const video = page.video();
  await page.goto(url);
  await page.getByRole('table').waitFor();
  await page.screenshot({ path: fileURLToPath(new URL('desktop.png', output)) });
  await page.waitForTimeout(1500);
  await page.getByLabel('Cenário sintético').selectOption('S05');
  for (const name of ['Preparação', 'Entrevista assistida', 'Registro de evidências']) {
    await page.getByRole('navigation').getByRole('button', { name, exact: true }).click();
    if (name === 'Registro de evidências') await page.getByRole('heading', { name: 'Contradições textuais' }).scrollIntoViewIfNeeded();
    await page.waitForTimeout(2200);
  }
  await page.getByRole('link', { name: 'Ver trecho R2.1' }).click();
  await page.waitForTimeout(1700);
  await page.getByRole('navigation').getByRole('button', { name: 'Auditoria do processo', exact: true }).click();
  await page.waitForTimeout(2100);
  await page.getByRole('button', { name: 'Baixar relatório JSON' }).scrollIntoViewIfNeeded();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Baixar relatório JSON' }).click();
  await pending;
  await page.waitForTimeout(1350);
  await desktop.close();
  await video.saveAs(fileURLToPath(new URL('demonstracao.webm', output)));

  const mobile = await browser.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
  const phone = await mobile.newPage();
  await phone.goto(url);
  await phone.getByLabel('Cenário sintético').selectOption('S02');
  await phone.getByRole('navigation').getByRole('button', { name: 'Registro de evidências', exact: true }).click();
  await phone.evaluate(() => window.scrollTo(0, 0));
  await phone.screenshot({ path: fileURLToPath(new URL('mobile.png', output)), fullPage: true });
  await mobile.close();
} finally {
  await browser.close();
  await rm(directory, { recursive: true, force: true });
}
