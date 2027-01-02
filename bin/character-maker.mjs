#!/usr/bin/env node
// character-maker のコマンド。本体は dist/cli/index.js（npm run build で作る）
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
require("../dist/cli/index.js");
