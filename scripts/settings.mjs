export const MODULE_ID = "vvulfmanns-encounter-calculator";

/** Remembered answers, kept per browser and not shown in the settings menu. */
export function registerSettings() {
  for (const [key, type, initial] of [
    ["partySize", Number, 4],
    ["partyLevel", Number, 1],
    ["includeAllies", Boolean, false]
  ]) {
    game.settings.register(MODULE_ID, key, { scope: "client", config: false, type, default: initial });
  }
}
