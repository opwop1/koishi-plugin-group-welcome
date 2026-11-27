// src/types.ts

/** 延迟模式 */
export type DelayMode = 'sliding' | 'fixed'

/** 欢迎消息配置 */
export interface WelcomeMessageConfig {
  guildId: string        // 群组/频道 ID
  message: string        // 欢迎消息
  delaySeconds: number   // 延迟发送时间（秒），0 表示立即发送
}

/** 退群消息发送位置 */
export type LeaveForwardMode = 'source' | 'custom' | 'both'

/** 离开消息配置 */
export interface LeaveMessageConfig {
  guildId: string        // 群组/频道 ID（监听退群事件的群）
  message: string        // 离开消息
  delaySeconds: number   // 延迟发送时间（秒），0 表示立即发送
  /** 发送位置：source 原群 / custom 指定群 / both 原群+指定群 */
  forwardMode: LeaveForwardMode
  /** 转发目标群组/频道 ID，支持逗号、空格、换行分隔多个 */
  forwardTargets: string
}

/** 单个 Bot 的配置 */
export interface BotConfig {
  platform: string                       // 平台名称（如 onebot / discord / telegram）
  botId: string                          // Bot 自身账号 ID（selfId）
  delayMode: DelayMode                   // 延迟模式：sliding（滑动窗口）或 fixed（固定窗口）
  welcomeMessages: WelcomeMessageConfig[]   // 欢迎消息列表 (table 展示)
  leaveMessages: LeaveMessageConfig[]      // 离开消息列表 (table 展示)
}

/** 资源访问配置 */
export interface ResourceConfig {
  /** 是否允许本地文件/图片资源（file:// 或本地路径），默认关闭以确保安全 */
  allowLocalResources: boolean
}

/** 插件配置 */
export interface Config {
  bots: BotConfig[]
  debug: boolean                          // 是否输出调试日志
  verboseLogging: boolean                  // 显示详细日志
  resource: ResourceConfig                 // 资源访问配置
}

/** 单条入群事件数据（用于延迟发送） */
export interface WelcomeEventData {
  userId: string
  userName: string
  timestamp: number
}

/** 单条退群事件数据（用于延迟发送） */
export interface LeaveEventData {
  userId: string
  userName: string
  timestamp: number
}
