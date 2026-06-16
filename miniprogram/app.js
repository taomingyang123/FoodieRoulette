// app.js
App({
  onLaunch: function () {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    } else {
      wx.cloud.init({
        // env 参数说明：
        // 此处请填入环境 ID, 环境 ID 可登录云控制台查看
        // 如不填则使用默认环境（第一个创建的环境）
        env: 'cloud1-5gcgads4dadd8b81',
        traceUser: true,
      })
      console.log('云开发环境初始化成功')
    }
  },

  globalData: {
    userInfo: null,
    currentOrganizationId: null
  }
})
