// Foundry's text functions need to be called on game.i18n itself. Pulling them off the object
// (const { localize } = game.i18n) throws as soon as they run.
export const localize = key => game.i18n.localize(key);
export const format = (key, data) => game.i18n.format(key, data);
