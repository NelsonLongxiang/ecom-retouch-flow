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
