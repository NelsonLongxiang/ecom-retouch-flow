// Explicit maintained-runner preservation; ordinary business defaults are unchanged.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { requireThat } from "../domain/model.ts";
export async function retainTestEvidence(
  workspace: string,
  target?: string,
  options: { allowMissingWorkspace?: boolean } = {},
): Promise<boolean> {
  if (process.env.RETOUCH_TEST_RETAIN_EVIDENCE !== "1") return false;
  const declared = process.env.RETOUCH_TEST_ROOT;
  requireThat(declared, "TEST_EVIDENCE_ROOT", "保全验证须声明项目测试根", 1);
  const project = await fs.realpath(
    fileURLToPath(new URL("../../", import.meta.url)),
  );
  const tmp = path.join(project, "tmp"),
    base = path.resolve(declared),
    home = path.resolve(workspace);
  const within = (parent: string, child: string) => {
    const r = path.relative(parent, child);
    return (
      r !== "" &&
      r !== ".." &&
      !r.startsWith(".." + path.sep) &&
      !path.isAbsolute(r)
    );
  };
  requireThat(
    within(tmp, base) && within(base, home),
    "TEST_EVIDENCE_ROOT",
    "保全工作区须在项目任务测试根下",
    1,
  );
  async function canonical(p: string, allowMissing = false) {
    let cursor = p;
    for (;;) {
      const st = await fs.lstat(cursor).catch((e) => {
        if (e.code === "ENOENT" && allowMissing) return null;
        throw e;
      });
      if (st) {
        requireThat(
          !st.isSymbolicLink() && (await fs.realpath(cursor)) === cursor,
          "TEST_EVIDENCE_ROOT",
          "保全路径不能经过链接",
          1,
        );
        return;
      }
      const parent = path.dirname(cursor);
      requireThat(
        parent !== cursor,
        "TEST_EVIDENCE_ROOT",
        "无法核保全路径祖先",
        1,
      );
      cursor = parent;
    }
  }
  await canonical(tmp);
  await canonical(base);
  await canonical(home, options.allowMissingWorkspace === true);
  if (target !== undefined) {
    const absolute = path.resolve(target);
    requireThat(
      within(base, absolute),
      "TEST_EVIDENCE_ROOT",
      "保全导出目标须在同一任务测试根内",
      1,
    );
    await canonical(absolute, true);
  }
  return true;
}
