import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { binding, NativeClient } from "../src/native/client.ts";
import { createRequire } from "node:module";
import { retainTestEvidence } from "../src/native/test-evidence.ts";
const require = createRequire(import.meta.url);
const plugin = require("../src/native/plugin/index.cjs");
test("native plugin declares managed workspace ownership", () => {
  assert.equal(plugin.workspaceProtocol, "ygl-workspace/1");
});
test("native binding rejects unverified engine versions before loading internals", async () => {
  const base = process.env.RETOUCH_TEST_ROOT;
  assert.ok(base, "Use project-local test root");
  for (const version of ["0.125.0", "0.126.0", "0.128.0"]) {
    const root = await fs.mkdtemp(path.join(base, "runtime-reject-"));
    await fs.writeFile(
      path.join(root, "package.json"),
      JSON.stringify({ name: "ygl-trees", version }),
      { flag: "wx" },
    );
    const bin = path.join(root, "bin.cjs");
    await fs.writeFile(bin, "// fixture only", { flag: "wx" });
    await assert.rejects(binding(bin), { code: "YGL_VERSION" });
  }
});
test(
  "opening an old workspace cannot silently rebind its engine fingerprint",
  { skip: !process.env.RETOUCH_TEST_YGL_ENTRY },
  async () => {
    const base = process.env.RETOUCH_TEST_ROOT;
    assert.ok(base);
    const current = await binding(process.env.RETOUCH_TEST_YGL_ENTRY!);
    assert.equal(current.version, "0.127.0");
    assert.ok(
      current.entry.endsWith(path.join("dist", "apps", "cli", "src", "bin.js")),
    );
    assert.ok(current.source_hashes["dist/apps/cli/src/profile-boot.js"]);
    const root = await fs.mkdtemp(path.join(base, "old-binding-"));
    const bytes = JSON.stringify({
      schema: "retouch.workspace/v2",
      id: "synthetic",
      ygl: { ...current, version: "0.125.0" },
    });
    await fs.writeFile(path.join(root, "workspace.json"), bytes, {
      flag: "wx",
    });
    await assert.rejects(NativeClient.open(root, { retainRequests: true }), {
      code: "YGL_VERSION_DRIFT",
    });
    assert.equal(
      await fs.readFile(path.join(root, "workspace.json"), "utf8"),
      bytes,
    );
    assert.deepEqual(await fs.readdir(root), ["workspace.json"]);
  },
);
test("retention requires explicit opt-in and a real workspace under the declared project test root", async () => {
  const before = process.env.RETOUCH_TEST_RETAIN_EVIDENCE;
  const base = process.env.RETOUCH_TEST_ROOT;
  assert.ok(base);
  const home = await fs.mkdtemp(path.join(base, "retention-home-"));
  try {
    delete process.env.RETOUCH_TEST_RETAIN_EVIDENCE;
    assert.equal(await retainTestEvidence(home), false);
    process.env.RETOUCH_TEST_RETAIN_EVIDENCE = "1";
    assert.equal(await retainTestEvidence(home), true);
    await assert.rejects(retainTestEvidence(base), {
      code: "TEST_EVIDENCE_ROOT",
    });
    await assert.rejects(
      retainTestEvidence(path.resolve(import.meta.dirname, "..")),
      { code: "TEST_EVIDENCE_ROOT" },
    );
  } finally {
    if (before === undefined) delete process.env.RETOUCH_TEST_RETAIN_EVIDENCE;
    else process.env.RETOUCH_TEST_RETAIN_EVIDENCE = before;
  }
});
test("native cleanup failure remains unknown, not a side-effect-free rejection", async () => {
  const base = process.env.RETOUCH_TEST_ROOT;
  assert.ok(base, "Use project-local test root");
  const root = await fs.mkdtemp(path.join(base, "cleanup-result-"));
  const bin = path.join(root, "bin.cjs");
  await fs.writeFile(
    bin,
    `console.log(JSON.stringify({error:'workspace cleanup failed'})); process.exitCode=1;`,
    { flag: "wx" },
  );
  const c = new NativeClient(
    root,
    { entry: bin, version: "fixture", source_hashes: {} },
    { retainRequests: true },
  );
  await assert.rejects(
    c.raw(["retouch-native", "probe"]),
    (e: any) =>
      e.code === "NATIVE_RESULT_UNKNOWN" && e.effectStatus === "unknown",
  );
});

import { exportProject } from "../src/native/exchange.ts";
import { exportSuite } from "../src/native/suite.ts";
import { exportOutputs } from "../src/native/outputs.ts";
test("compiled result, owner and entity module changes invalidate workspace fingerprints", async () => {
  const base = process.env.RETOUCH_TEST_ROOT;
  assert.ok(base);
  const dir = await fs.mkdtemp(path.join(base, "compiled-drift-"));
  await fs.writeFile(
    path.join(dir, "package.json"),
    JSON.stringify({ name: "ygl-trees", version: "0.127.0" }),
    { flag: "wx" },
  );
  const modules = [
    "dist/bundle/bin.cjs",
    "dist/bundle/chunk.cjs",
    "dist/apps/cli/src/bin.js",
    "dist/apps/cli/src/workspace-invocation.js",
    "dist/apps/cli/src/process-shutdown.js",
    "dist/packages/core/database/src/invocation.js",
    "dist/packages/core/text/src/result.js",
    "dist/packages/core/database/src/entity-manifest.js",
    "dist/packages/research/pipeline/src/entity-manifest.js",
    "dist/packages/research/pipeline/src/entities.js",
  ];
  for (const name of modules) {
    const file = path.join(dir, name);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, "// synthetic package fixture only", {
      flag: "wx",
    });
  }
  const entry = path.join(dir, "dist/bundle/bin.cjs");
  for (const name of modules.slice(3)) {
    const before = await binding(entry);
    const home: string = await fs.mkdtemp(path.join(base, "drift-home-"));
    const config = JSON.stringify({
      schema: "retouch.workspace/v2",
      id: "synthetic",
      ygl: before,
    });
    await fs.writeFile(path.join(home, "workspace.json"), config, {
      flag: "wx",
    });
    await fs.appendFile(path.join(dir, name), " // changed");
    const after = await binding(entry);
    assert.notDeepEqual(after.source_hashes, before.source_hashes, name);
    await assert.rejects(NativeClient.open(home, { retainRequests: true }), {
      code: "YGL_VERSION_DRIFT",
    });
    assert.equal(
      await fs.readFile(path.join(home, "workspace.json"), "utf8"),
      config,
    );
    assert.deepEqual(await fs.readdir(home), ["workspace.json"]);
  }
});
test("every native exporter admits retention root and actual target before any call or write", async () => {
  const base = process.env.RETOUCH_TEST_ROOT;
  assert.ok(base);
  const oldFlag = process.env.RETOUCH_TEST_RETAIN_EVIDENCE,
    oldRoot = process.env.RETOUCH_TEST_ROOT;
  const parent = await fs.mkdtemp(path.join(base, "export-admission-"));
  const home = path.join(parent, "home");
  await fs.mkdir(home);
  const link = path.join(parent, "linked-root");
  await fs.symlink(
    base,
    link,
    process.platform === "win32" ? "junction" : "dir",
  );
  const workspaceLink = path.join(parent, "linked-home");
  await fs.symlink(
    home,
    workspaceLink,
    process.platform === "win32" ? "junction" : "dir",
  );
  const actions = [
    (c: any, to: string) => exportProject(c, "synthetic", to),
    (c: any, to: string) =>
      exportSuite(c, "synthetic", "snapshot", to, { mode: "preview" }, "probe"),
    (c: any, to: string) =>
      exportOutputs(
        c,
        "synthetic",
        "snapshot",
        to,
        { mode: "preview" },
        "probe",
      ),
  ];
  const initial = (await fs.readdir(parent)).sort();
  try {
    process.env.RETOUCH_TEST_RETAIN_EVIDENCE = "1";
    for (const action of actions) {
      for (const mode of [
        "missing",
        "outside-root",
        "linked-root",
        "outside-target",
        "linked-target",
        "linked-home",
      ]) {
        let calls = 0;
        const c = {
          root: mode === "linked-home" ? workspaceLink : home,
          retainRequests: true,
          call: async () => {
            calls++;
            throw Object.assign(new Error("native called"), { code: "CALLED" });
          },
        };
        if (mode === "missing") delete process.env.RETOUCH_TEST_ROOT;
        else
          process.env.RETOUCH_TEST_ROOT =
            mode === "outside-root"
              ? path.resolve(import.meta.dirname, "..")
              : mode === "linked-root"
                ? link
                : base;
        const target =
          mode === "outside-target"
            ? path.resolve(base, "..", "outside-export.zip")
            : mode === "linked-target"
              ? path.join(workspaceLink, "out.zip")
              : path.join(parent, "out.zip");
        await assert.rejects(
          action(c, target),
          { code: "TEST_EVIDENCE_ROOT" },
          mode,
        );
        assert.equal(calls, 0, mode);
        assert.deepEqual(await fs.readdir(home), []);
        assert.deepEqual((await fs.readdir(parent)).sort(), initial);
      }
    }
    // Explicit retainRequests cannot bypass root admission during open/initialize.
    delete process.env.RETOUCH_TEST_ROOT;
    await assert.rejects(NativeClient.open(home, { retainRequests: true }), {
      code: "TEST_EVIDENCE_ROOT",
    });
    const fresh = path.join(parent, "not-created");
    await assert.rejects(
      NativeClient.initialize(fresh, "not-used", { retainRequests: true }),
      { code: "TEST_EVIDENCE_ROOT" },
    );
    await assert.rejects(fs.lstat(fresh), { code: "ENOENT" });
    // Without opt-in the preservation feature neither rejects roots nor calls native code itself.
    delete process.env.RETOUCH_TEST_RETAIN_EVIDENCE;
    assert.equal(
      await retainTestEvidence(home, path.resolve(base, "..", "outside.zip")),
      false,
    );
  } finally {
    for (const [key, value] of [
      ["RETOUCH_TEST_RETAIN_EVIDENCE", oldFlag],
      ["RETOUCH_TEST_ROOT", oldRoot],
    ] as const) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
