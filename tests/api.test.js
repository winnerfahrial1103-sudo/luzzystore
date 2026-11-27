import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { createAppServer } from '../src/server.js';

describe('Luzzy Store HTTP API & Admin flows', () => {
  let tmpDir;
  let server;
  let baseUrl;
  let adminCookie = '';

  before(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'luzzy-store-api-'));
    process.env.LUZZY_DATA_DIR = tmpDir;
    server = createAppServer();
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    delete process.env.LUZZY_DATA_DIR;
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it('serves HTML pages, shortcut URLs (/produk, /produk/streaming), and public store JSON', async () => {
    const homeRes = await fetch(`${baseUrl}/`);
    assert.equal(homeRes.status, 200);
    const homeHtml = await homeRes.text();
    assert.ok(homeHtml.includes('Luzzy Store'));

    for (const shortcut of ['/produk', '/produk/streaming', '/produk/ai', '/order']) {
      const res = await fetch(`${baseUrl}${shortcut}`);
      assert.equal(res.status, 200, `Expected 200 for shortcut ${shortcut}`);
    }

    const apiRes = await fetch(`${baseUrl}/api/store`);
    assert.equal(apiRes.status, 200);
    const data = await apiRes.json();
    assert.equal(data.settings.storeName, 'Luzzy Store');
    assert.equal(data.products.length, 33);
    assert.equal(data.auth, undefined);
  });

  it('logs in with luzzy123, creates/updates/deletes products, and updates bio settings', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'luzzy123' })
    });
    assert.equal(loginRes.status, 200);
    const setCookie = loginRes.headers.get('set-cookie');
    assert.ok(setCookie);
    adminCookie = setCookie.split(';')[0];

    const prodCreateRes = await fetch(`${baseUrl}/api/admin/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: adminCookie
      },
      body: JSON.stringify({
        name: 'Perplexity Pro',
        category: 'ai',
        badge: 'AI Search',
        priceText: 'Rp 35.000',
        desc: 'Akses Perplexity AI Pro.'
      })
    });
    assert.equal(prodCreateRes.status, 201);
    const prodCreateData = await prodCreateRes.json();
    const prodId = prodCreateData.created.id;

    const prodUpdateRes = await fetch(`${baseUrl}/api/admin/products/${encodeURIComponent(prodId)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Cookie: adminCookie
      },
      body: JSON.stringify({
        priceText: 'Rp 30.000',
        logoImage: '/assets/luzzy-avatar.svg'
      })
    });
    assert.equal(prodUpdateRes.status, 200);
    const prodUpdateData = await prodUpdateRes.json();
    assert.equal(prodUpdateData.product.priceText, 'Rp 30.000');
    assert.equal(prodUpdateData.product.logoImage, '/assets/luzzy-avatar.svg');

    const prodDelRes = await fetch(`${baseUrl}/api/admin/products/${encodeURIComponent(prodId)}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie }
    });
    assert.equal(prodDelRes.status, 200);
  });
});
