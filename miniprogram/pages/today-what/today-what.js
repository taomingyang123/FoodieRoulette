// today-what.js - 今天吃什么
Page({
  data: {
    currentDish: {}
  },

  onLoad: function () {
    this.getRandomDish()
  },

  // 获取随机菜品
  getRandomDish: function () {
    wx.cloud.callFunction({
      name: 'getRandomDish',
      success: res => {
        if (res.result && res.result.code === 0 && res.result.data) {
          this.setData({
            currentDish: res.result.data
          })
        } else {
          // 无数据时使用模拟
          this.setData({
            currentDish: {
              _id: 'mock',
              name: '番茄炒蛋',
              description: '经典家常菜，酸甜可口',
              cover_image: '/images/placeholder.png',
              tags: ['易烹饪', '家常菜']
            }
          })
        }
      },
      fail: err => {
        console.error('获取随机菜品失败:', err)
        this.setData({
          currentDish: {
            _id: 'mock',
            name: '番茄炒蛋',
            description: '经典家常菜，酸甜可口',
            cover_image: '/images/placeholder.png',
            tags: ['易烹饪', '家常菜']
          }
        })
      }
    })
  },

  // 换一个灵感
  refreshDish: function () {
    // 添加刷新动画
    wx.vibrateShort({
      type: 'light'
    })
    this.getRandomDish()
  }
})
