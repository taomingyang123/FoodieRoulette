// app.js
App({
  onLaunch: function () {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    } else {
      wx.cloud.init({
        env: 'cloud1-5gcgads4dadd8b81',
        traceUser: true,
      })
      console.log('云开发环境初始化成功')
    }

    // 读取主题偏好
    this.loadTheme()
  },

  // 加载主题
  loadTheme: function () {
    const that = this
    wx.getStorage({
      key: 'themeMode',
      success: res => {
        const mode = res.data || 'LIGHT'
        that.globalData.themeMode = mode
        that.applyTheme(mode)
      },
      fail: () => {
        that.globalData.themeMode = 'LIGHT'
        that.applyTheme('LIGHT')
      }
    })
  },

  // 切换主题
  toggleTheme: function () {
    const newMode = this.globalData.themeMode === 'LIGHT' ? 'DARK' : 'LIGHT'
    this.globalData.themeMode = newMode
    this.applyTheme(newMode)

    // 持久化到本地存储
    wx.setStorage({
      key: 'themeMode',
      data: newMode
    })

    return newMode
  },

  // 应用主题到页面
  applyTheme: function (mode) {
    // 获取当前所有页面
    const pages = getCurrentPages()
    if (pages.length > 0) {
      const currentPage = pages[pages.length - 1]
      if (currentPage) {
        currentPage.setData({
          themeMode: mode
        })
      }
    }
  },

  globalData: {
    userInfo: null,
    currentOrganizationId: null,
    themeMode: 'LIGHT'
  }
})
