import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import {
  applySettingsPatch,
  createDefaultStore,
  ensureStore,
  sanitizeProductInput,
  saveStore,
  toAdminStore,
  toPublicStore
} from '../src/store.js';

describe('Luzzy Store data layer', () => {
  let tmpDir;

  before(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'luzzy-store-unit-'));
    process.env.LUZZY_DATA_DIR = tmpDir;
  });

  after(async () => {
    delete process.env.LUZZY_DATA_DIR;
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it('seeds Luzzy Store with owner 085778605532, WA group link, and all 33 premium app products', () => {
    const seed = createDefaultStore();
    assert.equal(seed.settings.storeName, 'Luzzy Store');
    assert.equal(seed.settings.ownerPhone, '085778605532');
    assert.equal(seed.settings.whatsappNumber, '6285778605532');
    assert.equal(
      seed.settings.waGroupUrl,
      'https://chat.whatsapp.com/EzkrWpC4fap1KgFkUoERKC?s=cl&p=a&iam=2'
    );
    assert.equal(seed.products.length, 33);
    assert.equal(seed.products[0].name, 'Netflix 1P 1U');
    assert.equal(seed.products[0].priceText, 'Rp 34.000');
  });

  it('persists store on disk and strips auth secrets in public & admin projections', async () => {
    const store = await ensureStore();
    assert.ok(store.auth.passwordHash.includes(':'));

    store.products[0].available = false;
    await saveStore(store);

    const reloaded = await ensureStore();
    const pub = toPublicStore(reloaded);
    const adm = toAdminStore(reloaded);

    assert.equal(pub.auth, undefined);
    assert.equal(adm.auth, undefined);
    assert.equal(pub.products.length, 32);
    assert.equal(adm.products.length, 33);
  });

  it('sanitizes settings and product inputs safely', () => {
    const seed = createDefaultStore();
    const updatedSettings = applySettingsPatch(seed.settings, {
      storeName: '  Luzzy Summer  ',
      whatsappNumber: '62 857-7860-5532',
      operationalStatus: 'invalid_status'
    });
    assert.equal(updatedSettings.storeName, 'Luzzy Summer');
    assert.equal(updatedSettings.whatsappNumber, '6285778605532');
    assert.equal(updatedSettings.operationalStatus, 'open');

    const badProd = sanitizeProductInput({
      name: 'Netflix Baru',
      category: 'streaming',
      logoImage: 'javascript:alert(1)'
    });
    assert.equal(badProd.logoImage, '');
  });
});
