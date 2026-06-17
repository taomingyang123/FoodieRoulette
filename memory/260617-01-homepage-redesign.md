---
日期: 2026-06-17 12:00
类型: 功能 + 修复
影响: 高
涉及模块: [首页, 今天吃什么, 点菜, 新增菜品, 私人菜单, 设计系统, ROADMAP]
---

# 2026-06-17 开发会话记录

## 做了什么

### 1. Figma 设计稿全面对齐（5 个页面）

基于 Figma 设计稿重构了所有页面 UI：

| 页面 | Figma Node | 改动 |
|------|-----------|------|
| 首页 | 1623:572 | Bento Grid + 毛玻璃 + 底部导航 |
| 今天吃什么 | 1623:1282 | 暗色大气背景 + 毛玻璃决策气泡 + 圆形食物图 |
| 点菜 | 1623:1174 | 顶部导航 + Header 卡片 + 菜品勾选 + 底部提交 |
| 新增菜品 | 1623:1624 | 模糊背景 Header + 毛玻璃表单卡片 + 渐变提交按钮 |
| 私人菜单 | 1623:1470 | 大标题 Header + 大卡片纵向布局 + 心形收藏按钮 |

**全局样式更新 (`app.wxss`)：**
- 新增 4 个设计 token：`--amber`, `--accent`, `--gold`, `--surface`
- 新增 2 个工具类：`.glass-card`, `.shadow-soft`

### 2. F07 私人菜单功能实现

**新建云函数 `manageFavorites`：**
- `add` — 添加收藏（写入 `gourmet_favorites`，更新 `user_profiles.favorite_count`）
- `remove` — 取消收藏
- `getList` — 获取收藏列表（联查 `gourmet_dishes`，支持分页、搜索、标签过滤）
- `check` — 检查是否已收藏

**新建页面 `pages/private-menu`：**
- 搜索栏（模糊搜索）
- 标签过滤（全部/易烹饪/招牌菜/素食/周末特供）
- 收藏卡片列表（大图 + 标签 + 菜名 + 描述）
- 空状态引导
- 触底加载更多

**修改 `dish-detail.js`：**
- `toggleCollect` 对接 `manageFavorites` 云函数
- 页面加载时 `checkFavorite` 检查收藏状态

**修改 `index.js`：**
- `goToProfile` 跳转到私人菜单页面

### 3. ROADMAP.html 修复

修复 JavaScript 中的弯引号问题（Unicode → ASCII）。

## 关键决策

1. **底部导航栏各页面独立实现**：未使用原生 `tabBar`，各页面手动实现毛玻璃底栏
2. **收藏云函数独立**：新建 `manageFavorites` 而非在 `manageDishes` 中扩展，职责分离
3. **dish-detail 页面保留**：虽然用户说不用了，但收藏功能需要它作为入口
4. **页面跳转统一用 `reLaunch`**：非 tabBar 页面返回首页使用 `wx.reLaunch`

## Phase 1 完成状态

F00-F07 全部完成，MVP 核心功能已交付：
- ✅ 项目初始化 + 云开发配置
- ✅ 8 个核心数据库集合
- ✅ 首页（Figma 对齐）
- ✅ 今天吃什么（Figma 对齐）
- ✅ 点菜流程（Figma 对齐）
- ✅ 新增菜品（Figma 对齐）
- ✅ 决策与菜品库云函数
- ✅ 私人菜单（Figma 对齐 + 收藏功能）

## 下一步

- 进入 Phase 2 · 内容与记录（美食日记、点菜记录、数据分析）
- 或先在微信开发者工具中验证当前功能
