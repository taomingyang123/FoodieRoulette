# MEMORY.md — 开发日志大纲

> AI Agent 每次开始工作时必须先读此文件，快速了解项目历史和当前状态。
> 详细内容见 memory/ 文件夹下对应的文件。

## 全局注意事项

- **无价格化**：全站坚决移除任何与价格相关的展示与表单字段，保持高端美食艺术的气息。
- **Saffron Hearth 视觉规范**：温暖橙色 `#FF9800`，所有卡片及容器均使用大圆角样式（`rounded-2xl` / `rounded-3xl` / `rounded-full`），背景采用 iOS 毛玻璃及 `backdrop-filter: blur(20px)` 效果。
- **深色模式 Bauhaus 风格**：切换到 DARK 主题时，背景色不能使用纯黑，而是采用 Bauhaus 风格的深灰色，确保高对比度和质感。
- **页面映射关系**：页面跳转必须准确对接 `init.md` 页面清单中确认的 12 个真实 Screen ID。
- **微信云开发约束**：关注云函数执行时间限制（通常 20 秒）和云数据库查询性能，复杂查询需优化索引。

## 开发记录

- **2026-06-16**：[260616-16-project-init.md](memory/260616-16-project-init.md) | 基于 init.md 完成项目初始化，确认微信小程序 + 云开发技术选型，设计 8 个核心数据库集合。
- **2026-06-16**：[260616-17-database-init.md](memory/260616-17-database-init.md) | 云数据库集合初始化，创建 initDatabase 云函数，自动创建 8 个核心集合。
- **2026-06-16**：[260616-18-dev-session.md](memory/260616-18-dev-session.md) | 开发会话：memory 自检、F01 完成、F02 首页 UI 实现。
- **2026-06-17**：[260617-01-homepage-redesign.md](memory/260617-01-homepage-redesign.md) | Figma 设计稿全面对齐：首页、今天吃什么、点菜、新增菜品、私人菜单 5 个页面重构 + F07 私人菜单功能实现（收藏云函数 + 收藏页面）+ ROADMAP.html 修复。Phase 1 MVP 全部完成。
- **2026-06-17**：[260617-02-phase2-content.md](memory/260617-02-phase2-content.md) | Phase 2 完成 + 个人中心 Figma 对齐：美食日记/点菜记录/数据分析（云函数 + 页面）+ 个人中心重构（头像卡片 + 分组菜单）+ 首页底部导航扩展为 4 项。Phase 2 全部完成。
- **2026-06-17**：[260617-03-phase3-social.md](memory/260617-03-phase3-social.md) | Phase 3 社交与组织：manageOrganizations + manageMembers 云函数、组织管理页面（列表/创建/邀请/详情）、邀请码加入机制。Phase 3 全部完成。
- **2026-06-17**：[260617-04-phase4-ux.md](memory/260617-04-phase4-ux.md) | Phase 4 体验优化：F12 深色模式（Bauhaus 风格，13 页面适配）、F13 交互动画（10+ 动画工具类）、F14 性能优化（懒加载、骨架屏）。项目 MVP 全部完成，14 个 F 任务 done。
- **2026-06-17**：[260617-05-global-tabbar.md](memory/260617-05-global-tabbar.md) | 全局公共底部导航重构：启用微信原生自定义 tabBar 并改为首页/我的双 Tab，将美食日记和点菜记录移回普通二级页面，移除各页面写死底栏，同步主题模式。
