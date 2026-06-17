const { initPageTheme } = require("../../utils/theme")
// records.js - 点菜记录
Page({
  data: {
    recordList: [],
    isLoading: false,
    page: 1,
    hasMore: true
  },

  onLoad: function () {
    initPageTheme(this)
    this.loadRecords()
  },

  onShow: function () {
    this.setData({ page: 1, hasMore: true })
    this.loadRecords()
  },

  // 加载记录列表
  loadRecords: function () {
    if (this.data.isLoading) return
    this.setData({ isLoading: true })

    wx.cloud.callFunction({
      name: 'manageOrderRecords',
      data: {
        action: 'getList',
        page: this.data.page,
        pageSize: 20
      },
      success: res => {
        if (res.result && res.result.code === 0) {
          const { list, total } = res.result.data
          const hasMore = this.data.page * 20 < total
          this.setData({
            recordList: this.data.page === 1 ? list : [...this.data.recordList, ...list],
            isLoading: false,
            hasMore
          })
        } else {
          this.setData({ isLoading: false })
          this.loadMockData()
        }
      },
      fail: () => {
        this.setData({ isLoading: false })
        this.loadMockData()
      }
    })
  },

  // 模拟数据
  loadMockData: function () {
    const mockData = [
      {
        _id: 'mock_r_1',
        meal_date: '2026-06-17',
        meal_type: '午餐',
        dish_names: ['番茄炒蛋', '红烧肉', '清炒时蔬']
      },
      {
        _id: 'mock_r_2',
        meal_date: '2026-06-16',
        meal_type: '晚餐',
        dish_names: ['麻辣香锅', '凉拌黄瓜']
      }
    ]
    this.setData({ recordList: mockData })
  },

  // 删除记录
  deleteRecord: function (e) {
    const recordId = e.currentTarget.dataset.id
    wx.showModal({
      title: '删除记录',
      content: '确定要删除这条记录吗？',
      success: res => {
        if (res.confirm) {
          wx.cloud.callFunction({
            name: 'manageOrderRecords',
            data: { action: 'delete', recordId },
            success: () => {
              const recordList = this.data.recordList.filter(r => r._id !== recordId)
              this.setData({ recordList })
              wx.showToast({ title: '已删除', icon: 'success' })
            }
          })
        }
      }
    })
  },

  // 跳转到点菜
  goToOrder: function () {
    wx.navigateTo({ url: '/pages/order/order' })
  },

  // 返回首页
  goToHome: function () {
    wx.switchTab({ url: '/pages/index/index' })
  },

  // 触底加载更多
  onReachBottom: function () {
    if (this.data.hasMore && !this.data.isLoading) {
      this.setData({ page: this.data.page + 1 })
      this.loadRecords()
    }
  }
})
