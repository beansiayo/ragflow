# custom 定制清单

本清单记录合并官方代码后仍须成立的行为。新增功能依次编号，编号永久保留。停用时记录原因、日期和替代方案。

每次开发在同一 PR 更新受影响的条目。只改测试、工具或重构且没有新增行为时，可在相关条目的验证记录中说明。同步官方代码时逐项核对，结果写入[同步历史](docs/custom/sync-history.md)。

## C000 · 定制保留与同步检查（启用）

- 目的：让维护者在同步官方版本时能找出定制、验证结果并追溯决策。
- 涉及路径：`AGENTS.md`、`CUSTOMIZATIONS.md`、`docs/custom/`、`tools/scripts/check-custom.sh`、`tools/scripts/test-check-custom.sh`、`.github/workflows/custom.yml`。
- 必须保留：开发变更有清单记录，官方同步有逐项验证记录。对 custom 的 PR 运行检查。
- 合并策略：保留官方新增的开发规则，同时保留本分支的定制维护规则。检查工作流触发条件和文件路径是否仍然有效。
- 验证：运行 `bash tools/scripts/test-check-custom.sh`，确认缺少清单的代码变更和缺少历史的同步会失败。
- 追溯：运行 `git log --oneline -- CUSTOMIZATIONS.md` 查看引入和修改本清单的提交。

## C001 · 精简主侧栏底部（启用）

- 目的：移除问号按钮和独立的折叠行。
- 涉及路径：`web/src/layouts/components/app-sidebar/user-footer.tsx` 及同目录的 `user-footer.test.tsx`。
- 必须保留：头像菜单与邀请通知可用。主侧栏展开入口移至顶部，头像菜单不再提供此操作。
- 合并策略：保留上游账户功能与企业扩展，避免恢复底部两个按钮。
- 验证：在 web 目录运行 `npx jest --runInBand src/layouts/components/app-sidebar/user-footer.test.tsx`，检查两种状态下的按钮及头像菜单。
- 追溯：`git log --oneline -- web/src/layouts/components/app-sidebar/user-footer.tsx`。

## C002 · 主侧栏品牌名称与折叠按钮（启用）

- 目的：在左上角图标右侧显示 RAGFlow 和主侧栏折叠按钮。
- 涉及路径：`web/src/layouts/components/app-sidebar/index.tsx` 和同目录的 `index.test.tsx`。
- 必须保留：宽屏展开时以 22px 显示 RAGFlow，收起时和窄屏隐藏名称。企业版租户切换器优先。中大屏收起后，悬停或键盘聚焦 Logo 显示展开按钮。两栏均收起时可分别展开。
- 合并策略：沿用上游图标和租户切换入口，保留空位中的品牌名称。
- 验证：在 web 目录运行 `npx jest --runInBand src/layouts/components/app-sidebar/index.test.tsx`，核对主侧栏折叠、Logo 展开和二级侧栏独立操作。
- 追溯：`git log --oneline -- web/src/layouts/components/app-sidebar/index.tsx`。

## C003 · 首页快捷创建、最近使用和任务动态（启用）

- 目的：移除首页欢迎语、宣传横幅和模板区，保留各模块原有模板入口。
- 涉及路径：`web/src/pages/home/`、`web/src/pages/files/index.tsx`、`web/src/interfaces/request/knowledge.ts`、`web/src/locales/{zh,en}.ts`。
- 必须保留：快捷创建沿用各模块的弹窗与权限，文件库消费一次上传参数。快捷入口显示独立边框，最近使用标注类型并完整显示到秒，窄屏可换行。任务动态按知识库更新时间倒序，分批取回并在一个列表中显示全部可见知识库。首页固定在可视区域内，最近使用单行横向滚动，支持普通鼠标滚轮。任务列标题固定在纵向滚动区外，只有数据行上下滚动。各滚动条静止时隐藏。首页卡片与任务列表统一使用主题底色、细边框和蓝灰色强调。列表外框覆盖表头和数据行，保留行间分隔线，不补空行。自定义头像保持原样。显示文档解析状态计数，突出非零的处理中、失败和完成数量，可刷新和打开日志。
- 合并策略：保留上游路由、企业扩展和桌面版限制。核对知识库列表的 include_parsing_status 字段和日志路径，不恢复首页宣传和模板区。
- 验证：在 web 目录运行 `npx jest --runInBand src/pages/home/index.test.tsx src/pages/home/recents.test.tsx src/pages/files/`，检查四个快捷入口、类型、任务跨页合并、表头及重试。手动检查上传弹窗关闭后刷新不会再次打开。
- 追溯：`git log --oneline -- web/src/pages/home/ web/src/pages/files/index.tsx`。

## C004 · 知识、应用与编排导航（启用）

- 目的：将智能体和聊天、搜索归入应用，集中管理知识提取与数据处理流程。
- 涉及路径：`web/src/locales/zh.ts`、`web/src/constants/flow-type.tsx`、`web/src/layouts/components/{app-sidebar/navigation.ts,nav-group-tabs.tsx}`、`web/src/pages/agents/` 及相关测试。
- 必须保留：简体中文主导航显示「知识」「应用」「编排」「文件」。文件入口沿用文件列表标题，二级侧栏保留「文件库」。应用依次显示「聊天」「搜索」「智能体」，编排只显示「知识提取」「数据处理」。桌面版隐藏智能体。首页快捷创建和原有智能体链接打开应用，数据处理编辑页仍归编排。模板分类保留「智能体工作流」。
- 合并策略：保留上游创建、模板和权限逻辑。列表按 `canvas_category`、编辑页按 `category` 选择导航，分类解析与列表共用。若路由或翻译键调整，同步核对菜单选中状态和返回路径。
- 验证：在 web 目录运行 `npx jest --runInBand src/layouts/nav-group-layout.test.tsx src/layouts/components/app-sidebar/navigation.test.ts src/pages/agents/index.test.tsx src/pages/agents/agent-templates.test.tsx src/pages/agent/sidebar/index.test.tsx src/pages/home/index.test.tsx`，检查应用与编排的标签、创建入口和编辑返回。在 `/files` 核对主导航「文件」和二级侧栏「文件库」。
- 追溯：`git log --oneline -- web/src/locales/zh.ts web/src/layouts/components/app-sidebar/navigation.ts web/src/pages/agents/`。

## C005 · 团队页双标签（启用）

- 目的：团队页与应用页共用标题和标签栏，每次只展示一个列表。
- 涉及路径：`web/src/pages/user-setting/setting-team/index.tsx` 及同目录测试、`web/src/layouts/` 的分组导航、`web/src/routes-base.tsx`、`web/src/routes.tsx`、`web/__mocks__/routes.js`。
- 必须保留：侧栏「团队」打开「团队成员」，只有此标签展示「邀请成员」。切换到「加入的团队」可处理邀请和退出团队。两个标签在切换时各自保留搜索词，邀请通知经 `/user-setting/team` 进入 `/team/joined`。
- 合并策略：沿用上游团队表格、邀请弹窗和企业扩展。共用列表布局，匹配子路径时优先选中更具体的标签。
- 验证：在 web 目录运行 `npx jest --runInBand src/pages/user-setting/setting-team/ src/layouts/nav-group-layout.test.tsx src/layouts/components/app-sidebar/navigation.test.ts src/layouts/components/bell-button.test.tsx`，检查默认标签、搜索切换、邀请入口及通知跳转。
- 追溯：`git log --oneline -- web/src/pages/user-setting/setting-team/index.tsx web/src/layouts/components/app-sidebar/navigation.ts web/src/routes.tsx`。

## C006 · 集成页紧凑标题栏（启用）

- 目的：减少数据源、聊天渠道和 MCP 服务器页顶部的重复说明和留白。
- 涉及路径：`web/src/pages/user-setting/{data-source,chat-channel,mcp,components/user-setting-header}/index.tsx`。
- 必须保留：三页只显示主标题，标题栏上下内边距为 12px，左右为 20px。MCP 工具栏与标题垂直居中，空间不足时换行。正文提示、可用渠道说明及操作权限保持不变。
- 合并策略：保留上游工具栏操作及企业扩展。若页头组件合并，核对三个页面的间距和正文滚动区域。
- 验证：在 web 目录运行 `npx jest --runInBand src/pages/user-setting/mcp/ src/pages/user-setting/chat-channel/ src/pages/user-setting/data-source/ src/pages/user-setting/index.test.tsx`。宽屏检查标题栏高度约 56px，窄屏检查搜索与操作按钮不重叠。
- 追溯：`git log --oneline -- web/src/pages/user-setting/{data-source,chat-channel,mcp,components/user-setting-header}/index.tsx`。

<!-- 新增时复制以下条目并填写实际内容
## C001 · 功能名称（启用）

- 目的：
- 涉及路径：列出入口、依赖、配置、迁移和回归测试
- 必须保留：可观察的输入、输出和边界条件
- 合并策略：哪些行为必须保留，哪些可采用官方实现
- 验证：测试命令、预期结果和必要的人工检查
- 追溯：关联 PR、提交或可定位的 git log 命令
-->
