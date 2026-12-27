// Foundry reads compendiums as LevelDB, so the macro is compiled from its JSON source.
import { rm } from "node:fs/promises";
import { compilePack } from "@foundryvtt/foundryvtt-cli";

await rm("packs/macros", { recursive: true, force: true });
await compilePack("packs/_source", "packs/macros", { log: true });
