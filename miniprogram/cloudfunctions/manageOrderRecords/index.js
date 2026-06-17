// 云函数入口文件 - manageOrderRecords
// 点菜记录管理：新增、列表、删除
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command
const RECORDS_COL = 'gourmet_order_records'
const DISHES_COL = 'gourmet_dishes'

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { action } = event

  try {
    switch (action) {
      case 'add':
        return await addRecord(event, wxContext)
      case 'getList':
        return await getRecordList(event, wxContext)
      case 'delete':
        return await deleteRecord(event, wxContext)
      default:
        return {
          code: -1,
          message: `未知操作: ${action}`,
          data: null
        }
    }
  } catch (err) {
    console.error('manageOrderRecords error:', err)
    return {
      code: -1,
      message: err.message || '服务器错误',
      data: null
    }
  }
}

/**
 * 新增点菜记录
 */
async function addRecord(event, wxContext) {
  const { dish_ids = [], meal_date, meal_type } = event
  const userOpenid = wxContext.OPENID

  if (!meal_date) {
    return { code: -1, message: '用餐日期不能为空', data: null }
  }

  const recordData = {
    user_openid: userOpenid,
    organization_id: '',
    dish_ids,
    meal_date,
    meal_type: meal_type || 'DINNER',
    created_at: db.serverDate(),
    updated_at: db.serverDate()
  }

  const result = await db.collection(RECORDS_COL).add({
    data: recordData
  })

  return {
    code: 0,
    message: '添加成功',
    data: { _id: result._id, ...recordData }
  }
}

/**
 * 获取点菜记录列表（联查菜品名）
 */
async function getRecordList(event, wxContext) {
  const { page = 1, pageSize = 20 } = event
  const userOpenid = wxContext.OPENID

  const skip = (page - 1) * pageSize
  const result = await db.collection(RECORDS_COL)
    .where({ user_openid: userOpenid })
    .orderBy('meal_date', 'desc')
    .skip(skip)
    .limit(pageSize)
    .get()

  // 联查菜品名称
  const records = []
  for (const record of result.data) {
    let dishNames = []
    if (record.dish_ids && record.dish_ids.length > 0) {
      const dishResult = await db.collection(DISHES_COL)
        .where({ _id: _.in(record.dish_ids) })
        .field({ name: true })
        .get()
      dishNames = dishResult.data.map(d => d.name)
    }
    records.push({ ...record, dish_names: dishNames })
  }

  const countResult = await db.collection(RECORDS_COL)
    .where({ user_openid: userOpenid })
    .count()

  return {
    code: 0,
    message: 'success',
    data: {
      list: records,
      total: countResult.total,
      page,
      pageSize
    }
  }
}

/**
 * 删除点菜记录
 */
async function deleteRecord(event, wxContext) {
  const { recordId } = event

  if (!recordId) {
    return { code: -1, message: '记录ID不能为空', data: null }
  }

  await db.collection(RECORDS_COL).doc(recordId).remove()

  return {
    code: 0,
    message: '删除成功',
    data: { _id: recordId }
  }
}
