# DATABASE.md — 数据库架构

> 本文件记录当前数据库的完整架构。任何数据库结构变更后，必须同步更新本文件。
> AI Agent 根据需求选读本文件。

## 数据库

微信云开发数据库（Cloud Database），NoSQL 文档型数据库，兼容 MongoDB。

## 表结构（集合）

### 1. `dishes` (菜品集合)
存储团队及个人的菜品文档。

```json
{
  "_id": "string (自动生成或 UUID)",
  "_openid": "string (创建者的 OpenID)",
  "name": "string (菜品名称)",
  "description": "string (菜品简介描述)",
  "cover_image": "string (云存储 fileID，如 cloud://...) ",
  "steps": [
    {
      "step_num": 1,
      "text": "步骤描述",
      "image": "string (步骤图 fileID)"
    }
  ],
  "tags": ["string (分类标签，如 易烹饪, 招牌菜)"],
  "organization_id": "string (归属的组织 ID)",
  "created_at": "date",
  "updated_at": "date"
}
```

### 2. `organizations` (组织/家 集合)
协同用餐的家庭或团队。

```json
{
  "_id": "string (组织 ID)",
  "name": "string (组织名称，如 太明阳的家)",
  "created_at": "date",
  "updated_at": "date"
}
```

### 3. `organization_members` (组织成员关联集合)
关联用户与组织，支持一个用户加入多个组织。

```json
{
  "_id": "string (主键)",
  "organization_id": "string (组织 ID)",
  "user_openid": "string (成员的用户 OpenID)",
  "role": "string (OWNER / MEMBER)",
  "joined_at": "date"
}
```

### 4. `order_records` (点菜历史记录集合)
记录用户及组织的就餐点单历史。

```json
{
  "_id": "string (记录 ID)",
  "organization_id": "string (组织 ID)",
  "user_openid": "string (提交点单的用户 OpenID)",
  "dish_ids": ["string (关联的菜品 _id 数组)"],
  "meal_date": "string (就餐日期，格式 YYYY-MM-DD)",
  "meal_type": "string (餐饮类型: BREAKFAST / LUNCH / DINNER)",
  "created_at": "date"
}
```

### 5. `gourmet_diaries` (美食日记集合)
情感化的个人/团队用餐心得。

```json
{
  "_id": "string (日记 ID)",
  "user_openid": "string (记录用户的 OpenID)",
  "organization_id": "string (组织 ID)",
  "image_url": "string (云存储图片 fileID)",
  "record_date": "string (日期 YYYY-MM-DD)",
  "meal_type": "string (餐点类型: BREAKFAST / LUNCH / DINNER / SNACK)",
  "note": "string (情感化简短心得)",
  "created_at": "date"
}
```

### 6. `favorites` (私人菜单收藏集合)
个人收藏的快捷配菜。

```json
{
  "_id": "string (主键)",
  "user_openid": "string (用户的 OpenID)",
  "dish_id": "string (收藏的菜品 _id)",
  "created_at": "date"
}
```

### 7. `user_profiles` (用户画像与设置集合)
包含偏好配置、Gourmet Persona 口味标签以及日记数、收藏数、关注数统计口子。

```json
{
  "_id": "string (主键)",
  "_openid": "string (用户的 OpenID)",
  "current_organization_id": "string (当前活跃组织 ID)",
  "theme_mode": "string (LIGHT / DARK)",
  "gourmet_tags": ["string (口味画像标签，如 #深夜食堂常客)"],
  
  /* 统计口子 (用于前端展示与云函数累加更新) */
  "diary_count": 0,       // 用户美食日记总数
  "favorite_count": 0,    // 用户收藏菜品总数
  "follow_count": 0,      // 用户关注的用户数
  "follower_count": 0,    // 用户的粉丝数 (被关注数)
  
  "created_at": "date",
  "updated_at": "date"
}
```

### 8. `follows` (关注关联集合)
用于承载用户之间的社交关注关系。

```json
{
  "_id": "string (主键)",
  "follower_openid": "string (主动发起关注的用户 OpenID)",
  "followed_openid": "string (被关注的用户 OpenID)",
  "created_at": "date"
}
```

## 关系图

```
用户 (user_profiles)
  ├── 收藏 (favorites) ──→ 菜品 (dishes)
  ├── 点菜记录 (order_records) ──→ 菜品 (dishes)
  ├── 美食日记 (gourmet_diaries)
  ├── 关注 (follows) ──→ 用户 (user_profiles)
  └── 组织成员 (organization_members) ──→ 组织 (organizations)
```

## 变更记录

| 日期 | 变更内容 |
|------|---------|
| 2026-06-16 | 由 /init-project 初始化生成，基于 init.md 功能需求规划集合结构 |
| 2026-06-16 | 根据用户要求调整架构为微信小程序云开发 (NoSQL)，在 `user_profiles` 中添加统计指标口子 (`diary_count`, `favorite_count`, `follow_count`, `follower_count`) 并新增 `follows` 集合 |
