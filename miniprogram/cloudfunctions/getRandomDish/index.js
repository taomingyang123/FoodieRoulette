// 云函数入口文件 - getRandomDish
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()

  try {
    const db = cloud.database()
    const collection = db.collection('gourmet_dishes')

    // 获取菜品总数
    const countResult = await collection.count()
    const total = countResult.total

    if (total === 0) {
      return {
        code: 0,
        data: null,
        message: '暂无菜品数据'
      }
    }

    // 随机获取一个菜品
    const random = Math.floor(Math.random() * total)
    const result = await collection.skip(random).limit(1).get()

    if (result.data.length === 0) {
      return {
        code: 0,
        data: null,
        message: '获取菜品失败'
      }
    }

    return {
      code: 0,
      data: result.data[0],
      message: 'success'
    }
  } catch (err) {
    console.error('getRandomDish error:', err)
    return {
      code: -1,
      data: null,
      message: err.message || '服务器错误'
    }
  }
}
