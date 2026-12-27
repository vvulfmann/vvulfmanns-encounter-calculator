// The 2024 XP budget math. Plain data in, plain data out, so it can be tested without Foundry.

export const TIERS = ["low", "moderate", "high"];

/** Token dispositions (CONST.TOKEN_DISPOSITIONS). */
const FRIENDLY = 1;
const HOSTILE = -1;

/**
 * Sort selected tokens into monsters, party characters, allies and names that are not counted.
 * Friendly NPCs are allies; every other NPC (hostile, neutral or secret) is a monster. Characters are
 * the party unless their token is hostile. Vehicles, groups and the like are not counted.
 */
export function sortTokens(tokens) {
  const result = { monsters: [], party: [], allies: [], skipped: [] };
  for (const token of tokens) {
    const actor = token.actor;
    const name = token.name ?? actor?.name;
    const disposition = token.document?.disposition ?? token.disposition;
    if (actor?.type === "character" && disposition !== HOSTILE) {
      // A character with no class yet has level 0; budgets start at level 1.
      result.party.push({ name, level: clampLevel(actor.system.details.level) });
    } else if (actor?.type === "npc") {
      const creature = { name, cr: actor.system.details.cr, xp: actor.system.details.xp?.value ?? 0 };
      result[disposition === FRIENDLY ? "allies" : "monsters"].push(creature);
    } else {
      result.skipped.push(name);
    }
  }
  return result;
}

/** A party of `size` characters who are all `level`. */
export function uniformParty(size, level) {
  return Array.from({ length: size }, () => ({ level }));
}

const clampLevel = level => Math.min(20, Math.max(1, Math.trunc(level) || 1));
const sum = (list, key) => list.reduce((total, entry) => total + (entry[key] ?? 0), 0);

/**
 * @param {object} data
 * @param {object[]} data.monsters      {name, cr, xp}
 * @param {object[]} data.party         {level}, one per character
 * @param {object[]} [data.allies]      {name, cr, xp}
 * @param {boolean} [data.includeAllies]  Add the allies' XP to every budget.
 * @param {number[][]} data.table       [low, moderate, high] per character, indexed by level.
 */
export function calculate({ monsters, party, allies = [], includeAllies = false, table }) {
  const levels = party.map(p => clampLevel(p.level));
  const allyXP = includeAllies ? sum(allies, "xp") : 0;
  const totalXP = sum(monsters, "xp");

  const budgets = {};
  TIERS.forEach((tier, i) => {
    budgets[tier] = levels.reduce((total, level) => total + table[level][i], 0) + allyXP;
  });

  // A budget is something you may spend in full, so landing exactly on it stays in that tier.
  const rating = TIERS.find(tier => totalXP <= budgets[tier]) ?? "beyond";

  const warnings = [];
  // Without a CR the system gives no XP, so the total is lower than the fight really is.
  if (monsters.some(m => m.cr === null || m.cr === undefined)) warnings.push("noCR");
  if (monsters.length > 2 * levels.length) warnings.push("manyCreatures");
  const partyLevel = Math.round(levels.reduce((a, b) => a + b, 0) / levels.length);
  if (monsters.some(m => m.cr > partyLevel)) warnings.push("highCR");
  if (monsters.filter(m => m.cr === 0).length > 2) warnings.push("manyCRZero");

  return { totalXP, allyXP, budgets, rating, warnings, partyLevel };
}
