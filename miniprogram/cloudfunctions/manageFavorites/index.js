// 云函数入口文件 - manageFavorites
// 收藏管理：添加收藏、取消收藏、获取收藏列表
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command
const FAVORITES_COL = 'gourmet_favorites'
const DISHES_COL = 'gourmet_dishes'
const PROFILES_COL = 'gourmet_user_profiles'

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { action } = event

  try {
    switch (action) {
      case 'add':
        return await addFavorite(event, wxContext)
      case 'remove':
        return await removeFavorite(event, wxContext)
      case 'getList':
        return await getFavoriteList(event, wxContext)
      case 'check':
        return await checkFavorite(event, wxContext)
      default:
        return {
          code: -1,
          message: `未知操作: ${action}`,
          data: null
        }
    }
  } catch (err) {
    console.error('manageFavorites error:', err)
    return {
      code: -1,
      message: err.message || '服务器错误',
      data: null
    }
  }
}

/**
 * 添加收藏
 */
async function addFavorite(event, wxContext) {
  const { dishId } = event
  const userOpenid = wxContext.OPENID

  if (!dishId) {
    return { code: -1, message: '菜品ID不能为空', data: null }
  }

  // 检查是否已收藏
  const existing = await db.collection(FAVORITES_COL)
    .where({ user_openid: userOpenid, dish_id: dishId })
    .count()

  if (existing.total > 0) {
    return { code: 0, message: '已收藏', data: null }
  }

  // 添加收藏记录
  await db.collection(FAVORITES_COL).add({
    data: {
      user_openid: userOpenid,
      dish_id: dishId,
      created_at: db.serverDate()
    }
  })

  // 更新用户收藏计数
  await db.collection(PROFILES_COL)
    .where({ user_openid: userOpenid })
    .update({
      data: { favorite_count: _.inc(1) }
    })

  return { code: 0, message: '收藏成功', data: { dishId } }
}

/**
 * 取消收藏
 */
async function removeFavorite(event, wxContext) {
  const { dishId } = event
  const userOpenid = wxContext.OPENID

  if (!dishId) {
    return { code: -1, message: '菜品ID不能为空', data: null }
  }

  // 删除收藏记录
  await db.collection(FAVORITES_COL)
    .where({ user_openid: userOpenid, dish_id: dishId })
    .remove()

  // 更新用户收藏计数
  await db.collection(PROFILES_COL)
    .where({ user_openid: userOpenid })
    .update({
      data: { favorite_count: _.inc(-1) }
    })

  return { code: 0, message: '取消收藏成功', data: { dishId } }
}

/**
 * 获取收藏列表（联查菜品详情）
 */
async function getFavoriteList(event, wxContext) {
  const { page = 1, pageSize = 20, keyword = '', tags = [] } = event
  const userOpenid = wxContext.OPENID

  // 获取用户收藏的 dish_id 列表
  const favResult = await db.collection(FAVORITES_COL)
    .where({ user_openid: userOpenid })
    .orderBy('created_at', 'desc')
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .get()

  if (favResult.data.length === 0) {
    return {
      code: 0,
      message: 'success',
      data: { list: [], total: 0 }
    }
  }

  const dishIds = favResult.data.map(f => f.dish_id)

  // 联查菜品详情
  let dishQuery = db.collection(DISHES_COL).where({
    _id: _.in(dishIds)
  })

  // 关键词搜索
  if (keyword) {
    dishQuery = db.collection(DISHES_COL).where({
      _id: _.in(dishIds),
      name: db.RegExp({ regexp: keyword, options: 'i' })
    })
  }

  // 标签过滤
  if (tags && tags.length > 0) {
    dishQuery = dishQuery.where({
      tags: _.elemMatch(tags)
    })
  }

  const dishResult = await dishQuery.get()

  // 获取总数
  const countResult = await db.collection(FAVORITES_COL)
    .where({ user_openid: userOpenid })
    .count()

  return {
    code: 0,
    message: 'success',
    data: {
      list: dishResult.data,
      total: countResult.total,
      page,
      pageSize
    }
  }
}

/**
 * 检查是否已收藏
 */
async function checkFavorite(event, wxContext) {
  const { dishId } = event
  const userOpenid = wxContext.OPENID

  if (!dishId) {
    return { code: -1, message: '菜品ID不能为空', data: null }
  }

  const result = await db.collection(FAVORITES_COL)
    .where({ user_openid: userOpenid, dish_id: dishId })
    .count()

  return {
    code: 0,
    message: 'success',
    data: { isFavorited: result.total > 0 }
  }
}
