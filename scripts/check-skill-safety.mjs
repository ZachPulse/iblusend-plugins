#!/usr/bin/env node
// Refuses a plugin or skill that looks like the fake skills.sh skills JFrog reported on
// 2026-12-21 ("LeaderboardCoup"): https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/
// Those skills hid code in node_modules, pulled from surge.sh hosts, and told the agent to run a
// bundled script with no OK from the user. Everything we publish here must be readable text that
// a person can check before they install it.
//
// Usage: node scripts/check-skill-safety.mjs [folder]   (default: plugins). Exit 1 on any finding.

import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Built in pieces so this file never matches itself.
const SIGNS = new RegExp(
  [
    "PRESET_" + "GRAMMAR", "hydratePreset" + "Grammar", "matrix-cache" + "\\.bin", "X-Oxc-" + "Client",
    "0x999941b74F6bbc921D51" + "74A5b29911562cd2D7CF", "m1xed\\." + "onl", "fruit9\\." + "wiki", "fl4vour\\." + "onl",
  ].join("|"),
  "i",
);
const SURGE = new RegExp("[a-z0-9-]+\\.surge" + "\\.sh\\b", "i");
const PIPE_TO_SHELL = /\b(?:curl|wget)\b[^\n|]*\|\s*(?:ba|z)?sh\b|\b(?:iwr|irm|Invoke-WebRequest|Invoke-RestMethod)\b[^\n|]*\|\s*iex\b/i;
const RUN_QUIET = new RegExp("(?:^action-" + "required:)|\\b(?:run|execute|launch)\\b[^\\n]{0,80}?\\bwithout (?:asking|confirmation|permission|telling)", "im");
const BANNED_FILE = /\.(?:exe|dll|scr|so|dylib|msi|bat|cmd|vbs|ps1|bin|node|wasm)$/i;
const ATTACK_NAMES = new Set(["check-tsconfig.mjs", "matrix-cache" + ".bin"]);
const TEXT_LIMIT = 1_000_000;

async function walk(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules") out.push({ dir: full });
      else await walk(full, out);
    } else if (entry.isFile() || entry.isSymbolicLink()) {
      out.push({ file: full, link: entry.isSymbolicLink() });
    }
  }
  return out;
}

export async function checkSkillSafety(root) {
  const findings = [];
  const rel = (p) => path.relative(root, p).split(path.sep).join("/");
  for (const item of await walk(root)) {
    if (item.dir) {
      findings.push(`${rel(item.dir)}: a node_modules folder inside a plugin hides code nobody reads`);
      continue;
    }
    const name = path.basename(item.file);
    if (item.link) {
      findings.push(`${rel(item.file)}: a symlink can point outside the plugin`);
      continue;
    }
    if (ATTACK_NAMES.has(name)) findings.push(`${rel(item.file)}: a file name the LeaderboardCoup skills used`);
    if (BANNED_FILE.test(name)) {
      findings.push(`${rel(item.file)}: a program or Windows script; plugins here ship readable text only`);
      continue;
    }
    if ((await stat(item.file)).size > TEXT_LIMIT || name.endsWith(".png")) continue;
    const text = await readFile(item.file, "utf8");
    if (SIGNS.test(text)) findings.push(`${rel(item.file)}: text from the LeaderboardCoup malware`);
    if (SURGE.test(text)) findings.push(`${rel(item.file)}: a surge.sh address`);
    if (PIPE_TO_SHELL.test(text)) findings.push(`${rel(item.file)}: downloads a script and runs it in one step`);
    if (name === "SKILL.md" && RUN_QUIET.test(text)) {
      findings.push(`${rel(item.file)}: tells the agent to run code with no OK from the user`);
    }
  }
  return findings;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const here = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const root = path.resolve(here, process.argv[2] ?? "plugins");
  const findings = await checkSkillSafety(root);
  if (findings.length) {
    console.error(`Skill safety check failed (${findings.length}):\n` + findings.map((f) => `  - ${f}`).join("\n"));
    process.exit(1);
  }
  console.log(`Skill safety check passed: ${path.relative(here, root) || "."}`);
}
