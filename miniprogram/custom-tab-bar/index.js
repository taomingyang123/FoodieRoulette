Component({
  options: {
    addGlobalClass: true
  },
  data: {
    selected: 0,
    themeMode: 'LIGHT',
    list: [
      {
        pagePath: "/pages/index/index",
        text: "HOME",
        icon: "🏠"
      },
      {
        pagePath: "/pages/private-menu/private-menu",
        text: "PROFILE",
        icon: "👤"
      }
    ]
  },
  methods: {
    switchTab(e) {
      const data = e.currentTarget.dataset
      const url = data.path
      const index = data.index
      if (this.data.selected === index) return
      wx.switchTab({ url })
    }
  }
})
