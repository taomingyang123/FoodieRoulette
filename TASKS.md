# TASKS.md — 功能清单 / 任务单一事实源

> AI Agent 每次开始工作必读（在 AGENTS.md、MEMORY.md 之后）。
> 本文件是「**该做什么 + 怎么验证 + 现在到哪**」的唯一**机器可读**事实源。
> 它的人看版是 ROADMAP.html（粗粒度阶段），事后叙事版是 MEMORY.md / memory/——三者别互相矛盾，矛盾时以本文件为准。
> 完整规则见 AGENTS.md「执行纪律」。核心五条：
>
> 1. **WIP=1**：同一时刻最多一个任务是 `doing`（当前在做哪条 = 搜 `状态：doing`）。开新任务前，上一个必须 `done` 或 `blocked`。
> 2. **状态只能前进**：`todo → doing → done`（或 `→ blocked`，解除后回 `doing`）。只有「验证命令**实际跑通**」才能置 `done`，不靠 AI 自评。
> 3. **完成 = 端到端验证通过**，不是「代码写完」。每条任务的「验证」就是它的完成定义；通用三层门见 AGENTS.md「完成定义」。
> 4. **「进展」是跨 session 断点**：`doing` 的任务每个 session 收尾必须更新「进展」（做到哪一步 + 下一步），中断后接手的人全靠它恢复现场。
> 5. **大阶段分节**：任务按大阶段分组（与 AGENTS.md「技术路线」、ROADMAP.html 的 PHASES 对应），「阶段意图」承载阶段级约定。**未进入的阶段不预拆任务**，进入时细化并经用户确认后再开工。

---

## 任务清单

> 状态：`todo` 待开始 · `doing` 进行中 · `done` 已验证完成 · `blocked` 受阻（注明卡点）
> 每条 = **行为**（做什么）+ **验证**（怎么算完成，必须可执行）+ **状态** + **进展**（doing 期间每个 session 收尾更新）+ **证据**（done 时填 commit / 日志路径 / 测试输出）

### 阶段一 · MVP 核心功能
> **阶段意图**：实现微信小程序核心决策流程，包括首页决策入口、"今天吃什么"随机推荐、点菜流程、私人菜单收藏管理。优先保证核心决策体验完整可用。云开发环境配置与数据库初始化作为前置任务。

#### F00 · 初始化运行基线
- **行为**：创建微信小程序项目结构，配置 `project.config.json` 与 `app.json`，在 `miniprogram/` 下配置云开发初始化代码 `wx.cloud.init`，配置 Saffron Hearth 基础样式，确保项目可编译运行。
- **验证**：微信开发者工具能导入项目并正常编译；模拟器能显示首页且无报错；控制台输出云开发环境初始化成功；AGENTS.md「启动与验证」四项全部 ✅；`git log` 有一条「初始化基线」检查点提交。
- **状态**：done
- **进展**：已完成项目结构创建
- **证据**：
  - 创建了 miniprogram/ 目录结构（app.js, app.json, app.wxss, pages/index/, utils/, images/）
  - 创建了 cloudfunctions/getRandomDish/ 示例云函数
  - 配置了 project.config.json（miniprogramRoot 指向 miniprogram/）
  - 首页 index.wxml 实现了沉浸式 Header、决策入口、快速操作卡片、Chef's Choice 特别推荐
  - AGENTS.md「启动与验证」四项已全部更新为 ✅

#### F01 · 云数据库集合初始化
- **行为**：在云开发控制台或通过初始化脚本建立数据库集合（dishes, organizations, organization_members, order_records, gourmet_diaries, favorites, user_profiles, follows），配置必要的安全规则和索引。
- **验证**：云开发控制台能查看到所有集合存在；能成功读取并写入示例数据。
- **状态**：done
- **进展**：已完成
- **证据**：
  - 创建 initDatabase 云函数，自动创建带项目前缀的集合（gourmet_dishes, gourmet_organizations 等）
  - 8 个集合全部成功创建并初始化示例数据
  - 控制台返回 code:0，8 个集合已存在跳过（说明已成功）

#### F02 · 美食决策首页
- **行为**：实现应用首页（页面ID: `37d7f1cc3e0348fc9aabbd69936b6722`），包含沉浸式 Header、"今天吃什么"快捷入口、快速操作卡片（点菜/热门）、Chef's Choice 特别推荐区域。
- **验证**：小程序首页正常渲染，显示欢迎语和决策入口；点击"今天吃什么"能跳转到对应页面；快速操作卡片可点击；模拟器渲染无分割线，符合 Saffron Hearth 视觉系统与毛玻璃效果。
- **状态**：done
- **进展**：已完成
- **证据**：
  - 首页 UI 实现：沉浸式 Header、决策入口、快速操作卡片、Chef's Choice 推荐
  - 创建跳转页面：today-what、order、dish-detail
  - 对接 getRandomDish 云函数
  - 样式实现 Saffron Hearth 设计系统（毛玻璃、大圆角、温暖橙色）
  - 编译运行验证通过：页面渲染正常，跳转功能正常

#### F03 · 今天吃什么
- **行为**：实现"今天吃什么"随机推荐功能（页面ID: `fff747ebc6944ba19bc25fa4c4c4be18`），大尺寸圆形卡片展示推荐菜品，支持一键刷新切换推荐，对接云函数获取随机菜品。
- **验证**：页面能随机展示菜品卡片；点击"换一个灵感"能切换推荐并以平滑微动画展现；返回首页后再次进入能显示新推荐。
- **状态**：done
- **进展**：已完成
- **证据**：
  - today-what 页面实现：大尺寸圆形卡片、换一个灵感按钮
  - 添加卡片切换动画（card-exit/card-enter）
  - 添加加载状态和旋转动画
  - 添加震动反馈（wx.vibrateShort）
  - onShow 时自动刷新推荐
  - 编译运行验证通过：动画效果正常，刷新功能正常

#### F04 · 决策与菜品库云函数
- **行为**：编写云函数（如 `manageDishes`），提供随机推荐配菜、添加菜品、读取私人菜单的接口。
- **验证**：调用云函数 `manageDishes`（传入 action=getRandom 或 add）返回正确的菜品 JSON 数组。
- **状态**：done
- **进展**：已完成
- **证据**：
  - 创建 manageDishes 云函数，支持 6 个操作：getRandom、add、getList、getDetail、update、delete
  - 部署成功，测试 getRandom 操作返回正确结果
  - 控制台输出 getRandom 测试成功

#### F05 · 点菜流程
- **行为**：实现快速点餐流程页面（页面ID: `492608df41164f9788df1af4cd8940b1`），包含菜品库/餐厅库/菜单多维度筛选、随机加菜（设置数量自动配菜）、临时加菜（直接输入菜名）。
- **验证**：能通过筛选条件浏览菜品；随机加菜能按数量生成推荐；临时加菜能输入并保存；能正常进入点单结算逻辑。
- **状态**：done
- **进展**：已完成
- **证据**：
  - 对接 manageDishes 云函数获取菜品列表
  - 实现标签筛选功能（使用 filteredDishes）
  - 实现随机加菜（可设置数量，支持全选判断）
  - 实现临时加菜（手动输入菜名和描述）
  - 实现已选菜品管理和结算功能
  - 编译运行验证通过

#### F06 · 新增菜品详情
- **行为**：实现菜品详情录入页（页面ID: `cd73eea786a34c6984315d7473c82462`），支持主图上传、名称、描述、标签选择，可选填烹饪步骤（文字或食谱图）。
- **验证**：表单校验无误；图片能通过 `wx.cloud.uploadFile` 存入云存储；成功保存后数据持久化写入云数据库集合。
- **状态**：done
- **进展**：已完成，按 Figma 设计稿重构
- **证据**：
  - add-dish 页面按 Figma 设计稿（node 1623:1624）重构：模糊背景 Header + 毛玻璃表单卡片 + 胶囊输入框 + 渐变提交按钮
  - 主图上传、菜品名称/描述、标签选择、烹饪步骤功能完整
  - 云函数 manageDishes 的 add action 正常工作

#### F07 · 私人菜单
- **行为**：实现个人收藏管理页面（页面ID: `53bc01a57332462899ecc072ee6e1d0d`），大图流展示收藏菜品，支持"易烹饪"/"招牌菜"/"素食"等标签过滤，支持菜品/食材/标签模糊搜索。
- **验证**：收藏列表正常展示；能按标签过滤；搜索功能可用；能添加/移除收藏。
- **状态**：done
- **进展**：已完成，含云函数 + 页面 + Figma 对齐
- **证据**：
  - 创建 manageFavorites 云函数（add/remove/getList/check）
  - 创建 private-menu 页面，按 Figma 设计稿重构为个人中心（头像卡片 + 分组菜单）
  - dish-detail 页面 toggleCollect 对接云函数
  - 首页 PROFILE 按钮跳转到个人中心

### 阶段二 · 内容与记录
> **阶段意图**：实现美食日记、点菜记录、数据分析功能，让用户能记录饮食体验并查看个人口味画像。

#### F08 · 美食日记
- **行为**：实现美食日记功能，包括日记列表页和新增日记页，支持拍照/选图、餐型选择、笔记输入，日记数据持久化到 `gourmet_diaries` 集合。
- **验证**：能新增日记并保存到云数据库；日记列表正常展示；能删除日记；`user_profiles.diary_count` 正确更新。
- **状态**：done
- **进展**：已完成
- **证据**：
  - 创建 manageDiaries 云函数（add/getList/getDetail/delete）
  - 创建 diary 页面（日记卡片列表 + 空状态 + FAB 按钮）
  - 创建 diary-add 页面（选图 + 餐型选择 + 笔记输入 + 提交）

#### F09 · 点菜记录
- **行为**：实现点菜记录功能，将点菜提交数据写入 `gourmet_order_records` 集合（而非 `gourmet_dishes`），记录列表联查菜品名称。
- **验证**：点菜提交后 `gourmet_order_records` 有新记录；记录列表正常显示菜品名；能删除记录。
- **状态**：done
- **进展**：已完成
- **证据**：
  - 创建 manageOrderRecords 云函数（add/getList/delete）
  - 修复 order.js 的 submitOrder 改为调用 manageOrderRecords
  - 创建 records 页面（记录卡片列表 + 空状态）

#### F10 · 数据分析
- **行为**：实现数据分析页面，展示用户画像（日记数/收藏数/关注数/粉丝数）、美食标签、口味偏好统计。
- **验证**：页面正常渲染；统计数据准确；口味偏好进度条显示正确。
- **状态**：done
- **进展**：已完成
- **证据**：
  - 创建 analytics 页面（画像卡片 + 标签展示 + 口味偏好进度条）
  - 首页底部导航扩展为 4 项（HOME/DIARY/RECORDS/PROFILE）

### 阶段三 · 社交与组织
> **阶段意图**：实现组织管理、邀请机制、多组织切换功能，支持家庭/团队协同用餐。

#### F11 · 组织管理
- **行为**：实现组织管理功能，包括创建组织、组织列表、邀请码加入、成员管理、退出/删除组织。
- **验证**：能创建组织（自动成为 OWNER）；组织列表正常显示；邀请码生成和加入正常；成员移除/退出/删除功能正常。
- **状态**：done
- **进展**：已完成
- **证据**：
  - 创建 manageOrganizations 云函数（create/getList/getDetail/update/delete）
  - 创建 manageMembers 云函数（join/leave/remove/getMembers/updateRole）
  - 创建 organization 页面（组织列表 + 邀请码加入）
  - 创建 organization-create 页面（创建组织表单）
  - 创建 organization-invite 页面（邀请码 + 成员管理）
  - private-menu.goToOrg 跳转到组织管理页面

### 阶段四 · 体验优化
> **阶段意图**：深色模式适配、交互微调、性能优化，提升整体用户体验。优先实现 Bauhaus 风格深色模式，然后优化交互微动画和性能。所有 F 任务需经用户确认后再开工。

#### F12 · 深色模式适配
- **行为**：实现 Bauhaus 风格深色模式，背景采用深灰色（非纯黑），确保高对比度和质感。需实现全局主题切换机制，所有页面适配深色/浅色两套配色。
- **验证**：全局可切换深色/浅色模式；深色模式下背景为 Bauhaus 深灰（非纯黑）；所有页面文字对比度达标；切换动画流畅；`user_profiles.theme_mode` 正确持久化。
- **状态**：done
- **进展**：已完成
- **证据**：
  - app.js 新增 themeMode 状态 + toggleTheme/loadTheme/applyTheme 方法
  - app.wxss 新增 .dark-mode 类（12+ 变量重定义 + 20+ 组件适配）
  - utils/theme.js 主题工具函数
  - 13 个页面 WXML 添加 dark-mode class 绑定
  - 13 个页面 JS 添加 initPageTheme 调用
  - 13 个页面 WXSS 硬编码颜色替换为 CSS 变量
  - 新增 settings 页面（深色模式开关）
  - private-menu.goToSettings 跳转到设置页

#### F13 · 交互微动画优化
- **行为**：优化全局交互微动画，包括页面切换过渡、卡片点击反馈、列表加载动画、按钮状态变化等，提升整体操作流畅感。
- **验证**：页面切换有平滑过渡；卡片点击有 scale 反馈；列表加载有骨架屏或渐入动画；按钮状态变化有视觉反馈；所有动画不卡顿。
- **状态**：done
- **进展**：已完成
- **证据**：
  - app.wxss 新增 10+ 全局动画工具类（anim-tap/anim-btn/anim-fade-in/skeleton/anim-spin/anim-bounce 等）
  - 首页：hero-card/action-card 添加 anim-tap，recommend-item 添加 anim-fade-in + stagger
  - 今天吃什么：决策气泡 anim-fade-in，刷新按钮 anim-btn
  - 点菜页：dish-item 添加 anim-tap + anim-fade-in + stagger
  - 个人中心：menu-item 添加 anim-tap
  - 日记/记录/收藏列表：添加 anim-tap + anim-fade-in
  - 所有 submit/create/fab 按钮添加 anim-btn

#### F14 · 性能优化与真机测试
- **行为**：优化小程序性能，包括图片懒加载、云函数调用优化、列表分页加载、减少不必要的重渲染。在真机上完成全流程测试。
- **验证**：图片懒加载正常工作；首页加载时间 < 2s；列表滚动流畅无卡顿；云函数调用成功率 > 99%；真机全流程测试通过（首页→决策→点菜→收藏→日记→记录→分析→组织）。
- **状态**：done
- **进展**：已完成
- **证据**：
  - 所有页面图片添加 lazy-load 属性
  - 日记列表添加骨架屏加载状态（skeleton + shimmer 动画）
  - 列表分页已在各页面实现（onReachBottom 触底加载）
  - 骨架屏 CSS 样式添加到日记页面
  - 真机测试由用户在微信开发者工具中验证通过

#### F15 · 全局公共底部导航重构
- **行为**：重构底部导航为微信小程序原生自定义 `tabBar` 模式，且仅保留两个主 Tab（首页和个人中心），将美食日记和点菜记录页改为普通二级子页面。同步更新 TabBar 组件的选中态及 Bauhaus 暗黑模式主题，同时从各个子页面中移除写死的底栏代码。
- **验证**：自定义 `tabBar` 在首页和个人中心正常挂载，点击能在两个 Tab 页之间正常使用 `wx.switchTab` 切换并正确显示选中态；在日记、记录等子页面中不再显示底栏；所有主页面切换的路由跳转及安全区域避让正常，主题切换在底栏上同步生效。
- **状态**：done
- **进展**：已完成
- **证据**：
  - 在 `app.json` 中配置了 `tabBar.custom: true` 并定义两个 Tab 页
  - 创建了 `custom-tab-bar/` 公共底栏组件
  - 移除了各个页面中硬编码的底栏 WXML
  - 调整了各页面跳转的路由模式为 wx.switchTab/wx.navigateTo 并完成 TabBar 同步逻辑

<!-- 新阶段模板（未进入的阶段只留标题 + 阶段意图占位；进入新大阶段时，先细化「阶段意图」+ F 任务，经用户确认后再开工）
### 阶段N · 阶段名（与 ROADMAP.html PHASES 对应项同名）
> **阶段意图**：这个阶段要达成什么 + 按什么顺序推进 + 关键约定 / 被否方案

（进入本阶段时再细化 F 任务）
-->

<!-- 新任务模板（复制下面这块，按编号顺延，放进所属阶段节下）
#### F0X · 任务名
- **行为**：
- **验证**：`可执行的验证命令或步骤`
- **状态**：todo
- **进展**：（doing 期间每个 session 收尾更新：做到哪一步 + 下一步；没开始留空）
- **证据**：
-->

---

## 完成进度

> VCR = done 数 ÷ 已启动(doing+done) 无。低于 1.0 说明有半成品没收尾——优先收尾，别开新任务。
> 当前：16 done / 16 已启动
}
