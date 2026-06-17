// 云函数入口文件 - manageMembers
// 组织成员管理：加入、移除、列表、更新角色
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command
const MEMBERS_COL = 'gourmet_organization_members'
const ORGS_COL = 'gourmet_organizations'

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { action } = event

  try {
    switch (action) {
      case 'join':
        return await joinOrganization(event, wxContext)
      case 'leave':
        return await leaveOrganization(event, wxContext)
      case 'remove':
        return await removeMember(event, wxContext)
      case 'getMembers':
        return await getMembers(event, wxContext)
      case 'updateRole':
        return await updateRole(event, wxContext)
      default:
        return {
          code: -1,
          message: `未知操作: ${action}`,
          data: null
        }
    }
  } catch (err) {
    console.error('manageMembers error:', err)
    return {
      code: -1,
      message: err.message || '服务器错误',
      data: null
    }
  }
}

/**
 * 通过邀请码加入组织
 */
async function joinOrganization(event, wxContext) {
  const { invite_code } = event
  const userOpenid = wxContext.OPENID

  if (!invite_code) {
    return { code: -1, message: '邀请码不能为空', data: null }
  }

  // 查找组织
  const orgResult = await db.collection(ORGS_COL)
    .where({ invite_code })
    .get()

  if (orgResult.data.length === 0) {
    return { code: -1, message: '邀请码无效', data: null }
  }

  const org = orgResult.data[0]

  // 检查是否已是成员
  const existingMember = await db.collection(MEMBERS_COL)
    .where({
      organization_id: org._id,
      user_openid: userOpenid
    })
    .count()

  if (existingMember.total > 0) {
    return { code: 0, message: '已经是组织成员', data: { organization_id: org._id } }
  }

  // 添加成员
  await db.collection(MEMBERS_COL).add({
    data: {
      organization_id: org._id,
      user_openid: userOpenid,
      role: 'MEMBER',
      created_at: db.serverDate(),
      updated_at: db.serverDate()
    }
  })

  return {
    code: 0,
    message: '加入成功',
    data: {
      organization_id: org._id,
      organization_name: org.name
    }
  }
}

/**
 * 退出组织
 */
async function leaveOrganization(event, wxContext) {
  const { orgId } = event
  const userOpenid = wxContext.OPENID

  if (!orgId) {
    return { code: -1, message: '组织ID不能为空', data: null }
  }

  // 检查是否是 OWNER（OWNER 不能退出）
  const memberResult = await db.collection(MEMBERS_COL)
    .where({
      organization_id: orgId,
      user_openid: userOpenid,
      role: 'OWNER'
    })
    .count()

  if (memberResult.total > 0) {
    return { code: -1, message: '创建者不能退出组织，请先转让所有权', data: null }
  }

  // 移除成员
  await db.collection(MEMBERS_COL)
    .where({
      organization_id: orgId,
      user_openid: userOpenid
    })
    .remove()

  return {
    code: 0,
    message: '退出成功',
    data: { organization_id: orgId }
  }
}

/**
 * 移除成员（仅 OWNER 可操作）
 */
async function removeMember(event, wxContext) {
  const { orgId, targetOpenid } = event
  const userOpenid = wxContext.OPENID

  if (!orgId || !targetOpenid) {
    return { code: -1, message: '参数不完整', data: null }
  }

  // 检查操作者是否是 OWNER
  const ownerCheck = await db.collection(MEMBERS_COL)
    .where({
      organization_id: orgId,
      user_openid: userOpenid,
      role: 'OWNER'
    })
    .count()

  if (ownerCheck.total === 0) {
    return { code: -1, message: '只有管理员可以移除成员', data: null }
  }

  // 不能移除自己
  if (targetOpenid === userOpenid) {
    return { code: -1, message: '不能移除自己', data: null }
  }

  // 移除成员
  await db.collection(MEMBERS_COL)
    .where({
      organization_id: orgId,
      user_openid: targetOpenid
    })
    .remove()

  return {
    code: 0,
    message: '移除成功',
    data: { organization_id: orgId, target_openid: targetOpenid }
  }
}

/**
 * 获取组织成员列表
 */
async function getMembers(event, wxContext) {
  const { orgId } = event

  if (!orgId) {
    return { code: -1, message: '组织ID不能为空', data: null }
  }

  const result = await db.collection(MEMBERS_COL)
    .where({ organization_id: orgId })
    .get()

  return {
    code: 0,
    message: 'success',
    data: { list: result.data }
  }
}

/**
 * 更新成员角色
 */
async function updateRole(event, wxContext) {
  const { orgId, targetOpenid, role } = event
  const userOpenid = wxContext.OPENID

  if (!orgId || !targetOpenid || !role) {
    return { code: -1, message: '参数不完整', data: null }
  }

  // 检查操作者是否是 OWNER
  const ownerCheck = await db.collection(MEMBERS_COL)
    .where({
      organization_id: orgId,
      user_openid: userOpenid,
      role: 'OWNER'
    })
    .count()

  if (ownerCheck.total === 0) {
    return { code: -1, message: '只有管理员可以更新角色', data: null }
  }

  // 更新角色
  await db.collection(MEMBERS_COL)
    .where({
      organization_id: orgId,
      user_openid: targetOpenid
    })
    .update({
      data: { role, updated_at: db.serverDate() }
    })

  return {
    code: 0,
    message: '更新成功',
    data: { organization_id: orgId, target_openid: targetOpenid, role }
  }
}
