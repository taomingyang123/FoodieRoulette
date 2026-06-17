// 云函数入口文件 - manageDishes
// 菜品管理：随机推荐、添加菜品、获取列表
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command
const COLLECTION_NAME = 'gourmet_dishes'

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { action } = event

  try {
    switch (action) {
      case 'getRandom':
        return await getRandomDish(event, wxContext)
      case 'add':
        return await addDish(event, wxContext)
      case 'getList':
        return await getDishList(event, wxContext)
      case 'getDetail':
        return await getDishDetail(event, wxContext)
      case 'update':
        return await updateDish(event, wxContext)
      case 'delete':
        return await deleteDish(event, wxContext)
      default:
        return {
          code: -1,
          message: `未知操作: ${action}`,
          data: null
        }
    }
  } catch (err) {
    console.error('manageDishes error:', err)
    return {
      code: -1,
      message: err.message || '服务器错误',
      data: null
    }
  }
}

/**
 * 获取随机菜品
 */
async function getRandomDish(event, wxContext) {
  const { count = 1, tags = [], organizationId } = event

  let query = db.collection(COLLECTION_NAME)

  // 按标签筛选
  if (tags && tags.length > 0) {
    query = query.where({
      tags: _.elemMatch(tags)
    })
  }

  // 按组织筛选
  if (organizationId) {
    query = query.where({
      organization_id: organizationId
    })
  }

  // 获取总数
  const countResult = await query.count()
  const total = countResult.total

  if (total === 0) {
    return {
      code: 0,
      message: '暂无菜品数据',
      data: null
    }
  }

  // 随机获取
  const random = Math.floor(Math.random() * total)
  const result = await query.skip(random).limit(count).get()

  if (result.data.length === 0) {
    return {
      code: 0,
      message: '获取菜品失败',
      data: null
    }
  }

  return {
    code: 0,
    message: 'success',
    data: count === 1 ? result.data[0] : result.data
  }
}

/**
 * 添加菜品
 */
async function addDish(event, wxContext) {
  const { name, description, cover_image, steps, tags, organizationId } = event

  if (!name) {
    return {
      code: -1,
      message: '菜品名称不能为空',
      data: null
    }
  }

  const dishData = {
    name,
    description: description || '',
    cover_image: cover_image || '',
    steps: steps || [],
    tags: tags || [],
    organization_id: organizationId || '',
    created_at: db.serverDate(),
    updated_at: db.serverDate()
  }

  const result = await db.collection(COLLECTION_NAME).add({
    data: dishData
  })

  return {
    code: 0,
    message: '添加成功',
    data: {
      _id: result._id,
      ...dishData
    }
  }
}

/**
 * 获取菜品列表
 */
async function getDishList(event, wxContext) {
  const { page = 1, pageSize = 20, tags = [], keyword = '', organizationId } = event

  let query = db.collection(COLLECTION_NAME)

  // 按标签筛选
  if (tags && tags.length > 0) {
    query = query.where({
      tags: _.elemMatch(tags)
    })
  }

  // 按关键词搜索
  if (keyword) {
    query = query.where(_.or([
      { name: db.RegExp({ regexp: keyword, options: 'i' }) },
      { description: db.RegExp({ regexp: keyword, options: 'i' }) }
    ]))
  }

  // 按组织筛选
  if (organizationId) {
    query = query.where({
      organization_id: organizationId
    })
  }

  // 分页
  const skip = (page - 1) * pageSize
  const result = await query.skip(skip).limit(pageSize).orderBy('created_at', 'desc').get()

  // 获取总数
  const countResult = await query.count()

  return {
    code: 0,
    message: 'success',
    data: {
      list: result.data,
      total: countResult.total,
      page,
      pageSize
    }
  }
}

/**
 * 获取菜品详情
 */
async function getDishDetail(event, wxContext) {
  const { dishId } = event

  if (!dishId) {
    return {
      code: -1,
      message: '菜品ID不能为空',
      data: null
    }
  }

  const result = await db.collection(COLLECTION_NAME).doc(dishId).get()

  if (!result.data) {
    return {
      code: -1,
      message: '菜品不存在',
      data: null
    }
  }

  return {
    code: 0,
    message: 'success',
    data: result.data
  }
}

/**
 * 更新菜品
 */
async function updateDish(event, wxContext) {
  const { dishId, name, description, cover_image, steps, tags } = event

  if (!dishId) {
    return {
      code: -1,
      message: '菜品ID不能为空',
      data: null
    }
  }

  const updateData = {
    updated_at: db.serverDate()
  }

  if (name !== undefined) updateData.name = name
  if (description !== undefined) updateData.description = description
  if (cover_image !== undefined) updateData.cover_image = cover_image
  if (steps !== undefined) updateData.steps = steps
  if (tags !== undefined) updateData.tags = tags

  await db.collection(COLLECTION_NAME).doc(dishId).update({
    data: updateData
  })

  return {
    code: 0,
    message: '更新成功',
    data: { _id: dishId, ...updateData }
  }
}

/**
 * 删除菜品
 */
async function deleteDish(event, wxContext) {
  const { dishId } = event

  if (!dishId) {
    return {
      code: -1,
      message: '菜品ID不能为空',
      data: null
    }
  }

  await db.collection(COLLECTION_NAME).doc(dishId).remove()

  return {
    code: 0,
    message: '删除成功',
    data: { _id: dishId }
  }
}
