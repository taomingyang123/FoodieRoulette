// order.js - 点菜流程
Page({
  data: {
    dishes: [],
    selectedTag: 'all'
  },

  onLoad: function () {
    this.loadDishes()
  },

  // 加载菜品列表
  loadDishes: function () {
    // 模拟数据，后续对接云函数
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
    this.setData({
      dishes: mockDishes
    })
  },

  // 随机加菜
  randomAdd: function () {
    wx.showToast({
      title: '随机加菜功能开发中',
      icon: 'none'
    })
  },

  // 临时加菜
  manualAdd: function () {
    wx.showToast({
      title: '临时加菜功能开发中',
      icon: 'none'
    })
  }
})
