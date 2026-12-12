import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const stages = ['Preparação', 'Entrevista assistida', 'Registro de evidências', 'Auditoria do processo'];
const openStage = (page, title) => page.getByRole('navigation').getByRole('button', { name: title, exact: true }).click();

test('oito cenários, quatro etapas, sem erro de execução ou estouro horizontal', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./');
  await expect(page.getByRole('option')).toHaveCount(8);
  await expect(page.getByRole('table')).toBeVisible();
  for (let index = 1; index <= 8; index += 1) {
    await page.getByLabel('Cenário sintético').selectOption('S0' + index);
    for (const name of stages) {
      await openStage(page, name);
      await expect(page.getByRole('heading', { name, exact: true })).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
  expect(errors).toEqual([]);
});

test('navegação por teclado, revisão, fonte e relatório exportado', async ({ page }) => {
  await page.goto('./');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Pular para o laboratório' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  await page.getByLabel('Cenário sintético').selectOption('S02');
  await openStage(page, 'Entrevista assistida');
  await page.getByLabel('Nota de revisão R1').fill('Checar registro sintético da fila.');
  await page.getByRole('button', { name: 'Aplicar revisão' }).click();
  await expect(page.getByLabel('Nota de revisão R1')).toHaveValue('Checar registro sintético da fila.');
  await openStage(page, 'Registro de evidências');
  await page.getByRole('link', { name: 'Ver trecho R1.1' }).click();
  await expect(page.locator('[id="source-R1.1"]')).toBeFocused();
  await expect(page.locator('[id="source-R1.1"]')).toContainText('40 pedidos');
  await openStage(page, 'Auditoria do processo');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Baixar relatório JSON' }).click();
  const download = await pending;
  const output = JSON.parse(await readFile(await download.path(), 'utf8'));
  expect(output.scenario.id).toBe('S02');
  expect(output.audit.unsupported).toEqual(['A2']);
  expect(output.interviewer.notes.R1).toBe('Checar registro sintético da fila.');
  expect(output.sources[0].id).toBe('R1.1');
});

test('edição literal, sem interpretação HTML ou ligações a serviços', async ({ page }) => {
  const expectedOrigin = new URL(test.info().project.use.baseURL).origin;
  const external = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (['http:', 'https:'].includes(url.protocol) && url.origin !== expectedOrigin) external.push(request.url());
  });
  const response = await page.goto('./');
  const policy = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
  expect(policy).toContain("connect-src 'self'");
  expect(response.ok()).toBe(true);
  await page.getByText('Editar função e critérios', { exact: true }).click();
  await page.getByLabel('Função fictícia').fill('<b data-test="literal">Função fictícia</b>');
  await page.getByRole('button', { name: 'Atualizar roteiro' }).click();
  await expect(page.locator('#scenario-context')).toContainText('<b data-test="literal">Função fictícia</b>');
  await expect(page.locator('[data-test="literal"]')).toHaveCount(0);
  await page.getByLabel('Cenário sintético').selectOption('S07');
  await openStage(page, 'Auditoria do processo');
  await expect(page.getByRole('link', { name: 'Ver trecho R1.2' })).toBeVisible();
  expect(external).toEqual([]);
});

test('acessibilidade automatizada axe nos quatro estágios', async ({ page }) => {
  await page.goto('./');
  await page.getByLabel('Cenário sintético').selectOption('S05');
  for (const name of stages) {
    await openStage(page, name);
    const result = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    expect(result.violations.map(item => ({ id: item.id, nodes: item.nodes.map(node => node.target) }))).toEqual([]);
  }
});
