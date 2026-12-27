import { registerSettings } from "./settings.mjs";
import { calculateEncounter } from "./calculator.mjs";

const MODULE_ID = "vvulfmanns-encounter-calculator";

Hooks.once("init", () => {
  registerSettings();
  game.modules.get(MODULE_ID).api = { calculateEncounter };
});
