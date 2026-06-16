// 云函数入口文件 - initDatabase
// 初始化云数据库集合与示例数据
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 项目 key（用于集合名前缀，避免不同项目集合冲突）
// 从 appid 提取前 8 位作为项目标识
const PROJECT_KEY = 'gourmet'

// 集合配置：原始集合名 -> 示例数据
const COLLECTIONS = {
  dishes: [
    {
      name: '番茄炒蛋',
      description: '经典家常菜，酸甜可口',
      cover_image: '',
      steps: [
        { step_num: 1, text: '番茄切块，鸡蛋打散', image: '' },
        { step_num: 2, text: '热油炒蛋，盛出备用', image: '' },
        { step_num: 3, text: '炒番茄出汁，加入鸡蛋翻炒', image: '' }
      ],
      tags: ['易烹饪', '家常菜'],
      organization_id: 'org_demo_001'
    },
    {
      name: '红烧肉',
      description: '入口即化的经典硬菜',
      cover_image: '',
      steps: [
        { step_num: 1, text: '五花肉切块焯水', image: '' },
        { step_num: 2, text: '炒糖色，放入五花肉翻炒', image: '' },
        { step_num: 3, text: '加入调料，小火慢炖1小时', image: '' }
      ],
      tags: ['招牌菜', '硬菜'],
      organization_id: 'org_demo_001'
    },
    {
      name: '清炒时蔬',
      description: '清淡爽口的健康选择',
      cover_image: '',
      steps: [
        { step_num: 1, text: '蔬菜洗净切段', image: '' },
        { step_num: 2, text: '热油快炒，加盐调味', image: '' }
      ],
      tags: ['易烹饪', '素食', '快手菜'],
      organization_id: 'org_demo_001'
    }
  ],

  organizations: [
    {
      name: '太明阳的家',
    }
  ],

  organization_members: [
    {
      organization_id: 'org_demo_001',
      user_openid: 'openid_demo_001',
      role: 'OWNER'
    }
  ],

  order_records: [
    {
      organization_id: 'org_demo_001',
      user_openid: 'openid_demo_001',
      dish_ids: [],
      meal_date: '2026-06-16',
      meal_type: 'DINNER'
    }
  ],

  gourmet_diaries: [
    {
      user_openid: 'openid_demo_001',
      organization_id: 'org_demo_001',
      image_url: '',
      record_date: '2026-06-16',
      meal_type: 'DINNER',
      note: '今天尝试了新菜谱，味道不错！'
    }
  ],

  favorites: [
    {
      user_openid: 'openid_demo_001',
      dish_id: 'dish_demo_001'
    }
  ],

  user_profiles: [
    {
      current_organization_id: 'org_demo_001',
      theme_mode: 'LIGHT',
      gourmet_tags: ['#深夜食堂常客', '#家常菜爱好者'],
      diary_count: 0,
      favorite_count: 0,
      follow_count: 0,
      follower_count: 0
    }
  ],

  follows: [
    {
      follower_openid: 'openid_demo_001',
      followed_openid: 'openid_demo_002'
    }
  ]
}

/**
 * 创建集合（如果不存在）
 * @param {string} collectionName 带前缀的集合名
 */
async function createCollectionIfNotExists(collectionName) {
  try {
    // 尝试获取集合信息，如果不存在会报错
    await db.collection(collectionName).limit(1).get()
    return { exists: true }
  } catch (err) {
    // 集合不存在，尝试创建
    if (err.errCode === -502005 || err.message.includes('not exists')) {
      try {
        await db.createCollection(collectionName)
        return { exists: false, created: true }
      } catch (createErr) {
        // 创建也可能失败（权限问题等）
        return { exists: false, created: false, error: createErr }
      }
    }
    // 其他错误
    return { exists: false, created: false, error: err }
  }
}

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const results = {}

  try {
    // 遍历所有集合，逐个初始化
    for (const [rawName, sampleData] of Object.entries(COLLECTIONS)) {
      // 加上项目 key 前缀
      const collectionName = `${PROJECT_KEY}_${rawName}`

      try {
        // 1. 尝试创建集合
        const createResult = await createCollectionIfNotExists(collectionName)

        if (createResult.error) {
          results[collectionName] = {
            status: 'error',
            message: `创建集合失败: ${createResult.error.message}`,
            error: createResult.error
          }
          continue
        }

        // 2. 检查集合是否已有数据
        const collection = db.collection(collectionName)
        const countResult = await collection.count()
        const totalCount = countResult.total

        if (totalCount > 0) {
          results[collectionName] = {
            status: 'skipped',
            message: `已有 ${totalCount} 条数据，跳过初始化`,
            count: totalCount
          }
          continue
        }

        // 3. 插入示例数据
        const insertPromises = sampleData.map(data => {
          return collection.add({
            data: {
              ...data,
              created_at: db.serverDate(),
              updated_at: db.serverDate()
            }
          })
        })

        const insertResults = await Promise.all(insertPromises)

        results[collectionName] = {
          status: 'success',
          message: `${createResult.created ? '新建集合并' : ''}成功插入 ${insertResults.length} 条示例数据`,
          count: insertResults.length,
          ids: insertResults.map(r => r._id)
        }
      } catch (err) {
        results[collectionName] = {
          status: 'error',
          message: err.message || '初始化失败',
          error: err
        }
      }
    }

    // 统计结果
    const successCount = Object.values(results).filter(r => r.status === 'success').length
    const skippedCount = Object.values(results).filter(r => r.status === 'skipped').length
    const errorCount = Object.values(results).filter(r => r.status === 'error').length

    return {
      code: 0,
      message: `初始化完成：${successCount} 个集合成功，${skippedCount} 个已存在跳过，${errorCount} 个失败`,
      data: results,
      openid: wxContext.OPENID
    }
  } catch (err) {
    console.error('initDatabase error:', err)
    return {
      code: -1,
      message: err.message || '初始化过程中发生错误',
      data: results
    }
  }
}
