const { initPageTheme } = require("../../utils/theme")
// diary-add.js - 新增美食日记
Page({
  data: {
    imageUrl: '',
    mealType: '午餐',
    mealTypes: ['早餐', '午餐', '晚餐', '夜宵'],
    note: '',
    isSubmitting: false
  },

  // 选择图片
  chooseImage: function () {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: res => {
        const tempFilePath = res.tempFiles[0].tempFilePath
        this.uploadImage(tempFilePath)
      }
    })
  },

  // 上传图片
  uploadImage: function (filePath) {
    wx.showLoading({ title: '上传中...' })
    const cloudPath = `diary-images/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.jpg`

    wx.cloud.uploadFile({
      cloudPath,
      filePath,
      success: res => {
        wx.hideLoading()
        this.setData({ imageUrl: res.fileID })
        wx.showToast({ title: '上传成功', icon: 'success' })
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({ title: '上传失败', icon: 'none' })
      }
    })
  },

  // 选择餐型
  selectMealType: function (e) {
    this.setData({ mealType: e.currentTarget.dataset.type })
  },

  // 笔记输入
  onNoteInput: function (e) {
    this.setData({ note: e.detail.value })
  },

  // 返回
  goBack: function () {
    wx.navigateBack()
  },

  // 提交日记
  submitDiary: function () {
    const { imageUrl, mealType, note, isSubmitting } = this.data
    if (isSubmitting) return

    const today = new Date()
    const record_date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

    this.setData({ isSubmitting: true })

    wx.cloud.callFunction({
      name: 'manageDiaries',
      data: {
        action: 'add',
        image_url: imageUrl,
        record_date,
        meal_type: mealType,
        note: note.trim()
      },
      success: res => {
        if (res.result && res.result.code === 0) {
          this.setData({ isSubmitting: false })
          wx.showToast({ title: '保存成功', icon: 'success' })
          setTimeout(() => { wx.navigateBack() }, 1500)
        } else {
          this.setData({ isSubmitting: false })
          wx.showToast({ title: '保存失败', icon: 'none' })
        }
      },
      fail: () => {
        this.setData({ isSubmitting: false })
        wx.showToast({ title: '保存失败', icon: 'none' })
      }
    })
  }
})
