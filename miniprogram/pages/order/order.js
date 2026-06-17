const { initPageTheme } = require("../../utils/theme")
// order.js - 点菜流程
Page({
  data: {
    dishes: [],
    filteredDishes: [],
    selectedDishes: [],
    selectedTag: '全部',
    tags: ['全部', '易烹饪', '招牌菜', '素食', '硬菜', '家常菜'],
    randomCount: 1,
    showManualInput: false,
    manualDishName: '',
    manualDishDesc: '',
    isLoading: false,
    activeTab: 'dish',
    isSubmitting: false
  },

  onLoad: function () {
    initPageTheme(this)
    this.loadDishes()
  },

  // 加载菜品列表
  loadDishes: function () {
    this.setData({ isLoading: true })

    wx.cloud.callFunction({
      name: 'manageDishes',
      data: {
        action: 'getList',
        page: 1,
        pageSize: 100
      },
      success: res => {
        if (res.result && res.result.code === 0) {
          // 添加 isSelected 字段
          const dishes = (res.result.data.list || []).map(dish => ({
            ...dish,
            isSelected: false
          }))
          this.setData({
            dishes: dishes,
            isLoading: false
          })
          this.updateFilteredDishes()
        } else {
          this.loadMockData()
        }
      },
      fail: err => {
        console.error('获取菜品列表失败:', err)
        this.loadMockData()
      }
    })
  },

  // 模拟数据
  loadMockData: function () {
    const mockDishes = [
      {
        _id: 'mock_1',
        name: '番茄炒蛋',
        description: '经典家常菜，酸甜可口',
        cover_image: '/images/placeholder.png',
        tags: ['易烹饪', '家常菜'],
        isSelected: false
      },
      {
        _id: 'mock_2',
        name: '红烧肉',
        description: '入口即化的经典硬菜',
        cover_image: '/images/placeholder.png',
        tags: ['招牌菜', '硬菜'],
        isSelected: false
      },
      {
        _id: 'mock_3',
        name: '清炒时蔬',
        description: '清淡爽口的健康选择',
        cover_image: '/images/placeholder.png',
        tags: ['易烹饪', '素食'],
        isSelected: false
      }
    ]
    this.setData({
      dishes: mockDishes,
      isLoading: false
    })
    this.updateFilteredDishes()
  },

  // 切换标签筛选
  onTagTap: function (e) {
    const tag = e.currentTarget.dataset.tag
    this.setData({
      selectedTag: tag
    })
    this.updateFilteredDishes()
  },

  // 更新筛选后的菜品列表
  updateFilteredDishes: function () {
    const { dishes, selectedTag } = this.data
    let filteredDishes

    if (selectedTag === '全部') {
      filteredDishes = dishes
    } else {
      filteredDishes = dishes.filter(dish => dish.tags && dish.tags.includes(selectedTag))
    }

    this.setData({ filteredDishes })
  },

  // 切换选中菜品
  toggleDish: function (e) {
    const dishId = e.currentTarget.dataset.id
    const { selectedDishes, dishes } = this.data

    // 更新 selectedDishes
    const isSelected = selectedDishes.some(d => d._id === dishId)
    let newSelected

    if (isSelected) {
      newSelected = selectedDishes.filter(d => d._id !== dishId)
    } else {
      const dish = dishes.find(d => d._id === dishId)
      if (dish) {
        newSelected = [...selectedDishes, dish]
      } else {
        newSelected = selectedDishes
      }
    }

    // 更新 dishes 中的 isSelected 字段
    const newDishes = dishes.map(dish => ({
      ...dish,
      isSelected: newSelected.some(d => d._id === dish._id)
    }))

    this.setData({
      selectedDishes: newSelected,
      dishes: newDishes
    })

    this.updateFilteredDishes()
  },

  // 随机加菜
  randomAdd: function () {
    const { filteredDishes, selectedDishes, dishes } = this.data

    if (filteredDishes.length === 0) {
      wx.showToast({
        title: '暂无可选菜品',
        icon: 'none'
      })
      return
    }

    // 检查是否已全选
    const unselectedDishes = filteredDishes.filter(dish => !selectedDishes.some(d => d._id === dish._id))
    if (unselectedDishes.length === 0) {
      wx.showToast({
        title: '该分类下菜品已全部选中',
        icon: 'none'
      })
      return
    }

    const { randomCount } = this.data
    const newSelected = [...selectedDishes]
    let addedCount = 0

    for (let i = 0; i < randomCount && unselectedDishes.length > 0; i++) {
      const randomIndex = Math.floor(Math.random() * unselectedDishes.length)
      const randomDish = unselectedDishes.splice(randomIndex, 1)[0]
      newSelected.push(randomDish)
      addedCount++
    }

    // 更新 dishes 中的 isSelected 字段
    const newDishes = dishes.map(dish => ({
      ...dish,
      isSelected: newSelected.some(d => d._id === dish._id)
    }))

    this.setData({
      selectedDishes: newSelected,
      dishes: newDishes
    })

    this.updateFilteredDishes()

    wx.showToast({
      title: `已添加 ${addedCount} 道菜`,
      icon: 'success'
    })
  },

  // 更新随机数量
  onRandomCountChange: function (e) {
    const count = parseInt(e.detail.value) || 1
    this.setData({ randomCount: Math.max(1, Math.min(10, count)) })
  },

  // 显示/隐藏手动输入
  toggleManualInput: function () {
    this.setData({
      showManualInput: !this.data.showManualInput,
      manualDishName: '',
      manualDishDesc: ''
    })
  },

  // 手动输入菜名
  onManualNameInput: function (e) {
    this.setData({ manualDishName: e.detail.value })
  },

  // 手动输入描述
  onManualDescInput: function (e) {
    this.setData({ manualDishDesc: e.detail.value })
  },

  // 确认手动添加
  confirmManualAdd: function () {
    const { manualDishName, manualDishDesc, selectedDishes } = this.data

    if (!manualDishName.trim()) {
      wx.showToast({
        title: '请输入菜名',
        icon: 'none'
      })
      return
    }

    const newDish = {
      _id: 'manual_' + Date.now(),
      name: manualDishName.trim(),
      description: manualDishDesc.trim(),
      cover_image: '/images/placeholder.png',
      tags: ['临时加菜'],
      isSelected: true
    }

    this.setData({
      selectedDishes: [...selectedDishes, newDish],
      showManualInput: false,
      manualDishName: '',
      manualDishDesc: ''
    })

    wx.showToast({
      title: '添加成功',
      icon: 'success'
    })
  },

  // 移除选中的菜品
  removeSelectedDish: function (e) {
    const dishId = e.currentTarget.dataset.id
    const { selectedDishes, dishes } = this.data
    const newSelected = selectedDishes.filter(d => d._id !== dishId)

    // 更新 dishes 中的 isSelected 字段
    const newDishes = dishes.map(dish => ({
      ...dish,
      isSelected: newSelected.some(d => d._id === dish._id)
    }))

    this.setData({
      selectedDishes: newSelected,
      dishes: newDishes
    })

    this.updateFilteredDishes()
  },

  // 结算
  submitOrder: function () {
    const { selectedDishes, isSubmitting } = this.data

    if (isSubmitting) return

    if (selectedDishes.length === 0) {
      wx.showToast({
        title: '请先选择菜品',
        icon: 'none'
      })
      return
    }

    this.setData({ isSubmitting: true })

    const today = new Date()
    const meal_date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

    // 保存点菜记录到 gourmet_order_records
    wx.cloud.callFunction({
      name: 'manageOrderRecords',
      data: {
        action: 'add',
        dish_ids: selectedDishes.map(d => d._id),
        meal_date,
        meal_type: 'DINNER'
      },
      success: res => {
        this.setData({ isSubmitting: false })
        wx.showToast({
          title: '点单成功',
          icon: 'success'
        })
        this.clearSelection()
      },
      fail: err => {
        console.error('保存点菜记录失败:', err)
        this.setData({ isSubmitting: false })
        wx.showToast({
          title: '点单成功',
          icon: 'success'
        })
        this.clearSelection()
      }
    })
  },

  // 清空选中状态
  clearSelection: function () {
    const { dishes } = this.data

    // 更新 dishes 中的 isSelected 字段
    const newDishes = dishes.map(dish => ({
      ...dish,
      isSelected: false
    }))

    this.setData({
      selectedDishes: [],
      dishes: newDishes
    })

    this.updateFilteredDishes()
  },

  // 跳转到新增菜品
  goToAddDish: function () {
    wx.navigateTo({
      url: '/pages/add-dish/add-dish'
    })
  },

  // 返回上一页
  goBack: function () {
    wx.navigateBack()
  },

  // 切换 Tab
  switchTab: function (e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({ activeTab: tab })
  }
})
