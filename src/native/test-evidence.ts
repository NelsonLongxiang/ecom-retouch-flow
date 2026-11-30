// Explicit maintained-runner preservation, never enabled for ordinary business homes.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { requireThat } from "../domain/model.ts";
export async function retainTestEvidence(workspace: string): Promise<boolean> {
  if (process.env.RETOUCH_TEST_RETAIN_EVIDENCE !== "1") return false;
  const declared = process.env.RETOUCH_TEST_ROOT;
  requireThat(declared, "TEST_EVIDENCE_ROOT", "保全验证须声明项目测试根", 1);
  const project = await fs.realpath(
    fileURLToPath(new URL("../../", import.meta.url)),
  );
  const tmp = path.join(project, "tmp"),
    base = path.resolve(declared),
    home = path.resolve(workspace);
  const contained = (parent: string, child: string) => {
    const rel = path.relative(parent, child);
    return (
      rel !== "" &&
      rel !== ".." &&
      !rel.startsWith(".." + path.sep) &&
      !path.isAbsolute(rel)
    );
  };
  requireThat(
    contained(tmp, base) && contained(base, home),
    "TEST_EVIDENCE_ROOT",
    "保全验证仅用于项目任务测试根的子工作区",
    1,
  );
  requireThat(
    (await fs.realpath(tmp)) === tmp &&
      (await fs.realpath(base)) === base &&
      (await fs.realpath(home)) === home,
    "TEST_EVIDENCE_ROOT",
    "保全验证根不能经过链接",
    1,
  );
  return true;
}
