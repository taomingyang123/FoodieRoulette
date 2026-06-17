const { initPageTheme } = require("../../utils/theme")
// organization-invite.js - 组织详情/邀请
Page({
  data: {
    orgId: '',
    orgInfo: {},
    members: [],
    myRole: ''
  },

  onLoad: function (options) {
    this.setData({
      orgId: options.orgId || '',
      myRole: options.role || ''
    })
    this.loadOrgDetail()
  },

  // 加载组织详情
  loadOrgDetail: function () {
    const { orgId } = this.data
    if (!orgId) return

    wx.cloud.callFunction({
      name: 'manageOrganizations',
      data: { action: 'getDetail', orgId },
      success: res => {
        if (res.result && res.result.code === 0) {
          this.setData({
            orgInfo: res.result.data,
            members: res.result.data.members || []
          })
        } else {
          this.loadMockData()
        }
      },
      fail: () => {
        this.loadMockData()
      }
    })
  },

  // 模拟数据
  loadMockData: function () {
    this.setData({
      orgInfo: {
        _id: 'mock_org_1',
        name: '我的家',
        invite_code: 'ABC123'
      },
      members: [
        { _id: 'm1', user_openid: 'user_openid_001', role: 'OWNER' },
        { _id: 'm2', user_openid: 'user_openid_002', role: 'MEMBER' }
      ]
    })
  },

  // 复制邀请码
  copyInviteCode: function () {
    const { orgInfo } = this.data
    if (!orgInfo.invite_code) return

    wx.setClipboardData({
      data: orgInfo.invite_code,
      success: () => {
        wx.showToast({ title: '已复制', icon: 'success' })
      }
    })
  },

  // 移除成员
  removeMember: function (e) {
    const targetOpenid = e.currentTarget.dataset.openid
    const { orgId } = this.data

    wx.showModal({
      title: '移除成员',
      content: '确定要移除该成员吗？',
      success: res => {
        if (res.confirm) {
          wx.cloud.callFunction({
            name: 'manageMembers',
            data: { action: 'remove', orgId, targetOpenid },
            success: res => {
              if (res.result && res.result.code === 0) {
                wx.showToast({ title: '已移除', icon: 'success' })
                this.loadOrgDetail()
              } else {
                wx.showToast({ title: res.result.message || '移除失败', icon: 'none' })
              }
            }
          })
        }
      }
    })
  },

  // 退出组织
  leaveOrg: function () {
    const { orgId } = this.data
    wx.showModal({
      title: '退出组织',
      content: '确定要退出该组织吗？',
      success: res => {
        if (res.confirm) {
          wx.cloud.callFunction({
            name: 'manageMembers',
            data: { action: 'leave', orgId },
            success: res => {
              if (res.result && res.result.code === 0) {
                wx.showToast({ title: '已退出', icon: 'success' })
                setTimeout(() => { wx.navigateBack() }, 1500)
              } else {
                wx.showToast({ title: res.result.message || '退出失败', icon: 'none' })
              }
            }
          })
        }
      }
    })
  },

  // 删除组织
  deleteOrg: function () {
    const { orgId } = this.data
    wx.showModal({
      title: '删除组织',
      content: '确定要删除该组织吗？所有成员将被移除。',
      success: res => {
        if (res.confirm) {
          wx.cloud.callFunction({
            name: 'manageOrganizations',
            data: { action: 'delete', orgId },
            success: res => {
              if (res.result && res.result.code === 0) {
                wx.showToast({ title: '已删除', icon: 'success' })
                setTimeout(() => { wx.navigateBack() }, 1500)
              } else {
                wx.showToast({ title: res.result.message || '删除失败', icon: 'none' })
              }
            }
          })
        }
      }
    })
  },

  // 返回
  goBack: function () {
    wx.navigateBack()
  }
})
