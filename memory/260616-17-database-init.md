---
日期: 2026-06-16 17:15
类型: 功能
影响: 高
涉及模块: [云数据库, 云函数]
---

# 云数据库集合初始化

## 做了什么

1. **创建 initDatabase 云函数**：自动创建 8 个核心数据库集合，带项目前缀 `gourmet_` 避免冲突
2. **初始化示例数据**：为每个集合插入示例数据，方便开发调试

## 集合清单

| 集合名 | 用途 | 示例数据 |
|--------|------|----------|
| gourmet_dishes | 菜品集合 | 番茄炒蛋、红烧肉、清炒时蔬 |
| gourmet_organizations | 组织/家集合 | 太明阳的家 |
| gourmet_organization_members | 组织成员关联 | OWNER 成员 |
| gourmet_order_records | 点菜历史记录 | 今日晚餐记录 |
| gourmet_gourmet_diaries | 美食日记 | 情感心得 |
| gourmet_favorites | 私人菜单收藏 | 收藏关联 |
| gourmet_user_profiles | 用户画像与设置 | 用户画像（含统计口子） |
| gourmet_follows | 关注关联 | 关注关系 |

## 关键决策

1. **集合名前缀**：使用 `gourmet_` 前缀，避免不同项目集合名冲突
2. **自动创建集合**：云函数中先尝试创建集合，再插入数据，无需手动在控制台创建

## 技术细节

- 云函数通过 `db.createCollection()` 自动创建集合
- 集合名格式：`${PROJECT_KEY}_${原始集合名}`
- 错误处理：兼容集合已存在和不存在的情况

## 下一步

- F02 美食决策首页
