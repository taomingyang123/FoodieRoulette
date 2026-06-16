# Gourmet Atelier - 微信小程序

## 项目结构

```
├── miniprogram/                # 小程序前端代码
│   ├── app.js                 # 小程序入口文件
│   ├── app.json               # 小程序配置
│   ├── app.wxss               # 全局样式（Saffron Hearth 主题）
│   ├── pages/
│   │   └── index/             # 首页
│   │       ├── index.js       # 页面逻辑
│   │       ├── index.json     # 页面配置
│   │       ├── index.wxml     # 页面模板
│   │       └── index.wxss     # 页面样式
│   ├── utils/
│   │   └── util.js            # 工具函数
│   ├── images/                # 图片资源
│   └── sitemap.json           # 站点地图配置
├── cloudfunctions/             # 云函数目录
│   └── getRandomDish/         # 随机获取菜品
│       ├── index.js
│       └── package.json
└── project.config.json        # 项目配置
```

## 快速开始

1. 使用微信开发者工具导入本项目
2. 在 `project.config.json` 中填入你的小程序 AppID
3. 在 `miniprogram/app.js` 中配置你的云开发环境 ID
4. 在云开发控制台创建以下集合：
   - dishes
   - organizations
   - organization_members
   - order_records
   - gourmet_diaries
   - favorites
   - user_profiles
   - follows

## 设计系统

本项目采用 **Saffron Hearth** 设计系统：

- 主色调：#FF9800（温暖橙）
- 圆角：大圆角风格（rounded-2xl / rounded-3xl / rounded-full）
- 效果：iOS 毛玻璃效果（backdrop-filter: blur(20px)）
- 深色模式：Bauhaus 风格（深灰色背景，高对比度）

## 云开发环境

请在微信云开发控制台创建环境，并更新 `miniprogram/app.js` 中的 `env` 配置。
