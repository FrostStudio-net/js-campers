// Self-contained contract tests for the pure Rekstra website adapter.
// Uses the project's existing TypeScript dev dependency; sends no network traffic.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const temp = await mkdtemp(join(tmpdir(), 'js-campers-rekstra-test-'));
try {
  for (const name of ['enquiry', 'rekstraPublic']) {
    const source = await readFile(resolve('src', 'data', `${name}.ts`), 'utf8');
    let javascript = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
    javascript = javascript.replaceAll("from './enquiry'", "from './enquiry.mjs'");
    await writeFile(join(temp, `${name}.mjs`), javascript);
  }
  const api = await import(pathToFileURL(join(temp, 'rekstraPublic.mjs')).href);
  const id = 'ac03b2d0-c984-4fe7-9454-d0b11e54920b';
  const category = 'bc03b2d0-c984-4fe7-9454-d0b11e54920b';
  const location = 'cc03b2d0-c984-4fe7-9454-d0b11e54920b';
  const quoteId = 'dc03b2d0-c984-4fe7-9454-d0b11e54920b';
  const requestId = 'ec03b2d0-c984-4fe7-9454-d0b11e54920b';
  const responseId = 'fc03b2d0-c984-4fe7-9454-d0b11e54920b';
  const settings = api.readPublicSettings({ VITE_REKSTRA_BOOKINGS_ENABLED: 'true',
    VITE_REKSTRA_PUBLIC_API_URL: 'http://127.0.0.1:54321/functions/v1/rental-public', VITE_REKSTRA_WEBSITE_ID: id });
  const trip = { pickup: '2032-06-10', return: '2032-06-17', pickupTime: '10:00', returnTime: '11:00',
    travellers: '2', transmission: 'manual', equipment: ['Child seat'] };
  const contact = { name: 'Test Guest', email: 'test@example.invalid', phone: '+354 5551234', country: 'Iceland', notes: 'Test only' };
  const quote = { quote_id: quoteId, expires_at: '2032-01-01T12:00:00Z', quote: { currency: 'ISK', total_isk: 135000, days: 7 } };
  const fakeResponse = (data, status = 200) => ({ ok: status >= 200 && status < 300, status, json: async () => data });

  test('off by default; explicit bad configuration fails closed', () => {
    assert.equal(api.readPublicSettings({}).mode, 'demo');
    assert.equal(settings.mode, 'live');
    assert.equal(api.readPublicSettings({ VITE_REKSTRA_BOOKINGS_ENABLED: 'true' }).mode, 'misconfigured');
    assert.equal(api.readPublicSettings({ VITE_REKSTRA_BOOKINGS_ENABLED: 'true',
      VITE_REKSTRA_PUBLIC_API_URL: 'http://example.com/functions/v1/rental-public', VITE_REKSTRA_WEBSITE_ID: id }).mode, 'misconfigured');
  });
  test('Iceland local 10:00 is UTC 10:00; invalid calendar dates rejected', () => {
    assert.equal(api.localIcelandToIso('2032-06-10', '10:00'), '2032-06-10T10:00:00Z');
    assert.throws(() => api.localIcelandToIso('2032-02-30', '10:00'));
  });
  test('catalog and quote use public endpoint without any secret or user token', async () => {
    const calls = [];
    const fetcher = async (url, options) => {
      calls.push({ url, options });
      const action = JSON.parse(options.body).action;
      return fakeResponse(action === 'catalog' ? {
        locations: [{ id: location, name: 'Reykjavik', time_zone: 'Atlantic/Reykjavik' }],
        categories: [{ id: category, name: 'Hilux Camper' }],
        season: { enabled: true, start_mmdd: '05-01', end_mmdd: '09-30' },
      } : quote);
    };
    const catalog = await api.getCatalog(settings, fetcher);
    assert.equal(catalog.categories[0].name, 'Hilux Camper');
    assert.equal(catalog.season.start_mmdd, '05-01');
    const received = await api.getQuote(settings, trip, category, location, fetcher);
    assert.equal(received.quote.total_isk, 135000);
    assert.equal(calls.length, 2);
    assert.equal(JSON.parse(calls[1].options.body).start, '2032-06-10T10:00:00Z');
    assert.equal(JSON.parse(calls[1].options.body).end, '2032-06-17T11:00:00Z');
    assert.equal(calls[0].options.credentials, 'omit');
    assert.deepEqual(Object.keys(calls[0].options.headers), ['Content-Type']);
    assert.equal(new URL(calls[0].url).searchParams.get('website'), id);
  });
  test('strict public seasons: annual, year-round, missing and invalid fail closed', async () => {
    assert.deepEqual(api.validatePublicSeason({ enabled: false, start_mmdd: '05-01', end_mmdd: '09-30' }),
      { enabled: false, start_mmdd: '05-01', end_mmdd: '09-30' });
    assert.deepEqual(api.validatePublicSeason({ enabled: true, start_mmdd: '05-01', end_mmdd: '09-30' }),
      { enabled: true, start_mmdd: '05-01', end_mmdd: '09-30' });
    for (const season of [undefined, null, { enabled: true, start_mmdd: '02-30', end_mmdd: '09-30' },
      { enabled: true, start_mmdd: '10-01', end_mmdd: '05-01' }]) {
      assert.throws(() => api.validatePublicSeason(season));
    }
    await assert.rejects(api.getCatalog(settings, async () => fakeResponse({
      locations: [{ id: location, name: 'Reykjavik', time_zone: 'Atlantic/Reykjavik' }],
      categories: [{ id: category, name: 'Hilux Camper' }],
    })));
  });
  test('request sends a server quote ID, stable request ID and preferences as notes', async () => {
    let body;
    const result = await api.submitRequest(settings, quote, contact, trip, requestId, async (_url, options) => {
      body = JSON.parse(options.body);
      return fakeResponse({ id: responseId, reference: 'FC03B2D0', status: 'pending' }, 201);
    });
    assert.equal(result.status, 'pending');
    assert.equal(body.quote_id, quoteId);
    assert.equal(body.request_id, requestId);
    assert.match(body.note, /Equipment requested \(not priced\): Child seat/);
    assert.ok(!('organization_id' in body));
    assert.ok(!('price' in body));
  });
  test('409 requires a new quote; 429 is rate limited', async () => {
    await assert.rejects(api.getQuote(settings, trip, category, location,
      async () => fakeResponse({ error: 'conflict' }, 409)), e => e.status === 409);
    await assert.rejects(api.getCatalog(settings,
      async () => fakeResponse({ error: 'limit' }, 429)), e => e.status === 429);
  });
  test('oversize customer note fails without contacting API', async () => {
    let called = false;
    await assert.rejects(api.submitRequest(settings, quote, { ...contact, notes: 'X'.repeat(550) }, trip, requestId,
      async () => { called = true; return fakeResponse({}); }));
    assert.equal(called, false);
  });
} finally {
  // Node's tests may still be running asynchronously; use a graceful close after they finish.
  process.once('beforeExit', () => { void rm(temp, { recursive: true, force: true }); });
}
