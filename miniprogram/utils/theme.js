// utils/theme.js - 主题工具函数

/**
 * 获取当前主题模式
 * @returns {Promise<string>} 'LIGHT' 或 'DARK'
 */
function getThemeMode() {
  return new Promise((resolve) => {
    wx.getStorage({
      key: 'themeMode',
      success: res => {
        resolve(res.data || 'LIGHT')
      },
      fail: () => {
        resolve('LIGHT')
      }
    })
  })
}

/**
 * 设置主题模式
 * @param {string} mode - 'LIGHT' 或 'DARK'
 */
function setThemeMode(mode) {
  wx.setStorage({
    key: 'themeMode',
    data: mode
  })
}

/**
 * 切换主题模式
 * @returns {Promise<string>} 切换后的主题模式
 */
function toggleThemeMode() {
  return new Promise((resolve) => {
    getThemeMode().then(currentMode => {
      const newMode = currentMode === 'LIGHT' ? 'DARK' : 'LIGHT'
      setThemeMode(newMode)
      resolve(newMode)
    })
  })
}

/**
 * 初始化页面主题（在页面 onLoad 或 onShow 中调用）
 * @param {Object} page - 页面实例
 */
function initPageTheme(page) {
  getThemeMode().then(mode => {
    page.setData({ themeMode: mode })
  })
}

module.exports = {
  getThemeMode,
  setThemeMode,
  toggleThemeMode,
  initPageTheme
}
