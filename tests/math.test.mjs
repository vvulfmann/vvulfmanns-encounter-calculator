import test from "node:test";
import assert from "node:assert/strict";
import { calculate, sortTokens, uniformParty } from "../scripts/math.mjs";

// The rows these tests need from the 2024 table (at runtime it comes from the dnd5e system).
const table = [];
table[1] = [50, 75, 100];
table[5] = [500, 750, 1100];
table[8] = [1000, 1700, 2100];
table[20] = [6400, 13200, 22000];

const monsters = (...xp) => xp.map(value => ({ name: "m", cr: 1, xp: value }));
const rate = (xp, extra = {}) => calculate({ monsters: monsters(xp), party: uniformParty(4, 5), table, ...extra }).rating;

test("budgets multiply by party size", () => {
  const { budgets } = calculate({ monsters: [], party: uniformParty(6, 8), table });
  assert.deepEqual(budgets, { low: 6000, moderate: 10200, high: 12600 });
});

test("landing on a budget stays in that tier", () => {
  assert.equal(rate(2000), "low");
  assert.equal(rate(2001), "moderate");
  assert.equal(rate(3000), "moderate");
  assert.equal(rate(4400), "high");
  assert.equal(rate(4401), "beyond");
});

test("mixed levels add each character's own budget", () => {
  const { budgets } = calculate({ monsters: [], party: [{ level: 1 }, { level: 5 }], table });
  assert.deepEqual(budgets, { low: 550, moderate: 825, high: 1200 });
});

test("levels outside the table are clamped", () => {
  const { budgets } = calculate({ monsters: [], party: [{ level: 0 }, { level: 25 }], table });
  assert.equal(budgets.low, 6450);
});

test("allies raise every budget only when included", () => {
  const allies = [{ name: "a", cr: 3, xp: 700 }];
  assert.equal(rate(2700, { allies }), "moderate");
  assert.equal(rate(2700, { allies, includeAllies: true }), "low");
  const result = calculate({ monsters: monsters(700), party: uniformParty(4, 5), allies, includeAllies: true, table });
  assert.deepEqual(result.budgets, { low: 2700, moderate: 3700, high: 5100 });
  assert.equal(result.allyXP, 700);
});

test("warnings appear only when they apply", () => {
  const party = uniformParty(1, 5);
  assert.deepEqual(calculate({ monsters: monsters(10, 10), party, table }).warnings, []);
  const many = [0, 0, 0].map(cr => ({ cr, xp: 10 }));
  assert.deepEqual(calculate({ monsters: many, party, table }).warnings, ["manyCreatures", "manyCRZero"]);
  assert.deepEqual(calculate({ monsters: [{ cr: 6, xp: 2300 }], party, table }).warnings, ["highCR"]);
});

test("tokens are sorted by type and disposition", () => {
  const token = (name, type, disposition, system) => ({ name, document: { disposition }, actor: { type, system } });
  const npc = { details: { cr: 1, xp: { value: 200 } } };
  const sorted = sortTokens([
    token("Wolf", "npc", -1, npc),
    token("Stranger", "npc", 0, npc),
    token("Secret", "npc", -2, npc),
    token("Ireena", "npc", 1, npc),
    token("Thorn", "character", 1, { details: { level: 8 } }),
    token("Cart", "vehicle", 0, {}),
    { name: "no actor" }
  ]);
  assert.deepEqual(sorted.monsters.map(m => m.name), ["Wolf", "Stranger", "Secret"]);
  assert.deepEqual(sorted.allies.map(m => m.name), ["Ireena"]);
  assert.deepEqual(sorted.party, [{ name: "Thorn", level: 8 }]);
  assert.deepEqual(sorted.skipped, ["Cart", "no actor"]);
});

test("hostile characters are not the party, and level 0 counts as 1", () => {
  const pc = (name, disposition, level) => ({ name, document: { disposition }, actor: { type: "character", system: { details: { level } } } });
  const sorted = sortTokens([pc("Double", -1, 9), pc("New", 1, 0), pc("Charmed", 0, 3)]);
  assert.deepEqual(sorted.party, [{ name: "New", level: 1 }, { name: "Charmed", level: 3 }]);
  assert.deepEqual(sorted.skipped, ["Double"]);
});

test("a monster with no CR is flagged", () => {
  const result = calculate({ monsters: [{ cr: null, xp: 0 }], party: uniformParty(4, 5), table });
  assert.deepEqual(result.warnings, ["noCR"]);
});

test("the high-CR warning compares against the unrounded average level", () => {
  const party = [{ level: 1 }, { level: 8 }];
  const result = calculate({ monsters: [{ cr: 5, xp: 1800 }], party, table });
  assert.equal(result.partyLevel, 4.5);
  assert.ok(result.warnings.includes("highCR"));
});
