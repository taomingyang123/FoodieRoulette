const { initPageTheme } = require("../../utils/theme")
// diary.js - 美食日记列表
Page({
  data: {
    diaryList: [],
    isLoading: false,
    page: 1,
    hasMore: true
  },

  onLoad: function () {
    initPageTheme(this)
    this.loadDiaries()
  },

  onShow: function () {
    this.setData({ page: 1, hasMore: true })
    this.loadDiaries()
  },

  // 加载日记列表
  loadDiaries: function () {
    if (this.data.isLoading) return
    this.setData({ isLoading: true })

    wx.cloud.callFunction({
      name: 'manageDiaries',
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
            diaryList: this.data.page === 1 ? list : [...this.data.diaryList, ...list],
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
        _id: 'mock_d_1',
        record_date: '2026-06-17',
        meal_type: '午餐',
        note: '今天做了红烧肉，肥而不腻，入口即化！家人都说好吃。',
        image_url: '/images/placeholder.png'
      },
      {
        _id: 'mock_d_2',
        record_date: '2026-06-16',
        meal_type: '晚餐',
        note: '尝试了新的意面食谱，番茄酱汁浓郁，罗勒提香。',
        image_url: '/images/placeholder.png'
      }
    ]
    this.setData({ diaryList: mockData })
  },

  // 删除日记
  deleteDiary: function (e) {
    const diaryId = e.currentTarget.dataset.id
    wx.showModal({
      title: '删除日记',
      content: '确定要删除这篇日记吗？',
      success: res => {
        if (res.confirm) {
          wx.cloud.callFunction({
            name: 'manageDiaries',
            data: { action: 'delete', diaryId },
            success: () => {
              const diaryList = this.data.diaryList.filter(d => d._id !== diaryId)
              this.setData({ diaryList })
              wx.showToast({ title: '已删除', icon: 'success' })
            }
          })
        }
      }
    })
  },

  // 跳转到新增日记
  goToAddDiary: function () {
    wx.navigateTo({ url: '/pages/diary-add/diary-add' })
  },

  // 返回首页
  goToHome: function () {
    wx.switchTab({ url: '/pages/index/index' })
  },

  // 触底加载更多
  onReachBottom: function () {
    if (this.data.hasMore && !this.data.isLoading) {
      this.setData({ page: this.data.page + 1 })
      this.loadDiaries()
    }
  }
})
