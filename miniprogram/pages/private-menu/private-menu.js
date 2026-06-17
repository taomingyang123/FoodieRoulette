const { initPageTheme } = require("../../utils/theme")
// private-menu.js - 个人中心
Page({
  data: {
    userInfo: {
      nickName: '美食家',
      avatarUrl: '/images/placeholder.png',
      bio: '美食家 · 广州, 中国'
    }
  },

  onLoad: function () {
    initPageTheme(this)
    this.loadUserInfo()
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 1,
        themeMode: this.data.themeMode || 'LIGHT'
      })
    }
  },

  // 加载用户信息
  loadUserInfo: function () {
    // 尝试获取微信用户信息
    const app = getApp()
    if (app.globalData && app.globalData.userInfo) {
      this.setData({
        userInfo: {
          nickName: app.globalData.userInfo.nickName || '美食家',
          avatarUrl: app.globalData.userInfo.avatarUrl || '/images/placeholder.png',
          bio: '美食家 · 广州, 中国'
        }
      })
    }
  },

  // 编辑资料
  editProfile: function () {
    wx.showToast({
      title: '编辑资料开发中',
      icon: 'none'
    })
  },

  // 跳转到我的数据
  goToAnalytics: function () {
    wx.navigateTo({ url: '/pages/analytics/analytics' })
  },

  // 跳转到我的组织
  goToOrg: function () {
    wx.navigateTo({ url: '/pages/organization/organization' })
  },

  // 跳转到私人菜单
  goToPrivateMenu: function () {
    // 已在当前页面，显示收藏列表
    wx.showToast({
      title: '收藏功能已整合到首页',
      icon: 'none'
    })
  },

  // 跳转到点菜记录
  goToRecords: function () {
    wx.navigateTo({ url: '/pages/records/records' })
  },

  // 跳转到美食日记
  goToDiary: function () {
    wx.navigateTo({ url: '/pages/diary/diary' })
  },

  // 跳转到设置
  goToSettings: function () {
    wx.navigateTo({ url: '/pages/settings/settings' })
  },

  // 退出登录
  logout: function () {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: res => {
        if (res.confirm) {
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          })
        }
      }
    })
  },

  // 返回首页
  goToHome: function () {
    wx.switchTab({ url: '/pages/index/index' })
  }
})
