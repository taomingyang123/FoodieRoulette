---
日期: 2026-06-17 15:00
类型: 功能
影响: 高
涉及模块: [组织管理, 邀请机制, 成员管理]
---

# 2026-06-17 Phase 3 · 社交与组织

## 做了什么

### 1. 组织管理云函数 `manageOrganizations`

支持 5 个 action：
- `create` — 创建组织 + 自动添加创建者为 OWNER
- `getList` — 获取用户所属组织列表
- `getDetail` — 获取组织详情（含成员列表）
- `update` — 更新组织信息
- `delete` — 删除组织（仅 OWNER 可操作）

### 2. 成员管理云函数 `manageMembers`

支持 5 个 action：
- `join` — 通过邀请码加入组织
- `leave` — 退出组织（OWNER 不能退出）
- `remove` — 移除成员（仅 OWNER 可操作）
- `getMembers` — 获取组织成员列表
- `updateRole` — 更新成员角色

### 3. 组织管理页面

**`pages/organization`（组织列表）：**
- 通过邀请码加入
- 组织列表（头像 + 名称 + 角色）
- 创建新组织入口

**`pages/organization-create`（创建组织）：**
- 组织名称输入
- 描述输入
- 提交创建

**`pages/organization-invite`（组织详情/邀请）：**
- 邀请码展示 + 复制
- 成员列表（可移除）
- 退出组织（非 OWNER）
- 删除组织（OWNER）

### 4. 个人中心集成

- `private-menu.js` 的 `goToOrg` 改为跳转到组织管理页面

## 文件清单

### 新建文件
- `cloudfunctions/manageOrganizations/` — 组织管理云函数
- `cloudfunctions/manageMembers/` — 成员管理云函数
- `pages/organization/` — 组织列表页
- `pages/organization-create/` — 创建组织页
- `pages/organization-invite/` — 组织详情/邀请页

### 修改文件
- `app.json` — 注册 3 个新页面
- `pages/private-menu/private-menu.js` — goToOrg 跳转

## 验证清单

1. 创建组织 → gourmet_organizations 有新记录，创建者自动成为 OWNER
2. 邀请码生成正常（6 位大写字母）
3. 通过邀请码加入 → gourmet_organization_members 有新记录
4. 组织列表正常显示
5. 成员移除/退出功能正常
6. 组织删除功能正常

## 下一步

- Phase 4 · 体验优化（深色模式、交互微调、性能优化）
- 或在微信开发者工具中验证当前功能
