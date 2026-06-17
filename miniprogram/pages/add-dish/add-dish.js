const { initPageTheme } = require("../../utils/theme")
// add-dish.js - 新增菜品详情
Page({
  data: {
    formData: {
      name: '',
      description: '',
      cover_image: '',
      tags: []
    },
    tagList: [
      { name: '主菜', selected: false },
      { name: '甜点', selected: false },
      { name: '素食', selected: false },
      { name: '辛辣', selected: false },
      { name: '易烹饪', selected: false },
      { name: '家常菜', selected: false }
    ],
    stepText: '',
    isSubmitting: false
  },

  onLoad: function () {
    initPageTheme(this)
  },

  // 菜品名称输入
  onNameInput: function (e) {
    this.setData({
      'formData.name': e.detail.value
    })
  },

  // 菜品描述输入
  onDescInput: function (e) {
    this.setData({
      'formData.description': e.detail.value
    })
  },

  // 切换标签
  toggleTag: function (e) {
    const index = e.currentTarget.dataset.index
    const { tagList, formData } = this.data

    // 更新 tagList
    const newTagList = tagList.map((tag, i) => ({
      ...tag,
      selected: i === index ? !tag.selected : tag.selected
    }))

    // 更新 formData.tags
    const newTags = newTagList.filter(tag => tag.selected).map(tag => tag.name)

    this.setData({
      tagList: newTagList,
      'formData.tags': newTags
    })
  },

  // 选择主图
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

  // 上传图片到云存储
  uploadImage: function (filePath) {
    wx.showLoading({ title: '上传中...' })

    const cloudPath = `dish-images/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.jpg`

    wx.cloud.uploadFile({
      cloudPath: cloudPath,
      filePath: filePath,
      success: res => {
        wx.hideLoading()
        this.setData({
          'formData.cover_image': res.fileID
        })
        wx.showToast({
          title: '上传成功',
          icon: 'success'
        })
      },
      fail: err => {
        wx.hideLoading()
        console.error('上传失败:', err)
        wx.showToast({
          title: '上传失败',
          icon: 'none'
        })
      }
    })
  },

  // 步骤文本输入
  onStepInput: function (e) {
    this.setData({ stepText: e.detail.value })
  },

  // 选择步骤图片
  chooseStepImage: function () {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: res => {
        const tempFilePath = res.tempFiles[0].tempFilePath
        this.uploadStepImage(tempFilePath)
      }
    })
  },

  // 上传步骤图片
  uploadStepImage: function (filePath) {
    wx.showLoading({ title: '上传中...' })

    const cloudPath = `dish-steps/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.jpg`

    wx.cloud.uploadFile({
      cloudPath: cloudPath,
      filePath: filePath,
      success: res => {
        wx.hideLoading()
        wx.showToast({
          title: '上传成功',
          icon: 'success'
        })
      },
      fail: err => {
        wx.hideLoading()
        console.error('上传失败:', err)
        wx.showToast({
          title: '上传失败',
          icon: 'none'
        })
      }
    })
  },

  // 返回
  goBack: function () {
    wx.navigateBack()
  },

  // 返回首页
  goToHome: function () {
    wx.reLaunch({
      url: '/pages/index/index'
    })
  },

  // 显示添加标签
  showAddTag: function () {
    wx.showToast({
      title: '自定义标签开发中',
      icon: 'none'
    })
  },

  // 提交菜品
  submitDish: function () {
    const { formData, tagList, stepText, isSubmitting } = this.data

    if (isSubmitting) return

    // 表单校验
    if (!formData.name.trim()) {
      wx.showToast({
        title: '请输入菜品名称',
        icon: 'none'
      })
      return
    }

    this.setData({ isSubmitting: true })

    // 组装步骤数据
    const steps = stepText.trim() ? [{ step_num: 1, text: stepText.trim(), image: '' }] : []

    wx.cloud.callFunction({
      name: 'manageDishes',
      data: {
        action: 'add',
        name: formData.name.trim(),
        description: formData.description.trim(),
        cover_image: formData.cover_image,
        tags: formData.tags,
        steps: steps
      },
      success: res => {
        if (res.result && res.result.code === 0) {
          // 清空表单
          this.setData({
            formData: {
              name: '',
              description: '',
              cover_image: '',
              tags: []
            },
            tagList: tagList.map(tag => ({ ...tag, selected: false })),
            stepText: '',
            isSubmitting: false
          })

          wx.showToast({
            title: '保存成功',
            icon: 'success'
          })
          setTimeout(() => {
            wx.navigateBack()
          }, 1500)
        } else {
          this.setData({ isSubmitting: false })
          wx.showToast({
            title: res.result.message || '保存失败',
            icon: 'none'
          })
        }
      },
      fail: err => {
        this.setData({ isSubmitting: false })
        console.error('保存失败:', err)
        wx.showToast({
          title: '保存失败',
          icon: 'none'
        })
      }
    })
  }
})
