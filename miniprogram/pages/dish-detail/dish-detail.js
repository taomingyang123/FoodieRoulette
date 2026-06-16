// dish-detail.js - 菜品详情
Page({
  data: {
    dish: {},
    isCollected: false
  },

  onLoad: function (options) {
    const dishId = options.id
    if (dishId) {
      this.loadDishDetail(dishId)
    }
  },

  // 加载菜品详情
  loadDishDetail: function (dishId) {
    // 模拟数据，后续对接云函数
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

  // 切换收藏状态
  toggleCollect: function () {
    this.setData({
      isCollected: !this.data.isCollected
    })
    wx.showToast({
      title: this.data.isCollected ? '已收藏' : '已取消收藏',
      icon: 'none'
    })
  }
})
