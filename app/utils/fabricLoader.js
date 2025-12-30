/**
 * Fabric.js 动态加载器
 * 用于按需加载 fabric.js，减少初始包大小
 */

let fabricModule = null
let loadingPromise = null

/**
 * 动态加载 fabric.js
 * @returns {Promise<typeof import('fabric')>}
 */
export async function loadFabric() {
  // 如果已经加载，直接返回
  if (fabricModule) {
    return fabricModule
  }

  // 如果正在加载，返回加载中的 Promise
  if (loadingPromise) {
    return loadingPromise
  }

  // 开始加载
  loadingPromise = import('fabric').then((module) => {
    fabricModule = module
    if (typeof window !== 'undefined') {
      window.fabric = module
    }
    return module
  })

  return loadingPromise
}

/**
 * 获取已加载的 fabric 模块（如果已加载）
 * @returns {typeof import('fabric') | null}
 */
export function getFabric() {
  return fabricModule
}

/**
 * 检查 fabric 是否已加载
 * @returns {boolean}
 */
export function isFabricLoaded() {
  return fabricModule !== null
}

