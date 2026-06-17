---
日期: 2026-06-17 14:00
类型: 功能
影响: 高
涉及模块: [美食日记, 点菜记录, 数据分析, 个人中心, 首页]
---

# 2026-06-17 Phase 2 · 内容与记录 + 个人中心

## 做了什么

### 1. 美食日记功能

**新建云函数 `manageDiaries`：**
- `add` — 新增日记（写入 `gourmet_diaries`，更新 `user_profiles.diary_count`）
- `getList` — 获取日记列表（按日期倒序，分页）
- `getDetail` — 获取日记详情
- `delete` — 删除日记

**新建页面 `pages/diary`：**
- 日记卡片列表（图片 + 日期 + 餐型 + 笔记）
- 空状态引导
- FAB 按钮跳转到新增日记
- 触底加载更多

**新建页面 `pages/diary-add`：**
- 拍照/选图上传
- 餐型选择（早餐/午餐/晚餐/夜宵）
- 笔记输入
- 提交保存

### 2. 点菜记录功能

**新建云函数 `manageOrderRecords`：**
- `add` — 新增点菜记录（写入 `gourmet_order_records`）
- `getList` — 获取记录列表（联查菜品名称）
- `delete` — 删除记录

**修复 `order.js`：**
- `submitOrder` 改为调用 `manageOrderRecords`，正确写入 `gourmet_order_records` 集合

**新建页面 `pages/records`：**
- 记录卡片列表（日期 + 餐型 + 菜品名）
- 空状态引导 + 跳转到点菜页

### 3. 数据分析页面

**新建页面 `pages/analytics`：**
- 用户画像卡片（日记数/收藏数/关注数/粉丝数）
- 美食标签展示
- 口味偏好（基于标签统计的进度条）

### 4. 个人中心重构（Figma 对齐）

**重写 `pages/private-menu`：**
- 用户头像卡片（渐变边框 + 编辑按钮）
- 分组菜单列表（毛玻璃卡片）：
  - 我的数据 → analytics
  - 我的组织 → 开发中
  - 私人菜单 → 收藏功能
  - 点菜记录 → records
  - 美食日记 → diary
  - 设置 → 开发中
- 退出登录按钮（红色文字）
- 底部导航 HOME / PROFILE

### 5. 首页导航扩展

- 底部导航栏从 2 项扩展为 4 项：HOME / DIARY / RECORDS / PROFILE
- 新增 `goToDiary`、`goToRecords`、`goToAnalytics` 导航方法

## 文件清单

### 新建文件
- `cloudfunctions/manageDiaries/` — 日记云函数
- `cloudfunctions/manageOrderRecords/` — 点菜记录云函数
- `pages/diary/` — 日记列表页
- `pages/diary-add/` — 新增日记页
- `pages/records/` — 点菜记录页
- `pages/analytics/` — 数据分析页

### 修改文件
- `app.json` — 注册 4 个新页面
- `pages/order/order.js` — 修复 submitOrder 使用正确的云函数
- `pages/index/index.wxml` — 底部导航扩展为 4 项
- `pages/index/index.wxss` — 调整底部导航样式
- `pages/index/index.js` — 新增 3 个导航方法
- `pages/private-menu/*` — 完全重写为个人中心（Figma 对齐）

## 今日完整改动总结

共涉及 **15 个文件**（6 个新建云函数文件 + 8 个新建页面文件 + 多个修改文件）：

| 类别 | 文件 |
|------|------|
| 新建云函数 | manageDiaries, manageOrderRecords |
| 新建页面 | diary, diary-add, records, analytics |
| 重构页面 | private-menu（个人中心 Figma 对齐） |
| 修复 | order.js（submitOrder 云函数调用） |
| 扩展 | index（底部导航 4 项 + 3 个导航方法） |

## 下一步

- 在微信开发者工具中验证所有功能
- Phase 3 · 社交与组织（组织管理、邀请机制、多组织切换）
