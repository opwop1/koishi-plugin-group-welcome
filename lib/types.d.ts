/** 延迟模式 */
export type DelayMode = 'sliding' | 'fixed';
/** 欢迎消息配置 */
export interface WelcomeMessageConfig {
    guildId: string;
    message: string;
    delaySeconds: number;
}
/** 退群消息发送位置 */
export type LeaveForwardMode = 'source' | 'custom' | 'both';
/** 离开消息配置 */
export interface LeaveMessageConfig {
    guildId: string;
    message: string;
    delaySeconds: number;
    /** 发送位置：source 原群 / custom 指定群 / both 原群+指定群 */
    forwardMode: LeaveForwardMode;
    /** 转发目标群组/频道 ID，支持逗号、空格、换行分隔多个 */
    forwardTargets: string;
}
/** 单个 Bot 的配置 */
export interface BotConfig {
    platform: string;
    botId: string;
    delayMode: DelayMode;
    welcomeMessages: WelcomeMessageConfig[];
    leaveMessages: LeaveMessageConfig[];
}
/** 资源访问配置 */
export interface ResourceConfig {
    /** 是否允许本地文件/图片资源（file:// 或本地路径），默认关闭以确保安全 */
    allowLocalResources: boolean;
}
/** 插件配置 */
export interface Config {
    bots: BotConfig[];
    debug: boolean;
    verboseLogging: boolean;
    resource: ResourceConfig;
}
/** 单条入群事件数据（用于延迟发送） */
export interface WelcomeEventData {
    userId: string;
    userName: string;
    timestamp: number;
}
/** 单条退群事件数据（用于延迟发送） */
export interface LeaveEventData {
    userId: string;
    userName: string;
    timestamp: number;
}
