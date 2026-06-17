// today-what.js - 今天吃什么
Page({
  data: {
    currentDish: {},
    isLoading: false,
    isAnimating: false
  },

  onLoad: function () {
    this.getRandomDish()
  },

  onShow: function () {
    // 每次显示页面时刷新推荐
    if (this.data.currentDish._id) {
      this.getRandomDish()
    }
  },

  // 获取随机菜品
  getRandomDish: function () {
    if (this.data.isLoading) return

    this.setData({ isLoading: true })

    wx.cloud.callFunction({
      name: 'getRandomDish',
      success: res => {
        if (res.result && res.result.code === 0 && res.result.data) {
          this.setData({
            currentDish: res.result.data,
            isLoading: false
          })
        } else {
          // 无数据时使用模拟
          this.setData({
            currentDish: this.getMockDish(),
            isLoading: false
          })
        }
      },
      fail: err => {
        console.error('获取随机菜品失败:', err)
        this.setData({
          currentDish: this.getMockDish(),
          isLoading: false
        })
      }
    })
  },

  // 获取模拟菜品
  getMockDish: function () {
    const mockDishes = [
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
    const randomIndex = Math.floor(Math.random() * mockDishes.length)
    return mockDishes[randomIndex]
  },

  // 换一个灵感
  refreshDish: function () {
    if (this.data.isAnimating) return

    this.setData({ isAnimating: true })

    // 添加震动反馈
    wx.vibrateShort({
      type: 'light'
    })

    // 延迟获取新菜品，配合动画
    setTimeout(() => {
      this.getRandomDish()
      this.setData({ isAnimating: false })
    }, 300)
  }
})
