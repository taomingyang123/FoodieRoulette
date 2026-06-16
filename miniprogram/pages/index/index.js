// index.js - 美食决策首页
const app = getApp()

Page({
  data: {
    greeting: '欢迎回来',
    recommendations: []
  },

  onLoad: function () {
    this.setGreeting()
    this.loadRecommendations()
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 0
      })
    }
  },

  // 设置问候语
  setGreeting: function () {
    const hour = new Date().getHours()
    let greeting = '欢迎回来'

    if (hour < 6) {
      greeting = '夜深了'
    } else if (hour < 9) {
      greeting = '早上好'
    } else if (hour < 12) {
      greeting = '上午好'
    } else if (hour < 14) {
      greeting = '中午好'
    } else if (hour < 18) {
      greeting = '下午好'
    } else if (hour < 22) {
      greeting = '晚上好'
    } else {
      greeting = '夜深了'
    }

    this.setData({ greeting })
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
        name: '番茄炒蛋',
        description: '经典家常菜，酸甜可口',
        cover_image: '/images/placeholder.png',
        tags: ['易烹饪', '家常菜']
      },
      {
        _id: 'mock_2',
        name: '红烧肉',
        description: '入口即化的经典硬菜',
        cover_image: '/images/placeholder.png',
        tags: ['招牌菜', '硬菜']
      },
      {
        _id: 'mock_3',
        name: '清炒时蔬',
        description: '清淡爽口的健康选择',
        cover_image: '/images/placeholder.png',
        tags: ['易烹饪', '素食']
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

  // 跳转到热门
  goToPopular: function () {
    wx.navigateTo({
      url: '/pages/popular/popular'
    })
  },

  // 跳转到菜品详情
  goToDishDetail: function (e) {
    const dishId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/dish-detail/dish-detail?id=${dishId}`
    })
  },

  onShareAppMessage: function () {
    return {
      title: 'Gourmet Atelier - 今天吃什么？',
      path: '/pages/index/index'
    }
  }
})
