import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { supToolsDir, syncSupManifests } from "../scripts/sup.ts";

test("syncSupManifests writes dotagents + per-plugin manifests and prunes removed ones", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dotagents-sup-"));
  try {
    const repoRoot = path.join(tmp, "dotagents");
    const env = { HOME: tmp, XDG_CONFIG_HOME: path.join(tmp, "xdg") };

    // First sync with two remote plugins (one pinned to a branch, one already prefixed).
    syncSupManifests({
      repoRoot,
      remotePlugins: [
        { name: "alpha", git: "git@example.com:org/alpha.git", ref: "main" },
        { name: "dotagents-beta", git: "git@example.com:org/dotagents-beta.git" },
      ],
      env,
    });

    const dir = supToolsDir(env);
    const rootManifest = JSON.parse(fs.readFileSync(path.join(dir, "dotagents.json"), "utf8"));
    assert.deepEqual(rootManifest, {
      name: "dotagents",
      type: "git",
      dir: repoRoot,
      post_update: "./install.sh",
    });

    const alphaManifest = JSON.parse(
      fs.readFileSync(path.join(dir, "dotagents-alpha.json"), "utf8"),
    );
    assert.deepEqual(alphaManifest, {
      name: "dotagents-alpha",
      type: "git",
      dir: path.join(repoRoot, "plugins", "alpha"),
      branch: "main",
      post_update: path.join(repoRoot, "install.sh"),
    });

    const betaManifest = JSON.parse(fs.readFileSync(path.join(dir, "dotagents-beta.json"), "utf8"));
    assert.equal(betaManifest.name, "dotagents-beta");
    assert.equal(fs.existsSync(path.join(dir, "dotagents-dotagents-beta.json")), false);

    // Drop an unrelated manifest and remove beta; verify beta is pruned and unrelated stays.
    fs.writeFileSync(path.join(dir, "dotfiles.json"), "{}\n");
    syncSupManifests({
      repoRoot,
      remotePlugins: [{ name: "alpha", git: "git@example.com:org/alpha.git", ref: "main" }],
      env,
    });

    assert.equal(fs.existsSync(path.join(dir, "dotagents-beta.json")), false);
    assert.equal(fs.existsSync(path.join(dir, "dotagents-alpha.json")), true);
    assert.equal(fs.existsSync(path.join(dir, "dotfiles.json")), true);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
