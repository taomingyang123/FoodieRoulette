---
description: 检查 memory/ 目录健康度 + TASKS.md / ROADMAP.html 一致性，对比 git 历史识别遗漏未记录的改动
allowed-tools: Read, Glob, Bash(git log:*), Bash(git diff:*), Bash(git rev-parse:*)
---

# /memory-check — memory + 任务体系完整性自检

对比最近的 git 历史和 `memory/` 目录，识别可能遗漏的记录、检查 memory 文件健康度；并校验 TASKS.md / ROADMAP.html / memory 三者的一致性（执行纪律的机械兜底）。

全程使用中文输出。**不要自动修复或补记**，所有修改前都要用户明确确认。

---

## Step 1：前置检查

依次检查：

1. 当前目录是否是 git 仓库。执行 `git rev-parse --is-inside-work-tree`，不是就停下，提示用户："当前目录不是 git 仓库，无法执行 memory 自检。"
2. 是否存在 `memory/` 目录。不存在就提示用户："未找到 `memory/` 目录，可能项目尚未运行 `/init-project`。"然后停止。
3. 是否存在 `MEMORY.md`。不存在就警告但继续执行。

---

## Step 2：收集 git 历史

执行：

```bash
git log --since="30 days ago" --pretty=format:"%h|%ad|%s" --date=short
```

解析每行得到：commit hash、日期、提交信息。

如果 30 天内提交超过 50 条，提示用户：「最近 30 天有 {{N}} 条提交，建议缩短检查范围。是否只检查最近 7 天？」等用户回复。

---

## Step 3：扫描 memory/ 目录

用 Glob 扫 `memory/*.md`。

对每个文件：
- 从文件名提取日期部分（`YYMMDD-HH-xxx.md` 中的 `YYMMDD`）
- 读取文件 frontmatter，提取 `日期`、`类型`、`影响`、`涉及模块`
- 读取一级标题作为简短描述

整理成一个内部清单，备用。

---

## Step 4：比对识别遗漏

### 4.1 判断哪些 commit "应该写 memory"

对每条 commit，按以下规则判断：

**应该写**（`shouldRecord = true`）：
- commit 信息含关键词：`feat`/`feature`/`新增`/`实现`/`add`(功能类)
- commit 信息含关键词：`refactor`/`重构`/`改造`/`迁移`
- commit 信息含关键词：`fix`/`修复`/`bugfix`/`hotfix`
- commit 信息含关键词：`decision`/`选型`/`架构`/`adopt`/`switch to`
- commit 信息含关键词：`incident`/`事故`/`回滚`/`revert`(线上回滚)
- commit 信息含关键词：`deprecate`/`废弃`/`remove`(删除功能模块)

**不该写**（`shouldRecord = false`，跳过）：
- 仅含 `docs`/`文档`/`comment`/`注释`/`typo`
- 仅含 `style`/`format`/`lint`/`prettier`
- 仅含 `chore`/`bump`/`upgrade`(小版本依赖升级)
- 仅含 `test`/`测试`(纯测试调整)
- 单文件改动且 commit 信息表明是文字/样式微调

**不确定**（`shouldRecord = unsure`）：
- 其他无法明确归类的提交，标记为"待人工判断"

### 4.2 匹配 memory 文件

对每条 `shouldRecord = true` 的 commit：
- 在 memory/ 中找日期相近（commit 日期前后 2 天内）的文件
- 检查 memory 文件标题或 frontmatter 的「涉及模块」是否能合理对应该 commit
- 如果找不到匹配 → 标记为"疑似遗漏"
- 如果找到匹配 → 通过，不报告

---

## Step 5：检查 memory 文件健康度

### 5.1 frontmatter 完整性

对每个 memory 文件，检查 frontmatter 是否包含：
- `日期`
- `类型`（必须是枚举值之一：功能/重构/修复/决策/事故/文档/实验）
- `影响`（必须是：高/中/低）
- `涉及模块`（数组）

任一字段缺失或值非法 → 加入"frontmatter 不完整"清单。

### 5.2 死链检查

读取 `MEMORY.md` 的「开发记录」章节，提取所有 `memory/xxx.md` 引用：
- 引用的文件不存在 → 死链
- 加入"死链"清单

### 5.3 孤儿文件检查

memory/ 中的文件如果没有被 MEMORY.md 引用：
- 加入"孤儿文件"清单
- 排除：`*-project-init.md`、`*-project-reinit.md`（初始化日志可不在大纲中显式引用）

### 5.4 命名规范检查

memory/ 中的文件名应符合 `YYMMDD-HH-描述.md` 格式：
- 不符合的加入"命名异常"清单

### 5.5 同天同功能重复文件检查

按文件名 `YYMMDD` 分组，同一天有 ≥2 个文件时，对比文件名描述部分和 frontmatter 的「涉及模块」：
- 明显指向同一功能/模块（如 `260609-10-用户登录.md` 和 `260609-15-用户登录修复.md`）→ 加入"疑似可合并"清单
- 规则参考 AGENTS.md：同一天同一功能应追加「补充」小节，不新建文件

---

## Step 5.6：TASKS.md / ROADMAP 一致性检查

> 这一步是「执行纪律」的机械兜底——纪律靠 AI 自觉执行，这里负责发现没执行到位的地方。

读取 `TASKS.md`（不存在则跳过本节，提示"未找到 TASKS.md，项目可能未启用任务体系"）。任务按 `### 阶段N · 阶段名` 分节、任务标题为 `#### F0X · 任务名`（旧版项目可能无阶段分节、任务标题为 `### F0X`，两种层级都要兼容解析）；解析每条任务下的 **行为 / 验证 / 状态 / 进展 / 证据** 字段，逐项检查：

1. **WIP=1 不变量**：`状态：doing` 的任务数 ≤ 1。超过 → 违规，列出所有 doing 任务。
2. **done 必有证据**：`状态：done` 但「证据」为空 → 违规（可能是 AI 自评置 done，未过验证门）。
3. **doing 必有进展**：`状态：doing` 但「进展」为空 → 违规（跨 session 断点缺失，中断后无法恢复现场）。
4. **done ↔ memory 匹配**：每条 done 任务，在 memory/ 中按日期（证据中的 commit 日期或任务完成时间前后 2 天）+ 关键词宽松匹配对应记录。找不到 → "done 但未记 memory"清单。
5. **完成进度计数核对**：底部「当前：N done / M 已启动」与实际统计（done 数、doing+done 数）是否一致。不一致 → 列出正确值。

再读取 `ROADMAP.html` 底部数据区（5 个常量），检查：

6. **MILESTONES 死链**：每条 `ref` 指向的 memory 文件是否存在（`ref` 含多个文件名或非路径文字时宽松处理，只查明确的 `memory/xxx.md` 形式）。
7. **PHASES.tasks 引用有效**：`tasks` 数组里的编号必须在 TASKS.md 中存在；引用了不存在的编号 → 违规。
8. **阶段状态与任务状态矛盾**：`status:"done"` 的阶段，其 `tasks` 关联任务必须全部 done；`status:"todo"` 的阶段不应有 done/doing 任务（应至少是 current）。矛盾 → 列出，提示以 TASKS.md 为准修正看板。
9. **PHASES 未挂 tasks**：阶段缺 `tasks` 字段（旧版初始化的项目）→ 提示一次性补挂关联键，不算违规。
10. **绕过任务体系的工作**：Step 4 中 `shouldRecord = true` 的 commit（功能/重构/修复级别），若在 TASKS.md 中找不到能合理对应的任务条目（按日期 + 关键词宽松匹配）→ 加入"疑似绕过任务体系"清单——说明有实质工作未登记就开工了，提示按入口规则补登记（补一条 done 任务，证据指向该 commit）。

---

## Step 6：输出报告

按以下格式输出，**控制在一屏内**，每个清单超过 10 条时只显示前 10 条 + "...还有 N 条"。

```markdown
# memory 自检报告

**检查范围**：最近 {{30 或 7}} 天 git 历史 + memory/ 全部文件 + TASKS.md / ROADMAP.html 一致性
**生成时间**：{{当前时间}}

---

## 🔴 疑似遗漏的记录（{{N}} 条）

可能需要补记 memory：

- `[abc1234]` 2026-04-22 feat: 新增用户登录模块
- `[def5678]` 2026-04-25 refactor: Q&A 引擎改用 Agentic Search
- ...

## 🟡 待人工判断的提交（{{N}} 条）

不确定是否需要 memory，请你看下：

- `[ghi9012]` 2026-04-26 update: 调整中间件逻辑
- ...

## 🟠 frontmatter 不完整（{{N}} 个文件）

- `memory/260420-14-xxx.md` 缺少 `涉及模块`
- `memory/260418-09-yyy.md` 类型值非法（写的是 "update"，应为枚举值）
- ...

## ⚠️ 死链（{{N}} 条）

- `MEMORY.md` 引用 `memory/260415-09-xxx.md`，但文件不存在
- ...

## 📦 孤儿文件（{{N}} 个）

memory/ 中存在但 MEMORY.md 未引用：

- `memory/260418-22-xxx.md`
- ...

## 🔧 命名异常（{{N}} 个文件）

- `memory/2026-04-20-xxx.md`（应为 `260420-HH-xxx.md`）
- ...

## 🗂 疑似可合并（同天同功能，{{N}} 组）

- `260609-10-用户登录.md` + `260609-15-用户登录修复.md`（建议合并为一个文件 + 「补充」小节）
- ...

## 🧭 TASKS / ROADMAP 一致性（{{N}} 条）

- ⛔ WIP=1 违规：F03、F05 同时处于 doing
- ⛔ F02 已 done 但「证据」为空
- ⚠️ F04 处于 doing 但「进展」为空（中断后无法恢复现场）
- ⚠️ F01 已 done 但 memory/ 中找不到对应记录
- ⚠️ 完成进度计数不符：写的是 2 done / 3 已启动，实际 3 done / 4 已启动
- ⚠️ ROADMAP 阶段 1 status=done，但其 tasks 里 F02 仍是 doing（以 TASKS.md 为准修正看板）
- ⚠️ ROADMAP PHASES 引用了不存在的任务编号 F09
- ⚠️ 疑似绕过任务体系：`[abc1234]` 2026-06-10 feat: 新增导出功能（TASKS.md 中无对应条目，建议补登记）
- ...

---

## ✅ 检查通过

- memory 文件总数：{{N}}
- 30 天 commit 总数：{{M}}
- 已正确记录：{{K}}
- TASKS.md：{{N}} 条任务（{{x}} done / {{y}} doing / {{z}} todo / {{w}} blocked），一致性 {{通过 / N 条问题}}
- 健康度：{{良好 / 需关注 / 需要清理}}
```

如果所有清单都为空，输出简洁版：

```markdown
# memory 自检报告

✅ 一切正常。最近 30 天的 {{M}} 条提交都有对应记录或正确跳过。
memory 总数：{{N}}，无 frontmatter 异常、无死链、无孤儿文件。
TASKS.md / ROADMAP.html 一致性检查通过（WIP=1、done 有证据、计数无误、看板与任务无矛盾）。
```

---

## Step 7：等待用户指示

在报告末尾追加一段：

```
---

## 接下来做什么？

回复对应数字或描述：

1. **补记疑似遗漏** → 我会逐个询问细节后写入 memory（不会瞎编）
2. **修复 frontmatter** → 我会列出每个问题，逐个让你确认后修
3. **清理死链** → 移除 MEMORY.md 中指向不存在文件的引用
4. **处理孤儿文件** → 选择补到 MEMORY.md 大纲，或归档到 memory/archive/
5. **修正命名** → 重命名为标准格式
6. **合并同天重复记录** → 把同天同功能的多个文件合并为一个 + 「补充」小节，并修正 MEMORY.md 引用
7. **修复 TASKS / ROADMAP 不一致** → 逐条确认：补证据/进展要先问清事实，计数直接修正，看板矛盾以 TASKS.md 为准修正
8. **暂不处理** → 退出，下次再说
```

**关键约束**：

- 不要主动执行任何修改，只按用户回复执行
- 补记 memory 时，必须问清楚"做了什么、为什么、有什么影响"，不要根据 commit 信息自己脑补
- 修复或修改前简要列出 diff，让用户确认后再写

---

## 注意事项

- 本命令**只读 git / memory / TASKS.md / ROADMAP.html**，不会触及业务代码
- 即便发现严重问题（大量遗漏），也只是报告，不能擅自修改
- 如果 git 历史很短（项目刚初始化）或 memory 还很空，报告会很简单，这是正常的
- 该命令幂等，可以反复运行