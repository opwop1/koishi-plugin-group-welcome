import { Context, h, Session } from 'koishi';
import type { WelcomeEventData, LeaveEventData, ResourceConfig } from './types';
/**
 * 格式化消息，替换变量并转换为 Koishi 消息元素
 * 支持的变量：
 * - {user}: 用户昵称
 * - {id}: 用户 ID
 * - {group_id}: 群组 ID
 * - {group}: 群组名称
 * - {time}: 当前时间
 * - {at}: @该用户
 * - {avatar}: 用户头像
 * - {group_count}: 群组人数
 * - {hitokoto}: 一言
 * - {br}: 换行符
 * - {imageURL="..."}: 插入图片，支持本地路径、file URL、http(s) URL
 */
export declare function formatMessage(ctx: Context, session: Session, markdownText: string, resourceConfig?: ResourceConfig): Promise<h[]>;
/**
 * 批量格式化消息，用于延迟合并发送
 *
 * 变量处理规则：
 * - {user}: 合并所有用户名，用顿号分隔（退群事件中若同时存在{id}则忽略此项）
 * - {id}: 合并所有用户ID，用顿号分隔
 * - {at}: 合并所有 @ 元素
 * - {avatar}: 合并所有用户头像（换行分隔）
 * - {group_count}: 获取最新群人数
 * - {time}: 使用最后事件的时间
 * - {group}: 获取群组名称
 * - {group_id}: 群组ID
 * - {hitokoto}: 只获取一次
 * - {br}: 换行符
 * - {imageURL="..."}: 插入图片（不做特殊合并，与单条消息行为一致）
 *
 * @param ctx Context
 * @param session 最后一个事件的 session（用于获取 bot 和群组信息）
 * @param markdownText 消息模板
 * @param events 事件列表（入群或退群）
 * @param isLeaveEvent 是否为退群事件
 * @param resourceConfig 资源访问配置
 */
export declare function formatBatchMessage(ctx: Context, session: Session, markdownText: string, events: (WelcomeEventData | LeaveEventData)[], isLeaveEvent: boolean, resourceConfig?: ResourceConfig): Promise<h[]>;
