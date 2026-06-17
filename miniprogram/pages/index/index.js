const { initPageTheme } = require("../../utils/theme")
// index.js - 美食决策首页
const app = getApp()

Page({
  data: {
    recommendations: []
  },

  onLoad: function () {
    initPageTheme(this)
    this.loadRecommendations()
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 0,
        themeMode: this.data.themeMode || 'LIGHT'
      })
    }
  },

  // 加载推荐菜品（从云函数获取）
  loadRecommendations: function () {
    wx.cloud.callFunction({
      name: 'getRandomDish',
      data: {
        count: 3 // 获取3个推荐菜品
      },
      success: res => {
        if (res.result && res.result.code === 0 && res.result.data) {
          this.setData({
            recommendations: [res.result.data] // 当前云函数返回单个，后续可扩展为批量
          })
        } else {
          // 云函数无数据时使用模拟数据
          this.loadMockData()
        }
      },
      fail: err => {
        console.error('获取推荐菜品失败:', err)
        // 失败时使用模拟数据
        this.loadMockData()
      }
    })
  },

  // 模拟数据（云函数无数据时使用）
  loadMockData: function () {
    const mockData = [
      {
        _id: 'mock_1',
        name: '旬味之选 · 樱花虾拌饭',
        description: '季节限定，清新自然的味觉体验',
        cover_image: '/images/placeholder.png',
        tags: ["CHEF'S CHOICE"]
      },
      {
        _id: 'mock_2',
        name: '炭火和牛 · 顶级烧鸟',
        description: '来自备长炭的极度诱惑',
        cover_image: '/images/placeholder.png',
        tags: ['HOT TREND']
      },
      {
        _id: 'mock_3',
        name: '番茄炒蛋',
        description: '经典家常菜，酸甜可口',
        cover_image: '/images/placeholder.png',
        tags: ['家常菜']
      }
    ]
    this.setData({
      recommendations: mockData
    })
  },

  // 跳转到今天吃什么
  goToTodayWhat: function () {
    wx.navigateTo({
      url: '/pages/today-what/today-what'
    })
  },

  // 跳转到点菜
  goToOrder: function () {
    wx.navigateTo({
      url: '/pages/order/order'
    })
  },

  // 跳转到热门（暂未实现，提示用户）
  goToPopular: function () {
    wx.showToast({
      title: '热门功能开发中',
      icon: 'none'
    })
  },

  // 跳转到菜品详情
  goToDishDetail: function (e) {
    const dishId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/dish-detail/dish-detail?id=${dishId}`
    })
  },

  // 跳转到个人中心/收藏
  goToProfile: function () {
    wx.switchTab({
      url: '/pages/private-menu/private-menu'
    })
  },

  // 跳转到美食日记
  goToDiary: function () {
    wx.navigateTo({
      url: '/pages/diary/diary'
    })
  },

  // 跳转到点菜记录
  goToRecords: function () {
    wx.navigateTo({
      url: '/pages/records/records'
    })
  },

  // 跳转到数据分析
  goToAnalytics: function () {
    wx.navigateTo({
      url: '/pages/analytics/analytics'
    })
  },

  onShareAppMessage: function () {
    return {
      title: 'Gourmet Atelier - 今天吃什么？',
      path: '/pages/index/index'
    }
  }
})
