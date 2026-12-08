// Register dotagents and each configured remote plugin with sup (personal updater).
import fs from "node:fs";
import path from "node:path";
import type { RemotePlugin } from "./plugins/config.ts";

interface SupOptions {
  repoRoot: string;
  remotePlugins: RemotePlugin[];
  env: NodeJS.ProcessEnv;
}

interface SupGitManifest {
  name: string;
  type: "git";
  dir: string;
  branch?: string;
  post_update: string;
}

// Resolve ${XDG_CONFIG_HOME:-$HOME/.config}/sup/tools.d.
export function supToolsDir(env: NodeJS.ProcessEnv): string {
  const configBase = env.XDG_CONFIG_HOME || path.join(env.HOME ?? "", ".config");
  return path.join(configBase, "sup", "tools.d");
}

// Write manifests for dotagents and every remote plugin, pruning removed plugins.
export function syncSupManifests({ repoRoot, remotePlugins, env }: SupOptions): void {
  const dir = supToolsDir(env);
  fs.mkdirSync(dir, { recursive: true });

  // Build the desired manifest set: dotagents itself plus one entry per remote plugin.
  const desired = new Map<string, SupGitManifest>();
  desired.set("dotagents.json", {
    name: "dotagents",
    type: "git",
    dir: repoRoot,
    post_update: "./install.sh",
  });
  const installScript = path.join(repoRoot, "install.sh");
  for (const plugin of remotePlugins) {
    const manifestName = plugin.name.startsWith("dotagents-")
      ? plugin.name
      : `dotagents-${plugin.name}`;
    const filename = `${manifestName}.json`;
    desired.set(filename, {
      name: manifestName,
      type: "git",
      dir: path.join(repoRoot, "plugins", plugin.name),
      ...(plugin.ref !== undefined && { branch: plugin.ref }),
      post_update: installScript,
    });
  }

  // Write each manifest atomically enough for simple config files.
  for (const [filename, manifest] of desired) {
    fs.writeFileSync(path.join(dir, filename), `${JSON.stringify(manifest, null, 2)}\n`);
  }

  // Remove stale dotagents-*.json manifests for plugins no longer configured.
  for (const entry of fs.readdirSync(dir)) {
    if (entry.startsWith("dotagents-") && entry.endsWith(".json") && !desired.has(entry)) {
      fs.rmSync(path.join(dir, entry), { force: true });
    }
  }
}
