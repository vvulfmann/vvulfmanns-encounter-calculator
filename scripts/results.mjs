import { calculate, TIERS } from "./math.mjs";
import { MODULE_ID } from "./settings.mjs";
import { localize, format } from "./i18n.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const APP_ID = "vvec-results";

/** A snapshot of one run of the macro. Running it again refreshes the same window. */
export class EncounterResults extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: APP_ID,
    window: { title: "VVEC.Title", icon: "fa-solid fa-calculator", resizable: true },
    position: { width: 440, height: "auto" }
  };

  static PARTS = {
    body: { template: `modules/${MODULE_ID}/templates/results.hbs`, scrollable: [""] }
  };

  #selection;

  static async show(selection) {
    const app = foundry.applications.instances.get(APP_ID) ?? new EncounterResults();
    app.#selection = selection;
    return app.render({ force: true });
  }

  async _prepareContext() {
    const number = new Intl.NumberFormat(game.i18n.lang);
    const { monsters, party, allies, skipped, typedParty } = this.#selection;
    const includeAllies = game.settings.get(MODULE_ID, "includeAllies");
    const result = calculate({
      monsters, party, allies, includeAllies,
      table: CONFIG.DND5E.ENCOUNTER_DIFFICULTY
    });

    const describe = creature => ({
      name: creature.name,
      cr: creature.cr === null || creature.cr === undefined ? "–" : dnd5e.utils.formatCR(creature.cr),
      xp: number.format(creature.xp)
    });

    return {
      rating: result.rating,
      ratingLabel: localize(`VVEC.Rating.${result.rating}`),
      total: format("VVEC.TotalXP", { xp: number.format(result.totalXP) }),
      budgets: TIERS.map(tier => {
        const left = result.budgets[tier] - result.totalXP;
        return {
          tier,
          label: localize(`VVEC.Rating.${tier}`),
          budget: number.format(result.budgets[tier]),
          left: format(left < 0 ? "VVEC.Over" : "VVEC.Left", { xp: number.format(Math.abs(left)) }),
          over: left < 0,
          current: tier === result.rating
        };
      }),
      warnings: result.warnings.map(w => localize(`VVEC.Warning.${w}`)),
      monsters: monsters.map(describe),
      party: typedParty
        ? [format(typedParty.size === 1 ? "VVEC.TypedPartyOne" : "VVEC.TypedParty", typedParty)]
        : party.map(p => format("VVEC.Character", p)),
      allies: allies.map(describe),
      includeAllies,
      skipped: skipped.join(", "),
      allyNote: result.allyXP ? format("VVEC.AllyXP", { xp: number.format(result.allyXP) }) : ""
    };
  }

  _onRender(context, options) {
    super._onRender(context, options);
    this.element.querySelector("[name=includeAllies]")?.addEventListener("change", async event => {
      await game.settings.set(MODULE_ID, "includeAllies", event.currentTarget.checked);
      this.render();
    });
  }
}
