const { initPageTheme } = require("../../utils/theme")
// organization-create.js - 创建组织
Page({
  data: {
    orgName: '',
    orgDesc: '',
    isSubmitting: false
  },

  // 组织名称输入
  onNameInput: function (e) {
    this.setData({ orgName: e.detail.value })
  },

  // 描述输入
  onDescInput: function (e) {
    this.setData({ orgDesc: e.detail.value })
  },

  // 创建组织
  createOrg: function () {
    const { orgName, orgDesc, isSubmitting } = this.data
    if (isSubmitting) return

    if (!orgName.trim()) {
      wx.showToast({ title: '请输入组织名称', icon: 'none' })
      return
    }

    this.setData({ isSubmitting: true })

    wx.cloud.callFunction({
      name: 'manageOrganizations',
      data: {
        action: 'create',
        name: orgName.trim(),
        description: orgDesc.trim()
      },
      success: res => {
        if (res.result && res.result.code === 0) {
          this.setData({ isSubmitting: false })
          wx.showToast({ title: '创建成功', icon: 'success' })
          setTimeout(() => { wx.navigateBack() }, 1500)
        } else {
          this.setData({ isSubmitting: false })
          wx.showToast({ title: res.result.message || '创建失败', icon: 'none' })
        }
      },
      fail: () => {
        this.setData({ isSubmitting: false })
        wx.showToast({ title: '创建失败', icon: 'none' })
      }
    })
  },

  // 返回
  goBack: function () {
    wx.navigateBack()
  }
})
