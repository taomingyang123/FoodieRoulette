// 云函数入口文件 - manageDiaries
// 美食日记管理：新增、列表、详情、删除
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command
const DIARIES_COL = 'gourmet_diaries'
const PROFILES_COL = 'gourmet_user_profiles'

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { action } = event

  try {
    switch (action) {
      case 'add':
        return await addDiary(event, wxContext)
      case 'getList':
        return await getDiaryList(event, wxContext)
      case 'getDetail':
        return await getDiaryDetail(event, wxContext)
      case 'delete':
        return await deleteDiary(event, wxContext)
      default:
        return {
          code: -1,
          message: `未知操作: ${action}`,
          data: null
        }
    }
  } catch (err) {
    console.error('manageDiaries error:', err)
    return {
      code: -1,
      message: err.message || '服务器错误',
      data: null
    }
  }
}

/**
 * 新增日记
 */
async function addDiary(event, wxContext) {
  const { image_url, record_date, meal_type, note } = event
  const userOpenid = wxContext.OPENID

  if (!record_date) {
    return { code: -1, message: '记录日期不能为空', data: null }
  }

  const diaryData = {
    user_openid: userOpenid,
    organization_id: '',
    image_url: image_url || '',
    record_date,
    meal_type: meal_type || 'DINNER',
    note: note || '',
    created_at: db.serverDate(),
    updated_at: db.serverDate()
  }

  const result = await db.collection(DIARIES_COL).add({
    data: diaryData
  })

  // 更新用户日记计数
  await db.collection(PROFILES_COL)
    .where({ user_openid: userOpenid })
    .update({
      data: { diary_count: _.inc(1) }
    })

  return {
    code: 0,
    message: '添加成功',
    data: { _id: result._id, ...diaryData }
  }
}

/**
 * 获取日记列表
 */
async function getDiaryList(event, wxContext) {
  const { page = 1, pageSize = 20 } = event
  const userOpenid = wxContext.OPENID

  const skip = (page - 1) * pageSize
  const result = await db.collection(DIARIES_COL)
    .where({ user_openid: userOpenid })
    .orderBy('record_date', 'desc')
    .skip(skip)
    .limit(pageSize)
    .get()

  const countResult = await db.collection(DIARIES_COL)
    .where({ user_openid: userOpenid })
    .count()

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
 * 获取日记详情
 */
async function getDiaryDetail(event, wxContext) {
  const { diaryId } = event

  if (!diaryId) {
    return { code: -1, message: '日记ID不能为空', data: null }
  }

  const result = await db.collection(DIARIES_COL).doc(diaryId).get()

  if (!result.data) {
    return { code: -1, message: '日记不存在', data: null }
  }

  return {
    code: 0,
    message: 'success',
    data: result.data
  }
}

/**
 * 删除日记
 */
async function deleteDiary(event, wxContext) {
  const { diaryId } = event
  const userOpenid = wxContext.OPENID

  if (!diaryId) {
    return { code: -1, message: '日记ID不能为空', data: null }
  }

  await db.collection(DIARIES_COL).doc(diaryId).remove()

  // 更新用户日记计数
  await db.collection(PROFILES_COL)
    .where({ user_openid: userOpenid })
    .update({
      data: { diary_count: _.inc(-1) }
    })

  return {
    code: 0,
    message: '删除成功',
    data: { _id: diaryId }
  }
}
