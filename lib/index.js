var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  Config: () => ConfigSchema,
  apply: () => apply,
  name: () => name,
  usage: () => usage
});
module.exports = __toCommonJS(index_exports);

// src/messages.ts
var import_koishi = require("koishi");
var import_koishi_plugin_markdown = require("koishi-plugin-markdown");
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");
var import_node_url = require("node:url");
var IMAGE_TAG_REGEX = /\{imageURL=(["'])(.*?)\1\}/gi;
var REMOTE_URL_REGEX = /^https?:\/\//i;
var FILE_URL_REGEX = /^file:\/\//i;
var IMAGE_PLACEHOLDER_PREFIX = "\0MBWGWM_IMAGE_";
function parseImageTags(text, resourceConfig) {
  const imageElements = [];
  let processedText = text;
  let counter = 0;
  IMAGE_TAG_REGEX.lastIndex = 0;
  const matches = [];
  for (const m of text.matchAll(IMAGE_TAG_REGEX)) {
    matches.push({ match: m[0], url: m[2] });
  }
  for (const { match, url } of matches) {
    const placeholder = `${IMAGE_PLACEHOLDER_PREFIX}${counter}`;
    const element = resolveImageElement(url, resourceConfig);
    imageElements.push({ placeholder, element });
    processedText = processedText.replace(match, placeholder);
    counter++;
  }
  return { processedText, imageElements };
}
__name(parseImageTags, "parseImageTags");
function resolveImageElement(rawUrl, resourceConfig) {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return import_koishi.h.text("[图片URL为空]");
  }
  try {
    if (REMOTE_URL_REGEX.test(trimmed)) {
      return import_koishi.h.image(trimmed);
    }
    if (FILE_URL_REGEX.test(trimmed)) {
      if (!resourceConfig?.allowLocalResources) {
        return import_koishi.h.text(`[本地图片已禁用: ${trimmed}]`);
      }
      const localPath = (0, import_node_url.fileURLToPath)(trimmed);
      if (!(0, import_node_fs.existsSync)(localPath)) {
        return import_koishi.h.text(`[本地文件不存在: ${trimmed}]`);
      }
      return import_koishi.h.image(trimmed);
    }
    if (!resourceConfig?.allowLocalResources) {
      return import_koishi.h.text(`[本地图片已禁用: ${trimmed}]`);
    }
    const resolvedPath = (0, import_node_path.isAbsolute)(trimmed) ? trimmed : (0, import_node_path.resolve)(process.cwd(), trimmed);
    if (!(0, import_node_fs.existsSync)(resolvedPath)) {
      return import_koishi.h.text(`[本地文件不存在: ${trimmed}]`);
    }
    return import_koishi.h.image((0, import_node_url.pathToFileURL)(resolvedPath).href);
  } catch (error) {
    return import_koishi.h.text(`[图片加载失败: ${trimmed}]`);
  }
}
__name(resolveImageElement, "resolveImageElement");
function replaceImagePlaceholders(elements, imageElements) {
  const result = [];
  for (const element of elements) {
    if (element.type === "text") {
      const text = element.attrs.content;
      if (!text.includes(IMAGE_PLACEHOLDER_PREFIX)) {
        result.push(element);
        continue;
      }
      let remaining = text;
      while (remaining.length > 0) {
        const idx = remaining.indexOf(IMAGE_PLACEHOLDER_PREFIX);
        if (idx === -1) {
          result.push(import_koishi.h.text(remaining));
          break;
        }
        if (idx > 0) {
          result.push(import_koishi.h.text(remaining.slice(0, idx)));
        }
        const afterPrefix = remaining.slice(idx + IMAGE_PLACEHOLDER_PREFIX.length);
        const numMatch = afterPrefix.match(/^(\d+)/);
        if (numMatch) {
          const num = parseInt(numMatch[1], 10);
          const placeholder = `${IMAGE_PLACEHOLDER_PREFIX}${num}`;
          const imageEntry = imageElements.find((e) => e.placeholder === placeholder);
          if (imageEntry) {
            result.push(imageEntry.element);
          } else {
            result.push(import_koishi.h.text(placeholder));
          }
          remaining = afterPrefix.slice(numMatch[1].length);
        } else {
          result.push(import_koishi.h.text(IMAGE_PLACEHOLDER_PREFIX));
          remaining = afterPrefix;
        }
      }
    } else {
      const newElement = import_koishi.h.jsx(element.type, element.attrs);
      newElement.children = replaceImagePlaceholders(element.children, imageElements);
      newElement.source = element.source;
      result.push(newElement);
    }
  }
  return result;
}
__name(replaceImagePlaceholders, "replaceImagePlaceholders");
function unwrapParagraphs(elements) {
  const result = [];
  const lastEndsWithNewline = /* @__PURE__ */ __name(() => {
    const last = result[result.length - 1];
    return last?.type === "text" && String(last.attrs.content ?? "").endsWith("\n");
  }, "lastEndsWithNewline");
  for (const element of elements) {
    if (element.type === "p" && element.children.length) {
      if (result.length && !lastEndsWithNewline()) {
        result.push(import_koishi.h.text("\n"));
      }
      result.push(...element.children);
    } else {
      result.push(element);
    }
  }
  return result;
}
__name(unwrapParagraphs, "unwrapParagraphs");
function getNotEmptyText(defaultName, ...texts) {
  for (const text of texts) {
    if (text != null && text.length > 0 && text !== defaultName) {
      return text;
    }
  }
  return defaultName ?? "";
}
__name(getNotEmptyText, "getNotEmptyText");
async function hitokoto(ctx) {
  for (let i = 0; i < 3; i++) {
    try {
      const response = await ctx.http.get("https://v1.hitokoto.cn");
      return response.hitokoto;
    } catch (e) {
      if (i === 2) {
        return "";
      }
    }
  }
  return "";
}
__name(hitokoto, "hitokoto");
async function safeGetGroupName(session, guildId, required) {
  if (!required) return session.event.guild?.name ?? "";
  try {
    return (await session.bot.getGuild(guildId))?.name ?? session.event.guild?.name ?? "";
  } catch {
    return session.event.guild?.name ?? "";
  }
}
__name(safeGetGroupName, "safeGetGroupName");
async function safeGetGroupCount(session, guildId, required) {
  if (!required || typeof session.bot.getGuildMemberList !== "function") return "";
  try {
    const list = await session.bot.getGuildMemberList(guildId);
    const count = Array.isArray(list) ? list.length : list.data?.length || 0;
    return count.toString();
  } catch {
    return "";
  }
}
__name(safeGetGroupCount, "safeGetGroupCount");
function transformElement(session, element, parent) {
  if (element.type !== "text") {
    return;
  }
  let text = element.attrs.content;
  while (true) {
    const index = text.indexOf("{at}");
    if (index === -1) {
      break;
    }
    const before = text.slice(0, index);
    const after = text.slice(index + 4);
    parent.push(import_koishi.h.text(before));
    if (session.userId) {
      parent.push(import_koishi.h.at(session.userId));
    }
    text = after;
  }
  parent.push(import_koishi.h.text(text));
}
__name(transformElement, "transformElement");
function transformBatchElements(_session, events, element, parent) {
  if (element.type === "text") {
    let text = element.attrs.content;
    const atIndex = text.indexOf("{at}");
    if (atIndex === -1) {
      parent.push(element);
      return;
    }
    const before = text.slice(0, atIndex);
    const after = text.slice(atIndex + 4);
    if (before) {
      parent.push(import_koishi.h.text(before));
    }
    for (let i = 0; i < events.length; i++) {
      parent.push(import_koishi.h.at(events[i].userId));
      if (i < events.length - 1) {
        parent.push(import_koishi.h.text(" "));
      }
    }
    if (after) {
      parent.push(import_koishi.h.text(after));
    }
  } else {
    const resultElement = import_koishi.h.jsx(element.type, element.attrs);
    resultElement.children = [];
    resultElement.source = element.source;
    for (const child of element.children) {
      transformBatchElements(_session, events, child, resultElement.children);
    }
    parent.push(resultElement);
  }
}
__name(transformBatchElements, "transformBatchElements");
function transformElements(session, element, parent) {
  if (element.type === "text") {
    transformElement(session, element, parent);
    return;
  }
  const resultElement = import_koishi.h.jsx(element.type, element.attrs);
  resultElement.children = [];
  resultElement.source = element.source;
  for (const child of element.children) {
    transformElements(session, child, resultElement.children);
  }
  parent.push(resultElement);
}
__name(transformElements, "transformElements");
async function formatMessage(ctx, session, markdownText, resourceConfig) {
  const guildId = session.event.guild?.id ?? session.guildId ?? "";
  const userId = session.author?.id ?? session.event.user?.id ?? session.userId ?? "";
  const groupName = await safeGetGroupName(session, guildId, markdownText.includes("{group}"));
  const groupMemberCount = await safeGetGroupCount(session, guildId, markdownText.includes("{group_count}"));
  let userName = getNotEmptyText(
    userId,
    session.event?.member?.nick,
    session.event?.member?.name,
    session.event?.user?.nick,
    session.event?.user?.name,
    session.author?.nick,
    session.author?.name,
    session.username
  );
  if (userName === userId) {
    try {
      userName = await session.bot.getGuildMember(guildId, userId).then((member) => {
        return getNotEmptyText(
          userId,
          member.nick,
          member.name,
          member.user?.nick,
          member.user?.name
        );
      });
    } catch (e) {
    }
  }
  const avatar = (session.bot.platform === "onebot" || session.bot.platform === "red") && userId ? `https://q.qlogo.cn/headimg_dl?dst_uin=${userId}&spec=640` : session.author.avatar ?? "";
  const hasHitokoto = markdownText.includes("{hitokoto}");
  const hitokotoText = hasHitokoto ? await hitokoto(ctx) : "";
  markdownText = markdownText.replace(/{user}/g, userName).replace(/{group}/g, groupName).replace(/{time}/g, (/* @__PURE__ */ new Date()).toLocaleString()).replace(/{avatar}/g, avatar ? `![avatar](${avatar})` : "").replace(/{id}/g, userId).replace(/{group_id}/g, guildId).replace(/{group_count}/g, groupMemberCount).replace(/{hitokoto}/g, hitokotoText).replace(/{br}/g, "\n");
  const { processedText, imageElements } = parseImageTags(markdownText, resourceConfig);
  const transformed = unwrapParagraphs((0, import_koishi_plugin_markdown.transform)(processedText));
  const finalElements = [];
  for (const element of transformed) {
    transformElements(session, element, finalElements);
  }
  return replaceImagePlaceholders(finalElements, imageElements);
}
__name(formatMessage, "formatMessage");
async function formatBatchMessage(ctx, session, markdownText, events, isLeaveEvent, resourceConfig) {
  const guildId = session.event.guild?.id ?? session.guildId ?? "";
  const lastEvent = events[events.length - 1];
  const groupName = await safeGetGroupName(session, guildId, markdownText.includes("{group}"));
  const groupMemberCount = await safeGetGroupCount(session, guildId, markdownText.includes("{group_count}"));
  const userNames = events.map((e) => e.userName).join("、");
  const userIds = events.map((e) => e.userId).join("、");
  const time = new Date(lastEvent.timestamp).toLocaleString();
  const avatars = events.map((e) => {
    if ((session.bot.platform === "onebot" || session.bot.platform === "red") && e.userId) {
      return `![avatar](https://q.qlogo.cn/headimg_dl?dst_uin=${e.userId}&spec=640)`;
    }
    return "";
  }).filter((a) => a).join("\n");
  const hasUser = markdownText.includes("{user}");
  const hasId = markdownText.includes("{id}");
  const hasHitokoto = markdownText.includes("{hitokoto}");
  const shouldIgnoreUser = isLeaveEvent && hasUser && hasId;
  const hitokotoText = hasHitokoto ? await hitokoto(ctx) : "";
  markdownText = markdownText.replace(/{user}/g, shouldIgnoreUser ? "" : userNames).replace(/{id}/g, userIds).replace(/{group}/g, groupName).replace(/{time}/g, time).replace(/{avatar}/g, avatars).replace(/{group_id}/g, guildId).replace(/{group_count}/g, groupMemberCount).replace(/{hitokoto}/g, hitokotoText).replace(/{br}/g, "\n");
  const { processedText, imageElements } = parseImageTags(markdownText, resourceConfig);
  const transformed = unwrapParagraphs((0, import_koishi_plugin_markdown.transform)(processedText));
  const finalElements = [];
  for (const element of transformed) {
    transformBatchElements(session, events, element, finalElements);
  }
  return replaceImagePlaceholders(finalElements, imageElements);
}
__name(formatBatchMessage, "formatBatchMessage");

// src/config.ts
var import_koishi2 = require("koishi");
var createWelcomeMessagesSchema = /* @__PURE__ */ __name(() => {
  return import_koishi2.Schema.array(
    import_koishi2.Schema.object({
      guildId: import_koishi2.Schema.string().description("群组/频道 ID"),
      message: import_koishi2.Schema.string().role("textarea").description("入群欢迎消息"),
      delaySeconds: import_koishi2.Schema.natural().min(0).max(300).default(0).description("延迟发送时间（秒），0 表示立即发送")
    })
  ).default([]).role("table");
}, "createWelcomeMessagesSchema");
var createLeaveMessagesSchema = /* @__PURE__ */ __name(() => {
  return import_koishi2.Schema.array(
    import_koishi2.Schema.object({
      guildId: import_koishi2.Schema.string().description("群组/频道 ID"),
      message: import_koishi2.Schema.string().role("textarea").description("退群提醒消息"),
      delaySeconds: import_koishi2.Schema.natural().min(0).max(300).default(0).description("延迟发送时间（秒），0 表示立即发送"),
      forwardMode: import_koishi2.Schema.union([
        import_koishi2.Schema.const("source").description("原群"),
        import_koishi2.Schema.const("custom").description("指定群"),
        import_koishi2.Schema.const("both").description("原群+指定群")
      ]).default("source").description("发送位置"),
      forwardTargets: import_koishi2.Schema.string().default("").description("转发目标群 ID（多个用逗号分隔）")
    })
  ).default([]).role("table");
}, "createLeaveMessagesSchema");
var createBotConfigSchema = /* @__PURE__ */ __name(() => {
  return import_koishi2.Schema.intersect([
    // Bot 选择
    import_koishi2.Schema.object({
      platform: import_koishi2.Schema.string().description("**平台名称**<br>如 onebot / discord / telegram").required(),
      botId: import_koishi2.Schema.string().description("**Bot 自身账号 ID**").required(),
      delayMode: import_koishi2.Schema.union([
        import_koishi2.Schema.const("sliding").description("滑动窗口 - 每个新事件重置定时器，最大化合并效果"),
        import_koishi2.Schema.const("fixed").description("固定窗口 - 第一个事件触发后不再重置，延迟时间可预测")
      ]).description("延迟模式").default("sliding")
    }),
    // 入群消息配置
    import_koishi2.Schema.object({
      welcomeMessages: createWelcomeMessagesSchema()
    }),
    // 退群消息配置
    import_koishi2.Schema.object({
      leaveMessages: createLeaveMessagesSchema()
    })
  ]);
}, "createBotConfigSchema");
var ConfigSchema = import_koishi2.Schema.intersect([
  import_koishi2.Schema.object({
    bots: import_koishi2.Schema.array(createBotConfigSchema()).role("list").default([]).description("**Bot 欢迎消息配置列表**\n\n添加 Bot 后，每个 Bot 将拥有独立的群组欢迎/退群消息配置")
  }),
  import_koishi2.Schema.object({
    debug: import_koishi2.Schema.boolean().description("是否输出调试日志").default(false),
    verboseLogging: import_koishi2.Schema.boolean().description("显示详细日志（关闭后只输出关键信息）").default(false)
  }).description("日志设置"),
  import_koishi2.Schema.object({
    resource: import_koishi2.Schema.object({
      allowLocalResources: import_koishi2.Schema.boolean().description("允许加载本地文件/图片资源（file:// 或本地路径）。出于安全考量默认关闭").default(false)
    }).description("资源设置")
  })
]);
var name = "group-welcome";

// src/index.ts
var usage = `
## 群组欢迎/退群消息插件

为多个 Bot 管理群组欢迎和退群消息。所有 Bot 共用同一插件实例，各自独立配置，无需其他插件支持。

### 配置方法

1. 添加 Bot 并填写（均可在**控制台 - 机器人列表**中查看）：
   - **平台名称**：如 onebot / discord / telegram
   - **Bot 自身账号 ID**：即 selfId，机器人列表中显示的账号号
2. 选择**延迟模式**：
   - **滑动窗口**：每个新事件重置定时器，最大化合并效果（默认）
   - **固定窗口**：第一个事件触发后不再重置，延迟时间可预测
3. 为每个 Bot 配置入群欢迎消息和退群消息：
   - **群组/频道 ID**：目标群组 ID
   - **入群欢迎消息**：支持变量 {user} {id} {at} {avatar} {group} {group_id} {group_count} {time} {hitokoto} {br} {imageURL="..."}
   - **延迟发送时间**：0 表示立即发送，大于 0 表示等待该秒数后合并多条消息一起发送
   - **退群提醒消息**：同上
   - **发送位置**（仅退群）：原群 / 指定群 / 原群+指定群
   - **转发目标群 ID**（仅退群）：选择「指定群」或「原群+指定群」时填写，多个群用逗号分隔

### 退群消息转发

退群消息的「群组/频道 ID」仍然是**监听退群事件的群**，而消息实际发到哪里由「发送位置」决定：

- **原群**（默认）：退群消息发在发生退群事件的群里，与旧版本行为一致
- **指定群**：只发送到「转发目标群 ID」中填写的群，可以用一个「退群通报群」集中展示所有群的退群动态
- **原群+指定群**：同时发送到两处

「转发目标群 ID」支持填写多个群（英文/中文逗号、空格、换行分隔均可），插件会用**当前 Bot**（即处理该事件的 Bot）发送，
因此这些群需要是该 Bot 所在的群。若选择「指定群」却没有填写任何有效目标，为防消息丢失会自动回退到原群。

### 消息变量

- {user} - 用户昵称
- {id} - 用户 ID
- {at} - @该用户
- {avatar} - 用户头像
- {group} - 群组名称
- {group_id} - 群组 ID
- {group_count} - 群组人数
- {time} - 当前时间
- {hitokoto} - 一言
- {br} - 换行
- {imageURL="..."} - 插入图片，支持本地路径、file:// URL、http(s) URL（本地资源需在配置中启用）

**退群消息特殊说明**：由于 OneBot 协议限制，退群事件不包含用户昵称。若消息中同时包含 \`{user}\` 和 \`{id}\`，插件会自动忽略 \`{user}\` 变量（避免显示为用户ID）。建议退群消息只使用 \`{id}\`。

### 延迟合并发送

设置延迟时间后，短时间内的多条入群/退群事件会合并为一条消息发送：
- 用户名、ID、@、头像会全部列出
- 群人数取最新值
- 时间取最后事件的时间

**延迟模式对比（延迟 5 秒）：**
- 滑动窗口：0s、2s、4s 各有一人加入 → 9s 发送合并消息（每次重置定时器）
- 固定窗口：0s、2s、4s 各有一人加入 → 5s 发送合并消息（第一次触发后不重置）
`;
function apply(ctx, config) {
  const logger = ctx.logger("group-welcome");
  const delayManager = {
    welcome: /* @__PURE__ */ new Map(),
    leave: /* @__PURE__ */ new Map()
  };
  const debugLog = /* @__PURE__ */ __name((...args) => {
    if (config.debug) {
      logger.debug(args.join(" "));
    }
  }, "debugLog");
  const verboseLog = /* @__PURE__ */ __name((...args) => {
    if (config.verboseLogging) {
      logger.info(args.join(" "));
    }
  }, "verboseLog");
  logger.info(`Plugin loaded, ${(config.bots || []).length} bots configured`);
  debugLog("Debug logging enabled");
  verboseLog("Verbose logging enabled");
  verboseLog("=== Current Bot Configurations ===");
  for (const bot of config.bots) {
    const welcomeGuilds = bot.welcomeMessages.map((m) => m.guildId).join(", ");
    const leaveGuilds = bot.leaveMessages.map((m) => m.guildId).join(", ");
    verboseLog(`Bot: ${bot.platform}:${bot.botId}`);
    verboseLog(`  Welcome guilds: [${welcomeGuilds || "none"}]`);
    verboseLog(`  Leave guilds: [${leaveGuilds || "none"}]`);
  }
  verboseLog("====================================");
  const getBotKey = /* @__PURE__ */ __name((platform, selfId) => {
    return `${platform}:${selfId}`;
  }, "getBotKey");
  const getBotConfig = /* @__PURE__ */ __name((platform, selfId) => {
    return config.bots.find((bot) => bot.platform === platform && bot.botId === selfId);
  }, "getBotConfig");
  const listOnlineBots = /* @__PURE__ */ __name(() => {
    const bots = ctx.bots.filter((bot) => bot.platform && bot.selfId).map((bot) => {
      const hidden = bot.hidden ? "（隐藏）" : "";
      return `${bot.platform}:${bot.selfId} [${bot.status}]${hidden}`;
    }).sort();
    return bots.join(", ") || "无";
  }, "listOnlineBots");
  const isBotConfigValid = /* @__PURE__ */ __name((botConfig) => {
    const hasWelcome = botConfig.welcomeMessages && botConfig.welcomeMessages.length > 0;
    const hasLeave = botConfig.leaveMessages && botConfig.leaveMessages.length > 0;
    return hasWelcome || hasLeave;
  }, "isBotConfigValid");
  const getUserName = /* @__PURE__ */ __name(async (session) => {
    const userId = session.userId;
    const name2 = session.username || session.author?.nick || session.author?.name || session.event?.member?.nick || session.event?.member?.name || session.event?.user?.nick || session.event?.user?.name || userId;
    if (name2 === userId) {
      try {
        const member = await session.bot.getGuildMember(session.guildId, userId);
        return member?.nick || member?.user?.name || userId;
      } catch {
        return userId;
      }
    }
    return name2;
  }, "getUserName");
  const sendMessage = /* @__PURE__ */ __name(async (session, message) => {
    if (session.channelId) {
      await session.send(message);
    } else {
      await session.bot.sendMessage(session.guildId, message);
    }
  }, "sendMessage");
  const parseForwardTargets = /* @__PURE__ */ __name((raw) => {
    if (!raw) return [];
    return String(raw).split(/[\s,，;；]+/).map((id) => id.trim()).filter(Boolean);
  }, "parseForwardTargets");
  const resolveLeaveTargets = /* @__PURE__ */ __name((groupConfig, sourceGuildId) => {
    const targets = [];
    const mode = groupConfig.forwardMode || "source";
    if (mode === "source" || mode === "both") {
      targets.push(sourceGuildId);
    }
    if (mode === "custom" || mode === "both") {
      for (const id of parseForwardTargets(groupConfig.forwardTargets)) {
        if (!targets.includes(id)) targets.push(id);
      }
    }
    if (!targets.length) {
      verboseLog(`Leave config for guild ${sourceGuildId} has no forward target, fallback to source guild`);
      targets.push(sourceGuildId);
    }
    return targets;
  }, "resolveLeaveTargets");
  const sendMessageToGuild = /* @__PURE__ */ __name(async (session, guildId, message) => {
    if (guildId === session.guildId && session.channelId) {
      await session.send(message);
    } else {
      await session.bot.sendMessage(guildId, message);
    }
  }, "sendMessageToGuild");
  const sendLeaveMessage = /* @__PURE__ */ __name(async (botKey, session, groupConfig, message) => {
    const sourceGuildId = session.guildId;
    const targets = resolveLeaveTargets(groupConfig, sourceGuildId);
    let success = 0;
    let lastError;
    for (const target of targets) {
      try {
        await sendMessageToGuild(session, target, message);
        success++;
      } catch (error) {
        lastError = error;
        logger.error(`[${botKey}] Failed to send leave message to guild ${target}:`, error);
      }
    }
    if (!success) {
      throw lastError;
    }
    verboseLog(`[${botKey}] Leave message targets: [${targets.join(", ")}]`);
    return targets;
  }, "sendLeaveMessage");
  const getDelayKey = /* @__PURE__ */ __name((botKey, guildId) => {
    return `${botKey}:${guildId}`;
  }, "getDelayKey");
  const processDelayedWelcome = /* @__PURE__ */ __name(async (botKey, guildId) => {
    const key = getDelayKey(botKey, guildId);
    const pending = delayManager.welcome.get(key);
    if (!pending) return;
    clearTimeout(pending.timer);
    delayManager.welcome.delete(key);
    const { events, groupConfig, session } = pending;
    if (events.length === 0) return;
    try {
      let message;
      if (events.length === 1) {
        verboseLog(`[${botKey}] Sending single welcome message for guild ${guildId}`);
        message = await formatMessage(ctx, session, groupConfig.message, config.resource);
      } else {
        verboseLog(`[${botKey}] Sending batch welcome message for guild ${guildId}, ${events.length} users`);
        message = await formatBatchMessage(ctx, session, groupConfig.message, events, false, config.resource);
      }
      await sendMessage(session, message);
      logger.info(`[${botKey}] Welcome message sent for guild ${guildId} (${events.length} user${events.length > 1 ? "s" : ""})`);
      verboseLog(`[${botKey}] Message template: ${groupConfig.message}`);
    } catch (error) {
      logger.error(`[${botKey}] Failed to send welcome message:`, error);
    }
  }, "processDelayedWelcome");
  const processDelayedLeave = /* @__PURE__ */ __name(async (botKey, guildId) => {
    const key = getDelayKey(botKey, guildId);
    const pending = delayManager.leave.get(key);
    if (!pending) return;
    clearTimeout(pending.timer);
    delayManager.leave.delete(key);
    const { events, groupConfig, session } = pending;
    if (events.length === 0) return;
    try {
      let message;
      if (events.length === 1) {
        verboseLog(`[${botKey}] Sending single leave message for guild ${guildId}`);
        message = await formatMessage(ctx, session, groupConfig.message, config.resource);
      } else {
        verboseLog(`[${botKey}] Sending batch leave message for guild ${guildId}, ${events.length} users`);
        message = await formatBatchMessage(ctx, session, groupConfig.message, events, true, config.resource);
      }
      await sendLeaveMessage(botKey, session, groupConfig, message);
      logger.info(`[${botKey}] Leave message sent for guild ${guildId} (${events.length} user${events.length > 1 ? "s" : ""})`);
      verboseLog(`[${botKey}] Message template: ${groupConfig.message}`);
    } catch (error) {
      logger.error(`[${botKey}] Failed to send leave message:`, error);
    }
  }, "processDelayedLeave");
  const logOnlineBots = /* @__PURE__ */ __name((reason) => verboseLog(`当前 Bot 列表（${reason}）: ${listOnlineBots()}`), "logOnlineBots");
  ctx.on("bot-added", () => logOnlineBots("bot-added"));
  ctx.on("bot-removed", () => logOnlineBots("bot-removed"));
  ctx.on("bot-status-updated", () => logOnlineBots("bot-status-updated"));
  ctx.on("guild-member-added", async (session) => {
    verboseLog(`[EVENT] guild-member-added - selfId: ${session.selfId}, platform: ${session.platform}, guild: ${session.guildId}, user: ${session.userId}`);
    const guildId = session.guildId;
    const userId = session.userId;
    if (!guildId || !userId) {
      verboseLog(`[EVENT] guild-member-added missing guildId or userId`);
      return;
    }
    const botKey = getBotKey(session.platform || "", session.selfId || "");
    const botConfig = getBotConfig(session.platform || "", session.selfId || "");
    debugLog(`[${botKey}] Processing guild-member-added event`);
    if (!botConfig) {
      verboseLog(`[${botKey}] No config found for this bot in plugin`);
      debugLog(`[${botKey}] 若要为该 Bot 配置消息，请将「平台名称」填写为 "${session.platform}"，「Bot 自身账号 ID」填写为 "${session.selfId}"`);
      return;
    }
    if (!isBotConfigValid(botConfig)) {
      verboseLog(`[${botKey}] Config exists but no messages configured`);
      return;
    }
    const groupConfig = botConfig.welcomeMessages.find((m) => m.guildId === guildId);
    if (!groupConfig) {
      verboseLog(`[${botKey}] No welcome config for guild ${guildId}`);
      return;
    }
    if (!groupConfig.message) {
      verboseLog(`[${botKey}] Welcome config exists for guild ${guildId} but message is empty`);
      return;
    }
    const eventData = {
      userId,
      userName: await getUserName(session),
      timestamp: Date.now()
    };
    if (groupConfig.delaySeconds > 0) {
      verboseLog(`[${botKey}] Delay enabled for guild ${guildId}, waiting ${groupConfig.delaySeconds}s`);
      const key = getDelayKey(botKey, guildId);
      const existing = delayManager.welcome.get(key);
      if (existing) {
        existing.events.push(eventData);
        debugLog(`[${botKey}] Added to existing delay queue, now ${existing.events.length} events`);
        if (botConfig.delayMode === "sliding") {
          clearTimeout(existing.timer);
          existing.timer = setTimeout(() => processDelayedWelcome(botKey, guildId), groupConfig.delaySeconds * 1e3);
          debugLog(`[${botKey}] Sliding mode: timer reset`);
        }
      } else {
        const timer = setTimeout(() => processDelayedWelcome(botKey, guildId), groupConfig.delaySeconds * 1e3);
        delayManager.welcome.set(key, {
          events: [eventData],
          timer,
          groupConfig,
          botKey,
          session
        });
        debugLog(`[${botKey}] Created new delay queue for guild ${session.guildId}`);
      }
    } else {
      try {
        const message = await formatMessage(ctx, session, groupConfig.message, config.resource);
        await sendMessage(session, message);
        logger.info(`[${botKey}] Welcome message sent for guild ${guildId}`);
        verboseLog(`[${botKey}] Message content: ${groupConfig.message}`);
      } catch (error) {
        logger.error(`[${botKey}] Failed to send welcome message:`, error);
      }
    }
  });
  ctx.on("guild-member-removed", async (session) => {
    verboseLog(`[EVENT] guild-member-removed - selfId: ${session.selfId}, platform: ${session.platform}, guild: ${session.guildId}, user: ${session.userId}`);
    const guildId = session.guildId;
    const userId = session.userId;
    if (!guildId || !userId) {
      verboseLog(`[EVENT] guild-member-removed missing guildId or userId`);
      return;
    }
    const botKey = getBotKey(session.platform || "", session.selfId || "");
    const botConfig = getBotConfig(session.platform || "", session.selfId || "");
    debugLog(`[${botKey}] Processing guild-member-removed event`);
    if (!botConfig) {
      verboseLog(`[${botKey}] No config found for this bot in plugin`);
      debugLog(`[${botKey}] 若要为该 Bot 配置消息，请将「平台名称」填写为 "${session.platform}"，「Bot 自身账号 ID」填写为 "${session.selfId}"`);
      return;
    }
    if (!isBotConfigValid(botConfig)) {
      verboseLog(`[${botKey}] Config exists but no messages configured`);
      return;
    }
    const groupConfig = botConfig.leaveMessages.find((m) => m.guildId === guildId);
    if (!groupConfig) {
      verboseLog(`[${botKey}] No leave config for guild ${guildId}`);
      return;
    }
    if (!groupConfig.message) {
      verboseLog(`[${botKey}] Leave config exists for guild ${guildId} but message is empty`);
      return;
    }
    const eventData = {
      userId,
      userName: await getUserName(session),
      timestamp: Date.now()
    };
    if (groupConfig.delaySeconds > 0) {
      verboseLog(`[${botKey}] Delay enabled for guild ${guildId}, waiting ${groupConfig.delaySeconds}s`);
      const key = getDelayKey(botKey, guildId);
      const existing = delayManager.leave.get(key);
      if (existing) {
        existing.events.push(eventData);
        debugLog(`[${botKey}] Added to existing delay queue, now ${existing.events.length} events`);
        if (botConfig.delayMode === "sliding") {
          clearTimeout(existing.timer);
          existing.timer = setTimeout(() => processDelayedLeave(botKey, guildId), groupConfig.delaySeconds * 1e3);
          debugLog(`[${botKey}] Sliding mode: timer reset`);
        }
      } else {
        const timer = setTimeout(() => processDelayedLeave(botKey, guildId), groupConfig.delaySeconds * 1e3);
        delayManager.leave.set(key, {
          events: [eventData],
          timer,
          groupConfig,
          botKey,
          session
        });
        debugLog(`[${botKey}] Created new delay queue for guild ${session.guildId}`);
      }
    } else {
      try {
        const message = await formatMessage(ctx, session, groupConfig.message, config.resource);
        await sendLeaveMessage(botKey, session, groupConfig, message);
        logger.info(`[${botKey}] Leave message sent for guild ${guildId}`);
        verboseLog(`[${botKey}] Message content: ${groupConfig.message}`);
      } catch (error) {
        logger.error(`[${botKey}] Failed to send leave message:`, error);
      }
    }
  });
  ctx.on("ready", () => {
    logger.info("Plugin ready");
    debugLog("Plugin initialization complete");
    logOnlineBots("ready");
    const configuredBots = config.bots.filter((b) => isBotConfigValid(b));
    verboseLog("=== Plugin Configuration Summary ===");
    verboseLog(`Total configured bots: ${config.bots.length}`);
    verboseLog(`Active bots (with messages): ${configuredBots.length}`);
    for (const bot of config.bots) {
      verboseLog(`Bot: ${bot.platform}:${bot.botId}`);
      verboseLog(`  Welcome messages: ${bot.welcomeMessages.length}`);
      for (const msg of bot.welcomeMessages) {
        const preview = msg.message.length > 20 ? msg.message.substring(0, 20) + "..." : msg.message;
        const delayInfo = msg.delaySeconds > 0 ? ` [delay: ${msg.delaySeconds}s]` : "";
        verboseLog(`    - Guild ${msg.guildId}: "${preview}"${delayInfo}`);
      }
      verboseLog(`  Leave messages: ${bot.leaveMessages.length}`);
      for (const msg of bot.leaveMessages) {
        const preview = msg.message.length > 20 ? msg.message.substring(0, 20) + "..." : msg.message;
        const delayInfo = msg.delaySeconds > 0 ? ` [delay: ${msg.delaySeconds}s]` : "";
        const mode = msg.forwardMode || "source";
        const targets = parseForwardTargets(msg.forwardTargets);
        const forwardInfo = mode === "source" ? " [send to: source]" : ` [send to: ${mode}${targets.length ? ` -> ${targets.join(" / ")}` : " (no target, fallback to source)"}]`;
        verboseLog(`    - Guild ${msg.guildId}: "${preview}"${delayInfo}${forwardInfo}`);
      }
    }
    verboseLog("=====================================");
  });
  ctx.on("dispose", () => {
    logger.info("Cleaning up delay managers...");
    for (const pending of delayManager.welcome.values()) {
      clearTimeout(pending.timer);
    }
    delayManager.welcome.clear();
    for (const pending of delayManager.leave.values()) {
      clearTimeout(pending.timer);
    }
    delayManager.leave.clear();
    logger.info("Delay managers cleaned up");
  });
}
__name(apply, "apply");
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Config,
  apply,
  name,
  usage
});
