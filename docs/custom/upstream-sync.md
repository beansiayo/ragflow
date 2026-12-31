# 同步官方 main 到 custom

`upstream` 指向 infiniflow/ragflow，`origin` 指向 beansiayo/ragflow。main 只快进，custom 通过 PR 接收同步。开发分支使用 feat/* 或 fix/*，sync/* 专用于官方同步。

## 1. 确认范围

先确认工作区干净，阅读[定制清单](../../CUSTOMIZATIONS.md)和[上次记录](sync-history.md)。逐步执行，命令失败时先查明原因。

```bash
git status --short
git fetch origin
git fetch upstream main
git switch main
git merge --ff-only origin/main
git merge --ff-only upstream/main
git push origin main
git switch custom
git pull --ff-only origin custom
git rev-parse HEAD upstream/main
git diff --name-status HEAD...upstream/main
```

若 `git merge-base --is-ancestor upstream/main HEAD` 返回 0，说明已包含该版本，结束即可。对照清单查找重叠路径、调用方和依赖变化。

## 2. 合并与核对

```bash
git switch -c "sync/upstream-$(date +%Y%m%d)-$(git rev-parse --short upstream/main)"
git merge --no-ff --no-commit upstream/main
```

逐个解决冲突，用 `git add -- <路径>` 暂存。检查 `git diff --cached`，包括 rerere 复用的结果。需要取消未完成的合并时使用 `git merge --abort`。

即使没有冲突，也要逐项验证所有启用的定制。检查权限、配置、接口和数据库迁移。运行清单中的回归测试及仓库要求的相关测试。把实际结果写入同步历史，行为或路径有变化时同步更新清单。

```bash
git add docs/custom/sync-history.md CUSTOMIZATIONS.md
git diff --cached --check
git commit -m "Merge upstream/main into custom and record verification"
bash tools/scripts/check-custom.sh origin/custom HEAD
git push -u origin HEAD
```

## 3. 合入

在 beansiayo/ragflow 发起目标为 custom 的 PR，附上验证结果。使用 **Create a merge commit** 保留官方提交历史。合入后执行 `git fetch origin`，再用 `git merge-base --is-ancestor <本次官方SHA> origin/custom` 确认返回 0。

## 检查范围

对 custom 的 PR 使用分支共同祖先与 PR 头提交比较。普通分支改动代码、配置或测试时须更新清单。仅修改 Markdown 文档可豁免，AGENTS.md 除外。sync/* 分支须追加同步历史。检查只核对文件和记录，业务行为仍需逐项测试。直接推送不会经过 PR 检查。
