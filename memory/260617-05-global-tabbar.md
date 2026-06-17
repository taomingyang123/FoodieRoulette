---
日期: 2026-06-17 17:15
类型: 重构
影响: 高
涉及模块: [自定义底栏, 路由系统]
---

# 2026-06-17 全局公共底部导航重构 (双 Tab 化)

## 做了什么

针对原先底部导航栏硬编码在各个页面、且在日记和记录等页面中显示不一致的问题，进行了全局自定义 `tabBar` 重构。根据最新要求，将底部导航栏限制为 2 个 Tab：**HOME (首页)** 和 **PROFILE (我的)**，美食日记和点菜记录回归为二级子页面。

### 1. 启用自定义 tabBar 配置
- `miniprogram/app.json`: 配置了 `tabBar.custom: true`，并在 `list` 中只声明了首页 `pages/index/index` 和个人中心 `pages/private-menu/private-menu`。

### 2. 实现 custom-tab-bar 组件
- 在 `miniprogram/custom-tab-bar/` 下创建了微信官方规范的自定义 TabBar。
- `index.js`: 设置 `options: { addGlobalClass: true }` 以继承全局样式与变量，在 `data.list` 中仅保留 HOME 和 PROFILE 选项，添加 `switchTab` 切换逻辑。
- `index.wxml`: 采用 Saffron Hearth 毛玻璃设计布局，支持主题激活样式 `.nav-pill`，并绑定当前选中的状态及主题类 `themeMode`。
- `index.wxss`: 复刻并优化毛玻璃背景、圆角及 Bauhaus 暗黑模式下的阴影与文字对比度。

### 3. 重构各页面路由与状态同步
- **移除硬编码底栏**：删除了 `index.wxml`、`diary.wxml`、`records.wxml`、`private-menu.wxml`、`today-what.wxml`、`add-dish.wxml` 中写死的底部导航 WXML。
- **改用 wx.switchTab**：修改了 `index.js` 和 `private-menu.js` 内部跳转到 `index` 和 `private-menu` 的方法为 `wx.switchTab`。
- **改回 wx.navigateTo**：将前往非 Tab 页（美食日记、点菜记录）的跳转路由改回 `wx.navigateTo`。
- **TabBar 状态与主题同步**：在 `index.js` 和 `private-menu.js` 的 `onShow` 生命周期里添加 `this.getTabBar().setData({ selected, themeMode })` 同步逻辑，确保底栏在切换页面及改变主题模式（浅色/暗黑）时可以实时同步。
- **清理非 Tab 页逻辑**：清除了 `diary.js` 和 `records.js` 里的 TabBar 状态调用。

## 文件清单

### 新建文件
- `miniprogram/custom-tab-bar/index.json`
- `miniprogram/custom-tab-bar/index.js`
- `miniprogram/custom-tab-bar/index.wxml`
- `miniprogram/custom-tab-bar/index.wxss`

### 修改文件
- `miniprogram/app.json` — 启用 custom tabBar 声明
- `miniprogram/pages/index/index.wxml` — 移除硬编码底栏
- `miniprogram/pages/index/index.js` — 改变为 switchTab/navigateTo 路由 + 注入 getTabBar 数据
- `miniprogram/pages/private-menu/private-menu.wxml` — 移除硬编码底栏
- `miniprogram/pages/private-menu/private-menu.js` — 路由重写 + getTabBar selected: 1 同步
- `miniprogram/pages/diary/diary.wxml` — 移除硬编码底栏
- `miniprogram/pages/diary/diary.js` — 移除 TabBar 更新逻辑，goToHome 调整为 switchTab
- `miniprogram/pages/records/records.wxml` — 移除硬编码底栏
- `miniprogram/pages/records/records.js` — 移除 TabBar 更新逻辑，goToHome 调整为 switchTab
- `miniprogram/pages/today-what/today-what.wxml` — 移除硬编码底栏
- `miniprogram/pages/add-dish/add-dish.wxml` — 移除硬编码底栏
- `miniprogram/pages/analytics/analytics.wxml` — 移除硬编码底栏
- `miniprogram/pages/analytics/analytics.js` — 路由更新为 switchTab

