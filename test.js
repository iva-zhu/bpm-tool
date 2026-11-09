// Проверка формул: node test.js
'use strict';
const assert = require('assert');
const L = require('./lib.js');

let ok = 0;
function eq(name, got, want, eps = 1e-9) {
  if (typeof want === 'number') {
    assert.ok(Math.abs(got - want) <= eps, `${name}: got ${got}, want ${want}`);
  } else {
    assert.strictEqual(got, want, `${name}: got ${got}, want ${want}`);
  }
  ok++;
}

// --- базовые длительности (120 BPM: 1 четверть = 500 ms) ---
eq('qMs 1/4 @120', L.qMs(1, 120), 500);
eq('qMs 1/8 @120', L.qMs(0.5, 120), 250);
eq('qMs 1/16 @120', L.qMs(0.25, 120), 125);
eq('qMs 1/1 @120', L.qMs(4, 120), 2000);
eq('qMs 1/128 @120', L.qMs(0.03125, 120), 15.625);
eq('qMs 1/4 @90', L.qMs(1, 90), 60000 / 90, 1e-9);

// --- пунктир / триоль ---
const dotted = L.MODS.find(m => m.key === 'dotted');
const triplet = L.MODS.find(m => m.key === 'triplet');
eq('пунктир 1/4 @120', L.qMs(1 * dotted.mul, 120), 750);
eq('пунктир 1/8 @120', L.qMs(0.5 * dotted.mul, 120), 375);
eq('триоль 1/4 @120', L.qMs(1 * triplet.mul, 120), 1000 / 3);
eq('триоль 1/8 @120', L.qMs(0.5 * triplet.mul, 120), 500 / 3);

// --- такт ---
eq('такт 4/4 @120', L.barMs(120, '4/4'), 2000);
eq('такт 3/4 @120', L.barMs(120, '3/4'), 1500);
eq('такт 4/4 @90', L.barMs(90, '4/4'), 8000 / 3, 1e-9);
eq('такт 6/8 @120 (3 четверти)', L.barMs(120, '6/8'), 1500);
eq('такт 7/8 @120 (3.5)', L.barMs(120, '7/8'), 1750);
eq('barQ 5/4', L.barQ('5/4'), 5);
eq('barQ число = четверти', L.barQ(4), 4);

// --- пресеты реверба (хвост в тактах) ---
eq('Tight ambience @120 4/4', L.barMs(120, '4/4') * 0.25, 500);
eq('Small room @120 4/4', L.barMs(120, '4/4') * 0.5, 1000);
eq('Large room @120 4/4', L.barMs(120, '4/4') * 1, 2000);
eq('Hall @120 4/4', L.barMs(120, '4/4') * 2, 4000);

// --- форматирование ---
eq('fmtMs 500', L.fmtMs(500), '500.00');
eq('fmtMs 1250', L.fmtMs(1250), '1250.0');
eq('fmtMs 62.5', L.fmtMs(62.5), '62.50');
eq('fmtS 2000', L.fmtS(2000), '2.000');
eq('fmtS 12000', L.fmtS(12000), '12.00');
eq('fmtHz 2', L.fmtHz(2), '2.000');
eq('fmtHz 16', L.fmtHz(16), '16.00');
eq('fmtHz 125', L.fmtHz(125), '125.0');

// --- справочники ---
eq('NOTES count', L.NOTES.length, 8);
eq('MODS count', L.MODS.length, 3);

console.log(`ok — ${ok} проверок`);

// --- модуль компрессора (compressor-lib.js) ---
const C = require('./compressor-lib.js');
const kick = C.buildPreset('kick', 'pop', 'track', 120);
eq('comp kick pop/track attack', kick.attack, 8);
eq('comp kick pop/track release ms', kick.releaseMs, 250);
eq('comp kick pop/track ratio', kick.ratio, 3.5);
const vocal = C.buildPreset('vocal', 'pop', 'track', 120);
eq('comp vocal attack', vocal.attack, 15);
eq('comp vocal releaseQ', vocal.releaseQ, 0.125);
const sc = C.buildSidechain('pop', 'track', 120);
eq('comp sidechain pre', sc.preMs, 15.625);
eq('comp sidechain hold', sc.holdMs, 125);
eq('comp sidechain release', sc.relMs, 250);
eq('comp barQ 6/8', C.barQ('6/8'), 3);
eq('comp groups', C.GROUPS.length, 10);
eq('comp genres', C.GENRES.length, 5);
console.log(`ok — ${ok} проверок (с компрессором)`);
