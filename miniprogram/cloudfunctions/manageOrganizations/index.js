// 云函数入口文件 - manageOrganizations
// 组织管理：创建、列表、详情、更新、删除
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command
const ORGS_COL = 'gourmet_organizations'
const MEMBERS_COL = 'gourmet_organization_members'

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { action } = event

  try {
    switch (action) {
      case 'create':
        return await createOrganization(event, wxContext)
      case 'getList':
        return await getOrgList(event, wxContext)
      case 'getDetail':
        return await getOrgDetail(event, wxContext)
      case 'update':
        return await updateOrganization(event, wxContext)
      case 'delete':
        return await deleteOrganization(event, wxContext)
      default:
        return {
          code: -1,
          message: `未知操作: ${action}`,
          data: null
        }
    }
  } catch (err) {
    console.error('manageOrganizations error:', err)
    return {
      code: -1,
      message: err.message || '服务器错误',
      data: null
    }
  }
}

/**
 * 创建组织
 */
async function createOrganization(event, wxContext) {
  const { name, description } = event
  const userOpenid = wxContext.OPENID

  if (!name) {
    return { code: -1, message: '组织名称不能为空', data: null }
  }

  // 创建组织
  const orgData = {
    name,
    description: description || '',
    invite_code: generateInviteCode(),
    created_by: userOpenid,
    created_at: db.serverDate(),
    updated_at: db.serverDate()
  }

  const orgResult = await db.collection(ORGS_COL).add({
    data: orgData
  })

  // 自动添加创建者为 OWNER
  await db.collection(MEMBERS_COL).add({
    data: {
      organization_id: orgResult._id,
      user_openid: userOpenid,
      role: 'OWNER',
      created_at: db.serverDate(),
      updated_at: db.serverDate()
    }
  })

  return {
    code: 0,
    message: '创建成功',
    data: { _id: orgResult._id, ...orgData }
  }
}

/**
 * 获取用户所属组织列表
 */
async function getOrgList(event, wxContext) {
  const userOpenid = wxContext.OPENID

  // 先获取用户所属的组织 ID 列表
  const memberResult = await db.collection(MEMBERS_COL)
    .where({ user_openid: userOpenid })
    .get()

  if (memberResult.data.length === 0) {
    return {
      code: 0,
      message: 'success',
      data: { list: [] }
    }
  }

  const orgIds = memberResult.data.map(m => m.organization_id)
  const roleMap = {}
  memberResult.data.forEach(m => {
    roleMap[m.organization_id] = m.role
  })

  // 获取组织详情
  const orgResult = await db.collection(ORGS_COL)
    .where({ _id: _.in(orgIds) })
    .get()

  // 组合数据
  const list = orgResult.data.map(org => ({
    ...org,
    my_role: roleMap[org._id] || 'MEMBER'
  }))

  return {
    code: 0,
    message: 'success',
    data: { list }
  }
}

/**
 * 获取组织详情（含成员列表）
 */
async function getOrgDetail(event, wxContext) {
  const { orgId } = event

  if (!orgId) {
    return { code: -1, message: '组织ID不能为空', data: null }
  }

  const orgResult = await db.collection(ORGS_COL).doc(orgId).get()

  if (!orgResult.data) {
    return { code: -1, message: '组织不存在', data: null }
  }

  // 获取成员列表
  const memberResult = await db.collection(MEMBERS_COL)
    .where({ organization_id: orgId })
    .get()

  return {
    code: 0,
    message: 'success',
    data: {
      ...orgResult.data,
      members: memberResult.data
    }
  }
}

/**
 * 更新组织信息
 */
async function updateOrganization(event, wxContext) {
  const { orgId, name, description } = event

  if (!orgId) {
    return { code: -1, message: '组织ID不能为空', data: null }
  }

  const updateData = { updated_at: db.serverDate() }
  if (name !== undefined) updateData.name = name
  if (description !== undefined) updateData.description = description

  await db.collection(ORGS_COL).doc(orgId).update({
    data: updateData
  })

  return {
    code: 0,
    message: '更新成功',
    data: { _id: orgId, ...updateData }
  }
}

/**
 * 删除组织
 */
async function deleteOrganization(event, wxContext) {
  const { orgId } = event
  const userOpenid = wxContext.OPENID

  if (!orgId) {
    return { code: -1, message: '组织ID不能为空', data: null }
  }

  // 检查是否是 OWNER
  const memberResult = await db.collection(MEMBERS_COL)
    .where({ organization_id: orgId, user_openid: userOpenid, role: 'OWNER' })
    .count()

  if (memberResult.total === 0) {
    return { code: -1, message: '只有创建者可以删除组织', data: null }
  }

  // 删除组织
  await db.collection(ORGS_COL).doc(orgId).remove()

  // 删除所有成员
  await db.collection(MEMBERS_COL)
    .where({ organization_id: orgId })
    .remove()

  return {
    code: 0,
    message: '删除成功',
    data: { _id: orgId }
  }
}

/**
 * 生成 6 位邀请码
 */
function generateInviteCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}
