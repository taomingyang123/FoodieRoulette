/**
 * 工具函数集合
 */

/**
 * 格式化日期
 * @param {Date} date 日期对象
 * @returns {string} 格式化后的日期字符串 YYYY-MM-DD
 */
const formatDate = (date) => {
  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const day = date.getDate().toString().padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * 格式化时间
 * @param {Date} date 日期对象
 * @returns {string} 格式化后的时间字符串 HH:mm
 */
const formatTime = (date) => {
  const hour = date.getHours().toString().padStart(2, '0')
  const minute = date.getMinutes().toString().padStart(2, '0')
  return `${hour}:${minute}`
}

/**
 * 显示加载提示
 * @param {string} title 提示文字
 */
const showLoading = (title = '加载中...') => {
  wx.showLoading({
    title: title,
    mask: true
  })
}

/**
 * 隐藏加载提示
 */
const hideLoading = () => {
  wx.hideLoading()
}

/**
 * 显示错误提示
 * @param {string} title 错误信息
 */
const showError = (title) => {
  wx.showToast({
    title: title,
    icon: 'none',
    duration: 2000
  })
}

/**
 * 显示成功提示
 * @param {string} title 成功信息
 */
const showSuccess = (title) => {
  wx.showToast({
    title: title,
    icon: 'success',
    duration: 1500
  })
}

/**
 * 云函数调用封装
 * @param {string} name 云函数名称
 * @param {object} data 参数
 * @returns {Promise} 调用结果
 */
const callCloudFunction = (name, data = {}) => {
  return wx.cloud.callFunction({
    name: name,
    data: data
  })
}

module.exports = {
  formatDate,
  formatTime,
  showLoading,
  hideLoading,
  showError,
  showSuccess,
  callCloudFunction
}
