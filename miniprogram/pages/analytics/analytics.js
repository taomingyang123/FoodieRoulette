const { initPageTheme } = require("../../utils/theme")
// analytics.js - 数据分析
Page({
  data: {
    profile: {},
    topTags: []
  },

  onLoad: function () {
    initPageTheme(this)
    this.loadProfile()
  },

  onShow: function () {
    this.loadProfile()
  },

  // 加载用户画像
  loadProfile: function () {
    // 先尝试从云端获取
    wx.cloud.callFunction({
      name: 'manageFavorites',
      data: { action: 'getList', page: 1, pageSize: 1 },
      success: res => {
        // 云函数成功但我们需要用户 profile 数据
        // 暂时使用模拟数据，后续可扩展云函数
        this.loadMockProfile()
      },
      fail: () => {
        this.loadMockProfile()
      }
    })
  },

  // 模拟画像数据
  loadMockProfile: function () {
    const profile = {
      diary_count: 12,
      favorite_count: 8,
      follow_count: 3,
      follower_count: 5,
      gourmet_tags: ['#深夜食堂常客', '#家常菜爱好者', '#周末大厨', '#素食探索者']
    }

    // 口味偏好（基于收藏标签统计）
    const topTags = [
      { name: '易烹饪', count: 5, percent: 100 },
      { name: '家常菜', count: 4, percent: 80 },
      { name: '招牌菜', count: 3, percent: 60 },
      { name: '素食', count: 2, percent: 40 },
      { name: '甜点', count: 1, percent: 20 }
    ]

    this.setData({ profile, topTags })
  },

  // 返回首页
  goToHome: function () {
    wx.switchTab({ url: '/pages/index/index' })
  }
})
