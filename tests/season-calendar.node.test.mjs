import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { pathToFileURL } from 'node:url';
const tsSource = readFileSync('src/data/enquiry.ts', 'utf8');
const js = ts.transpileModule(tsSource, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } });
const api = await import('data:text/javascript;base64,' + Buffer.from(js.outputText).toString('base64'));
const today = '2026-12-10';
const season = { enabled: true, start_mmdd: '05-01', end_mmdd: '09-30' };
const allYear = { ...season, enabled: false };

test('one backend season is applied to all date status and range validators', () => {
  assert.equal(api.dateStatus('2027-06-15', today, season), 'open');
  assert.equal(api.dateStatus('2027-10-01', today, season), 'off-season');
  assert.equal(api.dateStatus('2027-12-15', today, season), 'off-season');
  assert.equal(api.validRange({ pickup: '2027-06-15', return: '2027-06-20' }, today, season), true);
  assert.equal(api.validRange({ pickup: '2027-09-30', return: '2027-10-01' }, today, season), false);
  assert.equal(api.validRange({ pickup: '2027-12-15', return: '2027-12-20' }, today, season), false);
});
test('year-round mode does not inherit JS Campers old April–October dates', () => {
  assert.equal(api.dateStatus('2027-12-15', today, allYear), 'open');
  assert.equal(api.validRange({ pickup: '2027-12-15', return: '2027-12-20' }, today, allYear), true);
  assert.equal(api.nextPickup(today, allYear), today);
});
test('URL dates survive parsing in live mode pending server catalog validation', () => {
  const params = new URLSearchParams('pickup=2027-12-15&return=2027-12-20');
  assert.equal(api.readTrip(params, true).pickup, '2027-12-15');
  assert.equal(api.readTrip(params).pickup, '');
});
test('invalid dates, reversed range and past dates are rejected', () => {
  assert.equal(api.validRange({ pickup: '2027-02-30', return: '2027-03-05' }, today, allYear), false);
  assert.equal(api.validRange({ pickup: '2027-06-20', return: '2027-06-15' }, today, season), false);
  assert.equal(api.validRange({ pickup: '2026-06-15', return: '2026-06-20' }, today, season), false);
});
test('homepage and booking form share live catalog season and disable while unavailable', () => {
  const source = name => readFileSync(name, 'utf8');
  assert.match(source('src/main.tsx'), /<AvailabilityProvider><App\/><\/AvailabilityProvider>/);
  assert.match(source('src/components/QuoteBar.tsx'), /useAvailability\(\)/);
  assert.match(source('src/pages/Book.tsx'), /useAvailability\(\)/);
  assert.match(source('src/components/TripControls.tsx'), /season=\{season\}/);
  assert.match(source('src/components/DateRangePicker.tsx'), /dateStatus\(date, today, season/);
  assert.match(source('src/data/availability.tsx'), /season: null, catalog: null, loading: true/);
  assert.match(source('src/data/rekstraPublic.ts'), /validatePublicSeason\(data.season\)/);
});
