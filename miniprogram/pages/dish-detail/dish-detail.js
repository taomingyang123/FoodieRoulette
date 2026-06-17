const { initPageTheme } = require("../../utils/theme")
// dish-detail.js - 菜品详情
Page({
  data: {
    dish: {},
    isCollected: false
  },

  onLoad: function (options) {
    initPageTheme(this)
    const dishId = options.id
    if (dishId) {
      this.loadDishDetail(dishId)
      this.checkFavorite(dishId)
    }
  },

  // 加载菜品详情
  loadDishDetail: function (dishId) {
    wx.cloud.callFunction({
      name: 'manageDishes',
      data: { action: 'getDetail', dishId },
      success: res => {
        if (res.result && res.result.code === 0 && res.result.data) {
          this.setData({ dish: res.result.data })
        } else {
          this.loadMockDetail(dishId)
        }
      },
      fail: () => {
        this.loadMockDetail(dishId)
      }
    })
  },

  // 模拟详情数据
  loadMockDetail: function (dishId) {
    this.setData({
      dish: {
        _id: dishId,
        name: '番茄炒蛋',
        description: '经典家常菜，酸甜可口。番茄的酸甜与鸡蛋的嫩滑完美结合，是每个家庭都爱的美味。',
        cover_image: '/images/placeholder.png',
        tags: ['易烹饪', '家常菜'],
        steps: [
          { step_num: 1, text: '番茄切块，鸡蛋打散加少许盐', image: '' },
          { step_num: 2, text: '热油炒蛋，盛出备用', image: '' },
          { step_num: 3, text: '炒番茄出汁，加入鸡蛋翻炒均匀', image: '' }
        ]
      }
    })
  },

  // 检查是否已收藏
  checkFavorite: function (dishId) {
    wx.cloud.callFunction({
      name: 'manageFavorites',
      data: { action: 'check', dishId },
      success: res => {
        if (res.result && res.result.code === 0) {
          this.setData({ isCollected: res.result.data.isFavorited })
        }
      }
    })
  },

  // 切换收藏状态
  toggleCollect: function () {
    const { dish, isCollected } = this.data
    if (!dish._id) return

    wx.vibrateShort({ type: 'light' })

    if (isCollected) {
      // 取消收藏
      wx.cloud.callFunction({
        name: 'manageFavorites',
        data: { action: 'remove', dishId: dish._id },
        success: () => {
          this.setData({ isCollected: false })
          wx.showToast({ title: '已取消收藏', icon: 'none' })
        }
      })
    } else {
      // 添加收藏
      wx.cloud.callFunction({
        name: 'manageFavorites',
        data: { action: 'add', dishId: dish._id },
        success: () => {
          this.setData({ isCollected: true })
          wx.showToast({ title: '已收藏', icon: 'success' })
        }
      })
    }
  }
})
