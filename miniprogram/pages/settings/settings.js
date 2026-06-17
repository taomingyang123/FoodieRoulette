// settings.js - 设置
const app = getApp()
const { initPageTheme, toggleThemeMode } = require('../../utils/theme')

Page({
  data: {
    themeMode: 'LIGHT'
  },

  onLoad: function () {
    initPageTheme(this)
  },

  onShow: function () {
    initPageTheme(this)
  },

  // 切换主题
  toggleTheme: function () {
    toggleThemeMode().then(newMode => {
      this.setData({ themeMode: newMode })
      app.globalData.themeMode = newMode
      wx.showToast({
        title: newMode === 'DARK' ? '已切换到深色模式' : '已切换到浅色模式',
        icon: 'none'
      })
    })
  },

  // 返回
  goBack: function () {
    wx.navigateBack()
  }
})
