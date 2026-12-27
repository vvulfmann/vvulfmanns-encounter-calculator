import { sortTokens, uniformParty } from "./math.mjs";
import { MODULE_ID } from "./settings.mjs";
import { EncounterResults } from "./results.mjs";

/** What the macro runs: rate the encounter made up of the selected tokens. */
export async function calculateEncounter() {
  const { localize } = game.i18n;
  if (!game.user.isGM) return void ui.notifications.warn(localize("VVEC.Error.GMOnly"));

  const selection = sortTokens(canvas.tokens?.controlled ?? []);
  if (!selection.monsters.length) return void ui.notifications.error(localize("VVEC.Error.NoMonsters"));

  if (!selection.party.length) {
    const answer = await askParty();
    if (!answer) return;
    selection.party = uniformParty(answer.size, answer.level);
    selection.typedParty = answer;
  }

  await EncounterResults.show(selection);
}

/** Ask for party size and level when no character tokens are selected. Resolves null if closed. */
async function askParty() {
  const { localize } = game.i18n;
  const size = game.settings.get(MODULE_ID, "partySize");
  const level = game.settings.get(MODULE_ID, "partyLevel");
  const result = await foundry.applications.api.DialogV2.input({
    window: { title: "VVEC.Prompt.Title" },
    content: `
      <div class="form-group">
        <label for="vvec-size">${localize("VVEC.Prompt.Size")}</label>
        <input type="number" id="vvec-size" name="size" value="${size}" min="1" step="1" autofocus>
      </div>
      <div class="form-group">
        <label for="vvec-level">${localize("VVEC.Prompt.Level")}</label>
        <input type="number" id="vvec-level" name="level" value="${level}" min="1" max="20" step="1">
      </div>`,
    ok: { label: "VVEC.Prompt.Calculate", icon: "fa-solid fa-calculator" },
    rejectClose: false
  });
  if (!result || typeof result !== "object") return null;

  const answer = {
    size: Math.max(1, Math.trunc(result.size) || 1),
    level: Math.min(20, Math.max(1, Math.trunc(result.level) || 1))
  };
  await game.settings.set(MODULE_ID, "partySize", answer.size);
  await game.settings.set(MODULE_ID, "partyLevel", answer.level);
  return answer;
}
