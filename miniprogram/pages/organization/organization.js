const { initPageTheme } = require("../../utils/theme")
// organization.js - 我的组织
Page({
  data: {
    orgList: [],
    inviteCode: '',
    isLoading: false
  },

  onLoad: function () {
    initPageTheme(this)
    this.loadOrgList()
  },

  onShow: function () {
    this.loadOrgList()
  },

  // 加载组织列表
  loadOrgList: function () {
    if (this.data.isLoading) return
    this.setData({ isLoading: true })

    wx.cloud.callFunction({
      name: 'manageOrganizations',
      data: { action: 'getList' },
      success: res => {
        if (res.result && res.result.code === 0) {
          this.setData({
            orgList: res.result.data.list || [],
            isLoading: false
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
    this.setData({
      orgList: [
        { _id: 'mock_org_1', name: '我的家', my_role: 'OWNER' },
        { _id: 'mock_org_2', name: '美食小分队', my_role: 'MEMBER' }
      ]
    })
  },

  // 邀请码输入
  onInviteCodeInput: function (e) {
    this.setData({ inviteCode: e.detail.value })
  },

  // 通过邀请码加入
  joinByCode: function () {
    const { inviteCode } = this.data
    if (!inviteCode.trim()) {
      wx.showToast({ title: '请输入邀请码', icon: 'none' })
      return
    }

    wx.cloud.callFunction({
      name: 'manageMembers',
      data: { action: 'join', invite_code: inviteCode.trim() },
      success: res => {
        if (res.result && res.result.code === 0) {
          wx.showToast({
            title: `已加入「${res.result.data.organization_name}」`,
            icon: 'success'
          })
          this.setData({ inviteCode: '' })
          this.loadOrgList()
        } else {
          wx.showToast({
            title: res.result.message || '加入失败',
            icon: 'none'
          })
        }
      },
      fail: () => {
        wx.showToast({ title: '加入失败', icon: 'none' })
      }
    })
  },

  // 跳转到组织详情
  goToOrgDetail: function (e) {
    const { id, role } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/organization-invite/organization-invite?orgId=${id}&role=${role}`
    })
  },

  // 跳转到创建组织
  goToCreate: function () {
    wx.navigateTo({ url: '/pages/organization-create/organization-create' })
  },

  // 返回
  goBack: function () {
    wx.navigateBack()
  }
})
