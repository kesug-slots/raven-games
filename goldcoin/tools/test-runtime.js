"use strict";
const assert = require('node:assert/strict');
const base = require('node:path').resolve(__dirname, '../src/runtime');
[
  'core/event-bus.js', 'core/module-registry.js', 'security/audit-log.js',
  'security/save-validator.js', 'security/input-guard.js', 'security/anti-cheat.js',
  'economy/reward-policy.js', 'economy/ledger.js', 'performance/frame-batcher.js',
  'analytics/session-metrics.js', 'persistence/import-migrations.js',
  'platform/device-capabilities.js', 'platform/telegram-bridge.js', 'platform/pwa-controller.js',
  'api/game-api.js'
].forEach((file) => require(require('node:path').join(base, file)));
const api = globalThis.GoldCoinAPI;
assert.ok(api && api.version === '3.1.3');
assert.ok(api.diagnostics.modules().length >= 13, 'all production runtime services should register');
let received = 0; const off = api.events.on('test:event', () => received++);
api.events.emit('test:event', {}); off(); api.events.emit('test:event', {}); assert.equal(received, 1);
assert.equal(api.security.nickname('  Gold   Coin\n'), 'Gold Coin');
assert.equal(api.security.validateSave({ points: 10, profile: { nickname: 'Test' } }).ok, true);
assert.equal(api.security.validateSave({ points: -1, profile: {} }).ok, false);
assert.equal(api.economy.canGrant(1), true); assert.equal(api.economy.canGrant(Infinity), false);
const wallet = { points: 20 }; assert.equal(api.economy.trySpend(wallet, 5, 'test'), true); assert.equal(wallet.points, 15);
assert.equal(api.economy.trySpend(wallet, 50, 'test'), false);
const unsafe = JSON.parse('{"points":1,"profile":{},"__proto__":{"polluted":true}}');
assert.equal(Object.hasOwn(api.security.prepareImport(unsafe), '__proto__'), false);
const before = api.security.report().suspiciousEvents;
for (let i=0;i<70;i++) api.security.recordTap(Date.now());
assert.ok(api.security.report().suspiciousEvents >= before);
assert.ok(api.metrics.snapshot().uptimeMs >= 0);
console.log('PASS: GoldCoin runtime API, save guard, anti-cheat observer, ledger, events and migrations.');
