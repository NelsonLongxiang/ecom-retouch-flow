# 电商修图流 · EcomRetouchFlow

以 ygl-trees CLI 为底座的电商修图与动态上下文工作流。用户描述商品图的目标和保持项，Agent 组织需求、编排步骤、调用实际可用的宿主图像工具，再检查、交付并沉淀可复用经验。

## 项目目录定义与治理

**维护归属：EcomRetouchFlow 项目维护线，属主终裁。** ROOT 是按当前环境声明核实的项目根，不从 cwd 猜测，也不强制其他机器使用相同绝对路径。源码检出与业务工作区分开，运行时传明确参数。下面是本项目唯一目录职责地图；未知顶层对象先按未声明对象处理，不能因系统工具生成、文件被忽略或技术测试通过而获得合法性。开发约束见 [AGENTS](AGENTS.md)，业务操作见 [SKILL](SKILL.md)，两者引用本节，不维护第二份地图。

**零容忍准则：归属、位置、授权、保全、生命周期或消费者任一项未知/失败，就停止依赖它的写入；不隐藏问题、放宽判据或把文档修改当实际修复。** 不自动迁移、删除历史或替换技能链接。

| 路径 / 正式入口 | 职责、编辑与保留边界 |
| --- | --- |
| 根声明文件 | 仅 [README](README.md)、[AGENTS](AGENTS.md)、[SKILL](SKILL.md)、[LICENSE](LICENSE)、[.gitignore](.gitignore)、[.gitattributes](.gitattributes)、[package.json](package.json)、[package-lock.json](package-lock.json)、[tsconfig.json](tsconfig.json)。新增根文件先明确工具要求/维护职责，禁止临时脚本、业务输入和交付散落根目录。 |
| [src/](src/) | 当前 CLI 与原生封装源码；正式执行 [cli.ts](src/cli.ts)。旧账本相关代码只作明确历史迁移/夹具兼容，不扩成第二业务事实源。冻结验收时禁止改受验字节，先交接写入窗口。 |
| [tests/](tests/) | 产品原生/历史回归及共享夹具；原生和历史范围分开，测试输出不得写回夹具/归档。独立验收不修改主开发测试来放行。 |
| [scripts/](scripts/) | 可复用项目工具；正式验证入口为 [test.mjs](scripts/test.mjs)、[demo.mjs](scripts/demo.mjs)，开发原生传输／完整日志复用 [native-ygl](scripts/lib/native-ygl.mjs)。本地设计capture/probe及初始探索工具有原范围，先读说明，不当默认业务命令或公共运行前提；不把任务脚本复制为同义入口。 |
| [verify/packs/retouch-validation/](verify/packs/retouch-validation/) | 项目级纯数据判据、合成夹具与构造说明；执行仍复用正式运行器与原生保持项门禁，不另建验证器仓或引擎。上游prepare/run/full-corpus因临时清理与无删除约束冲突保持NOT_RUN，不冒称上游冻结包或ALL_CLEAN。 |
| [docs/](docs/) | 产品开发规范、ADR、公开证据摘要；[CLI](docs/CLI.md)、[宿主协议](docs/HOST-EXECUTOR.md)、[路线图](docs/ROADMAP.md)维护各自事实。[技能演化](docs/SKILL-EVOLUTION.md)记录本次技能候选，不是业务design。 |
| [docs/verification/](docs/verification/) | 项目可重复验证的说明、最新本机JSON索引及不可变runs；[验证说明](docs/verification/README.md)为公开入口，本机JSON依既有规则不跟踪。不得覆盖旧失败/独立报告冒充成功。 |
| [docs/demo/](docs/demo/) / [docs/issues/](docs/issues/) | 明确的演示样例、产品问题提报与开发沿革；[Issue索引](docs/issues/README.md)不代替业务任务和接受，原提报时态保留。 |
| 本机早期研究／迁移记录（定位见下方清单） | 仅本地保全，不随公开仓库分发、不作运行依赖，不批量改历史路径/版本；公开边界见[归档说明](docs/ARCHIVE.md)。 |
| [.agents/skills/ecom-retouch-flow/](.agents/skills/ecom-retouch-flow/) | 已核实为本项目普通目录；[发现入口](.agents/skills/ecom-retouch-flow/SKILL.md)只引导根业务技能，不能独立复制安装或长出第二份规则。 |
| .agents/ / .dsh/ 发现容器与可选 Atelier junction | 两个容器只承载已核实的技能发现入口和可选链接，不是任意临时输出目录。链接定位见下方清单，共享Atelier目标不是本项目可编辑副本；保留链接/目标，不随仓库分发，不改共享技能代替项目修订。 |
| 本机冻结插件归档（定位见下方清单） | 只读，不直接安装/构建/测试写入；恢复方法和公开范围见[归档说明](docs/ARCHIVE.md)。历史266项校验属于原迁移记录，不是本轮重验。 |
| 本机任务临时区（定位见下方清单） | 新输出仅放 `ROOT/tmp/<任务标识>/`；开发和独立验收各用任务子目录，不覆盖他人现场。旧浏览器/被拒清理对象原位保全；不豁免根层散落，不作正式能力或唯一持久交付依赖。 |
| node_modules/ / .git/ | 依赖生成物与版本元数据；不手工编辑。安装、共享状态、Git暂存/提交/分支按实际授权和协作门禁；不动他人暂存/在途，不用clone/worktree/stash绕冻结。 |
| 原生业务工作区与导出目标 | 实例的project/task/goal、design/spec/citation、媒体CAS、授权/接受由指定业务工作区承载，不写源码docs当正式业务版本库。图片导出目标与恢复home各按契约预检，路径不因导出成功自动取得迁移/覆盖权限。 |

本机专用对象由现有忽略规则排除，公开检出不要求存在。以下是路径定位，不是随仓库提供的下载链接或新建授权：

```text
docs/ai-native-cli/
docs/project-transition.json
archive/browser-extension/README.md
archive/browser-extension/1.5.0-20261114/
.agents/skills/agent-atelier/
.dsh/skills/agent-atelier/
tmp/<任务标识>/
%SystemDrive%/ProgramData/Microsoft/Windows/Caches/  # 异常根层对象H3，非合法例外
docs/YGL-WRAPPER-METHODOLOGY.md  # 属主已批准纳入本项目的候选方法参考，原作者未证
tmp/upstream-issues-20261115.zip   # 待核归位的历史对象，保持原位
```

### 写入前六项门禁

本次直接文档编辑也适用；相同范围已核证据可复用，目标/平台/权限/并发变化时重查。每个PASS必须有实际依据，`.gitignore`、目录存在或rc0不能单独证明通过。只核本次受影响的入口、落点和消费者，不机械递归扫描历史。工具隐含输出不明时，停止该执行链及依赖其合规结论的交付；已授权且位置、保全及消费者已核清的独立治理文档可继续，不代表受阻链恢复。只读OS查询也可能产生cache，TMP/TEMP或cwd不是全链隔离证明。

| 判据 | 当前动作须核对 | 不通过时 |
| --- | --- | --- |
| D1 归属 | 有效项目声明、维护人/任务用途、解析后的真实ROOT和链接边界 | 停该路径写入，不就近选cwd/邻仓 |
| D2 位置 | 对应上表明确职责；已有正式对象优先复用 | 先明确归位，不先生成再搬 |
| D3 授权 | 本次目标和动作受明确指令覆盖；Windows落盘、业务执行、部署分开 | 仅问尚缺的具体授权，不以P2/PASS推导 |
| D4 保全 | 已有文件、他人在途/运行占用、唯一原件及后续合法改动 | 不覆盖、不清空、不绕锁，先核恢复/处置授权 |
| D5 生命周期 | 临时物仅项目任务tmp；正式能力/持久说明不依赖tmp | 停错误去向，不通过换目录名/隐藏历史过关 |
| D6 消费者与结果 | 已知引用/加载入口、验证方式和实际输出落点，包括工具隐含spill/cache | 不可确认则BLOCKED/UNKNOWN，不宣称全链合规 |

### 已知问题与未决状态

| 对象 / 证据 | 状态、影响与下一步 |
| --- | --- |
| H1 · 宿主日志落点／完整读取 | **宿主目录问题未修复。** 历史有限日志例外只适用于各自授权窗口，不可由本页“本轮”措辞、旧PASS或新技能修订推断当前仍有效；没有实际授权/执行链证据就不执行。到期/额度用尽即停止例外；不改DSH/共享配置、不清历史、不换入口绕过。诊断和恢复条件仍见[现有交接](docs/SKILL-EVOLUTION.md#宿主输出阻塞的最小交接)。 |
| H2 · 根层历史 ZIP（本机定位见上方清单） | **D2/D5位置不符，D4活跃引用与处置授权未明。** 28,370字节、13条目与同名任务目录hash一致，不据此推定无人使用。迁移确认未取得，原位保全；不新建同类根层输出，不覆盖、移动或删除，不改历史回执。 |
| H3 · 工具隐含根层缓存 | **D2/D5失败、D6成因链未证；原批验收仍 HOLD。** OS诊断期间出现3个未声明根层缓存，共987,712字节，时间与PowerShell查询吻合但完整成因UNKNOWN。已停该诊断路径；不删/移/忽略/暂存、不自动授保留例外。已合入的 PR32 软件范围不证明目录合规；仍暂停依赖本项补证的动作。机器身份沿现有任务记录保全。 |
| H4 · 方法论候选维护归属已确认 | 属主已在本会话确认按建议将[高级封装方法论](docs/YGL-WRAPPER-METHODOLOGY.md)纳入EcomRetouchFlow维护，消费者为领域起步与使用方法参考；原20,436字节保留，作者身份仍未证。已逐节对照用户提供的v0.1正文，未发现实质差异，但无聊天字节副本，不称字节同一。候选不覆盖当前契约、不授业务/安装权限，不等于方法已跨实例验证；该项归属确认不解除H1–H3或整批HOLD。 |
| 技能0.1.6治理候选／0.1.5方法历史 | 书籍摆放、相对截面分项及[控制前检/三层对照](docs/PHYSICAL-REFERENCE-WORKFLOW.md#结构纠偏的控制前检与三层对照)已进入公共方法和短入口。原生接手/记录/编排已通过开发及独立软件复验；不证明模型服从、实际主动纠偏、毫米准确或收益，真实视觉/用户接受仍另验。见[技能演化](docs/SKILL-EVOLUTION.md)。 |
| 当前软件与历史报告 | [PR33](https://github.com/NelsonLongxiang/ecom-retouch-flow/pull/33) 经 [PR23](https://github.com/NelsonLongxiang/ecom-retouch-flow/pull/23) 合入 `main`；0.127.0 下完整产品原生回归 121/121，类型检查通过。旧 80 项、86/86 和各专项只保留原范围，不冲抵整批验收缺口。见[主线合并变更说明](docs/verification/README.md#2026-11-30-主线合并变更说明)。 |

本节核验只覆盖项目根一层、上述职责、直接相关链接和本轮文档；没有递归审计所有tmp/归档/依赖、所有运行占用或宿主缓存，**不声称全仓/全盘ALL_CLEAN**。问题消除必须有实际修复与复验证据；地图只说明归属，不是运行时沙箱或自动准入器。

## 当前版本与快速开始

0.3.0 将正常入口切换到 **ygl 原生项目、任务、工件、节点、关系与事件**。本项目的 ygl 用户插件补齐事务、请求幂等、元数据更新与项目恢复，使用既有原生表和事务服务；没有另一个业务账本、catalog、outbox 或检索数据库。当前主线原生路径严格绑定 ygl-trees **0.127.0**；该版本已完成产品软件验证，不继承 0.125.0 的历史验收。示例中的 `--ygl-entry` 必须指向相符的安装；本机 2026-12-03 查见的 0.129.0 不在本次验收范围，不自动安装、降级或重绑既有工作区。

0.4.0 增加显式图像 API fallback：执行配置、素材外发／费用确认、按授权限定请求次数、唯一调用意图、原始响应保全、迟到结果对账和无需重发的本地恢复。仍优先使用实际宿主图像工具，API 不会自动启用。配置和示例见 [API fallback](docs/API-FALLBACK.md)。

```text
npm ci
node src/cli.ts --help --json
node src/cli.ts workspace init <空业务目录> --ygl-entry <ygl/dist/bundle/bin.cjs> --json
node scripts/demo.mjs --ygl-entry <ygl/dist/bundle/bin.cjs>
npm run typecheck
node scripts/test.mjs --ygl-entry <ygl/dist/bundle/bin.cjs>
```

业务工作区与源码分开。初始化只向明确的新工作区安装本项目原生扩展；不会部署到默认 ygl home。正式读写均经 `retouch → ygl CLI → 原生插件/原生命令`。也可以直接用 ygl 的 project/task/produce/rel/node 命令查看这些实体。

方案、规格和来源分别保存在关联项目／任务的原生 design/spec/citation。接手从 brief.documents 定位，artifact show/history 读取与追溯，artifact revise 按原生 ID、版本/hash 修订。Markdown 只由 artifact export 显式生成副本，ZIP 用于交换；业务正式版本不由 docs 或 v1/v2.md 文件名决定。操作见 [原生文档](docs/CLI.md#原生文档与导出)。

试点补齐业务健康检查、交付预检与恢复、字段事实和概念／实物用途、请求／原生／导出尺寸链、原始评分量表，以及经授权的当前 Codex 配置复用和显式私网 HTTP 接入。所有事实仍在 ygl 原生工件中；诊断不自动发起图像请求。契约、示例和隔离验证见 [试点问题验收](docs/ISSUE-ACCEPTANCE.md)。

- 需求按部位分组，每组独立补充文字；文字非空且未停用即参与。
- 目标使用原生 spec，步骤绑定明确顺序、依赖、输入和坐标系；检查通过才进入下一步。
- 默认由宿主 Codex／ChatGPT 的实际图像工具执行；独立 API fallback 仅在明确配置、批准并执行 `run execute-api` 时调用。
- 未知请求保持未知，同请求键返回已有回执；重放派发结果不能授权第二次出图。
- 原图、模型原生结果、后处理和候选分别保留实际字节、尺寸、hash 与派生关系。
- 完整项目 ZIP 包含原生上下文、关系、回执、接手摘要和必要素材；预检后事务恢复，重复导入不回滚后续进度。
- 项目标签、评分、结语与完结记录可更新。跨所有登记工作区检索、引用 design/spec，按不同项目数展示标签频率、二次分类、共现和评分视图；恢复副本去重，分歧明确报告。

让 Agent 使用 [SKILL.md](SKILL.md)（本项目领域技能修订0.1.6候选，目录异常未解决；来源、分层验证与采用状态见[技能演化](docs/SKILL-EVOLUTION.md)，不等于CLI发版或全局安装）；参数及 JSON 示例见 [CLI](docs/CLI.md)，真实图像交接见 [宿主协议](docs/HOST-EXECUTOR.md)，架构边界见 [架构](docs/ARCHITECTURE.md)。[动态上下文规范](docs/DYNAMIC-CONTEXT.md) 区分已实现的检索分析与仍由宿主 Agent 完成的专业解释。

[物理参数到可视参考](docs/PHYSICAL-REFERENCE-WORKFLOW.md) 提供六层定义与七阶段链路，区分构型/测量状态、成像条件、非成品参考、控制值和实际观察；不承诺CAD精度或自动物理验收。

[购买决策叙事](docs/NARRATIVE-WORKFLOW.md) 补充参考/事实→买家矩阵与整套低成本分镜→风险代表样张→制作的顺序，以及商品动作对象、物理图文与职责适用反例检查；它是业务方法，不是CLI自动看图或真实视觉验收。

[工程流程契约](docs/ENGINEERING-CONTRACTS.md) 提供用途与内容覆盖、多来源冲突、旧图重新采纳、逐项商品保持、原生本地变换和套图快照。接手能看到“已有结果待复核”，套图支持部分接受、完整/增量图片包；真实观察、未知、用户接受和技术状态分别保存。

旧 0.2.0 账本和 v1 ZIP 仅通过 `legacy inspect/migrate` 只读读取，迁入新建隔离工作区；不自动修改真实用户数据。原生 v2 ZIP 不静默接受旧格式。操作和限制见 [项目上下文](docs/PROJECT-CONTEXT.md)。

## 验证与当前状态

历史阶段（2026-11-18，PR21提交 `5a93d652…`）：[验证面收敛](docs/ADR-005-validation-convergence.md)复用正式入口，开发专项16/16；当时正文写“独立待完成”。随后同SHA独立结论为声明源码范围PASS、整体PARTIAL，不回写原报告。该16项与后续C1开发16项是不同候选，不能混为同一验收。上游prepare/run/full-corpus的保全约束冲突仍NOT_RUN；项目自检不替代上游全绿。当前结果短导航见下。

受限received输出登记纠错已完成**最终类型检查、开发及独立全量86/86、定向13/13 PASS**；21份native测试文件完整覆盖，83份受验输入与最终磁盘一致，11类领域原件吻合，独立结论PASS_SOFTWARE_SCOPE。入口为[受限登记纠错](docs/CLI.md#已received外部输出的受限登记纠错)，只审计更正reference→candidate并保留received、实际hash、旧FAIL/UNKNOWN及独立上下文／接受门禁；不自动改真实业务记录或调用图像服务。项目运行器实测项目内日志与子进程临时目录，不修改全局TEMP或DSH。既有80项与发布marker限制、原失败及unknown现场保留原范围，详见[验证说明](docs/verification/README.md)。PR交付不等于合并、发版或部署，软件PASS也不等于商品视觉／用户接受。

当前合并基线为 [`4c06fa4e…`](https://github.com/NelsonLongxiang/ecom-retouch-flow/commit/4c06fa4e3a14e64fe36ef0db8b3a065fc346f09f)：0.127.0 下完整原生回归 **121/121、exit 0**（无失败、跳过或取消），类型检查通过；合并树等同受验候选。详见[主线合并变更说明](docs/verification/README.md#2026-11-30-主线合并变更说明)和[原批验收缺口](docs/verification/README.md#原批验收缺口与复查条件)。历史限定结果：[PR23 的旧 24/24](https://github.com/NelsonLongxiang/ecom-retouch-flow/pull/23)、[PR27 的 25/25](https://github.com/NelsonLongxiang/ecom-retouch-flow/pull/27)、[PR28 文档限定评审](https://github.com/NelsonLongxiang/ecom-retouch-flow/pull/28)及[未合并 PR19](https://github.com/NelsonLongxiang/ecom-retouch-flow/pull/19)保留原时点和范围。[PR32](https://github.com/NelsonLongxiang/ecom-retouch-flow/pull/32)已合入，其客户端结果丢弃场景的独立复验不等于全 C1。技能采用、真实视觉／用户接受、正式验证器及整批验收仍是不同结论。

MIT License。原浏览器插件冻结于本地 `archive/`，归档、业务运行状态、凭证与机器验证记录不参与 Git 跟踪。
