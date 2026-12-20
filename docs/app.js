// 免费工具轮换面板 — Day 1 数据结构与渲染 / Day 2 手动更新额度、标记用完、自动推荐下一个
// Day 3 导入/导出轮换表（JSON）、示例数据一键载入。
// Day 6 自查修复（无真实用户反馈）：存储被拦截时不空白、总额为 0 直接拒绝、
// 报错消息红色区分、键盘操作后焦点不丢失。
// Day 4 手机端适配（styles.css 媒体查询）+ 桌面小组件式紧凑视图（可切换并记住选择，
// 也可用 ?view=compact / ?view=standard 直接打开对应视图）。
// 数据来源：~/workspace/free-tools-rotation/REGISTRY.md（2026-12-13 读取）
// 红线：额度数字只写轮换表里实测或用户填写的；未知就写未知，不编造已用/剩余。
// 示例数据（SAMPLE_DATA）全部明确标注「示例」，数字为演示用虚构值，绝不冒充真实额度。
// Day 2 状态层：用户手动修改存 localStorage 覆盖层（overrides），不改基础数据；
// 推荐逻辑：每个分类按顺位取第一个未用完的工具，本地兜底永不算用完，
// 待登录工具可被推荐但会明确标注「需先登录」，全部用完时提示汇报、不付费。
// Day 3：导出 = 基础表 + 覆盖层打包成 JSON 文件；导入严格校验后才替换，
// 坏文件只报错、不动当前数据；载入示例/导入不覆盖「我的轮换表」的手动修改，
// 可随时一键恢复。

const DATA = {
  version: 1,
  updatedAt: "2026-12-13",
  source: "free-tools-rotation/REGISTRY.md",
  principle:
    "优先用有免费额度的工具，额度用完或不可用就换下一个；配音、动效、字幕、画面都不花钱。付费、绑卡、实名先停下问用户。每个环节至少保留一个本地/开源兜底。",
  categories: [
    {
      id: "visual",
      name: "画面",
      description: "视频与图片生成",
      tools: [
        {
          id: "muse-video",
          name: "Muse Video",
          priority: 1,
          status: "listed",
          statusLabel: "轮换表顺位 1",
          purpose: "画面生成",
          quota: {
            kind: "per-batch",
            total: null,
            used: null,
            unit: "条",
            perBatch: 6,
            note: "每次最多 6 条，总额度不可见",
          },
        },
        {
          id: "muse-image",
          name: "Muse Image",
          priority: 2,
          status: "listed",
          statusLabel: "轮换表顺位 2",
          purpose: "做封面 / 参考图",
          quota: {
            kind: "per-batch",
            total: null,
            used: null,
            unit: "张",
            perBatch: 4,
            note: "每次最多 4 张，总额度未记录",
          },
        },
      ],
      notes: ["待补充：其他免费视频/图片额度（核实商用与水印后再入表）"],
    },
    {
      id: "voice",
      name: "配音",
      description: "简洁流利女声；不用生成视频自带人声，走准确 TTS + 口型同步",
      tools: [
        {
          id: "muse-tts",
          name: "Muse TTS",
          priority: 1,
          status: "in-use",
          statusLabel: "当前在用",
          purpose: "讲解视频配音，选简洁流利女声",
          quota: {
            kind: "unknown-total",
            total: null,
            used: null,
            unit: null,
            perBatch: null,
            note: "额度未记录",
          },
        },
        {
          id: "doubao-tts",
          name: "豆包语音合成（火山引擎）",
          priority: 2,
          status: "pending-login",
          statusLabel: "接入中 · 待登录",
          purpose: "语音合成备选",
          quota: {
            kind: "fixed-total",
            total: 20000,
            used: null,
            unit: "字符",
            perBatch: null,
            note: "新用户 2 万字符免费试用，已用未记录",
          },
        },
      ],
      notes: ["本地兜底：待选开源 TTS"],
    },
    {
      id: "lipsync",
      name: "口型",
      description: "口型同步",
      tools: [
        {
          id: "kaggle-musetalk",
          name: "Kaggle T4 + MuseTalk",
          priority: 1,
          status: "listed",
          statusLabel: "轮换表顺位 1",
          purpose: "口型同步",
          quota: {
            kind: "unknown-total",
            total: null,
            used: null,
            unit: null,
            perBatch: null,
            note: "剩余额度不可见",
          },
        },
      ],
      notes: ["无口型时改无人声 / 字幕版，不硬发"],
    },
    {
      id: "motion-subtitle",
      name: "动效字幕",
      description: "动效、字幕、拼接（本地免费兜底）",
      tools: [
        {
          id: "hyperframes",
          name: "HyperFrames",
          priority: 1,
          status: "local",
          statusLabel: "本地免费",
          purpose: "动效 / 合成，约 8 倍实时",
          quota: {
            kind: "local-unlimited",
            total: null,
            used: null,
            unit: null,
            perBatch: null,
            note: "本地运行，无额度限制",
          },
        },
        {
          id: "ffmpeg",
          name: "FFmpeg",
          priority: 2,
          status: "local",
          statusLabel: "本地免费",
          purpose: "字幕 / 拼接 / 压缩",
          quota: {
            kind: "local-unlimited",
            total: null,
            used: null,
            unit: null,
            perBatch: null,
            note: "本地运行，无额度限制",
          },
        },
        {
          id: "faster-whisper",
          name: "faster-whisper small",
          priority: 3,
          status: "local",
          statusLabel: "本地免费",
          purpose: "转录对齐字幕",
          quota: {
            kind: "local-unlimited",
            total: null,
            used: null,
            unit: null,
            perBatch: null,
            note: "本地运行，无额度限制",
          },
        },
      ],
      notes: [],
    },
  ],
  rules: [
    "用前查额度与商用条件；额度不足自动切下一顺位，不等用户催",
    "新工具先小样实测（质量、水印、商用、稳定性）再入表",
    "记录每次失败原因，避免反复撞同一限额",
    "全部免费路线都断时汇报，不擅自付费",
  ],
};

/* ---------------- Day 3 示例数据（明确标注，非真实额度） ---------------- */

// 一键载入的演示数据：每个名称、说明、额度备注都带「示例」字样，
// 数字是虚构的演示值，只用来看清额度条、已用完与自动轮换长什么样。
const SAMPLE_DATA = {
  version: 1,
  sample: true,
  updatedAt: "示例数据",
  source: "内置示例（非真实轮换表，数字均为示例）",
  principle:
    "【示例】这是演示用的示例轮换表：工具名和额度数字都是虚构示例，不是任何真实工具的额度。看完点「恢复我的轮换表」回到真实数据。",
  categories: [
    {
      id: "sample-visual",
      name: "示例·画面",
      description: "示例分类：演示额度条与顺位轮换",
      tools: [
        {
          id: "sample-image-a",
          name: "【示例】图片工具 A",
          priority: 1,
          status: "in-use",
          statusLabel: "示例·当前在用",
          purpose: "示例用途：做封面图",
          quota: {
            kind: "fixed-total",
            total: 100,
            used: 80,
            unit: "张",
            perBatch: null,
            note: "示例数字：总额 100 张、已用 80 张（虚构演示）",
          },
        },
        {
          id: "sample-video-b",
          name: "【示例】视频工具 B",
          priority: 2,
          status: "listed",
          statusLabel: "示例·顺位 2",
          purpose: "示例用途：生成短视频",
          quota: {
            kind: "per-batch",
            total: null,
            used: null,
            unit: "条",
            perBatch: 3,
            note: "示例数字：每次最多 3 条，总额未知（虚构演示）",
          },
        },
        {
          id: "sample-local-c",
          name: "【示例】本地合成工具 C",
          priority: 3,
          status: "local",
          statusLabel: "示例·本地免费",
          purpose: "示例用途：本地拼接兜底",
          quota: {
            kind: "local-unlimited",
            total: null,
            used: null,
            unit: null,
            perBatch: null,
            note: "示例：本地运行，无额度限制",
          },
        },
      ],
      notes: ["示例备注：把顺位 1 标记用完，推荐会自动切到顺位 2"],
    },
    {
      id: "sample-voice",
      name: "示例·配音",
      description: "示例分类：演示已用完后自动推荐下一个",
      tools: [
        {
          id: "sample-tts-a",
          name: "【示例】配音工具 A",
          priority: 1,
          status: "listed",
          statusLabel: "示例·顺位 1",
          purpose: "示例用途：文字转语音",
          quota: {
            kind: "fixed-total",
            total: 1000,
            used: 1000,
            unit: "字符",
            perBatch: null,
            note: "示例数字：1000 字符已全部用完（虚构演示）",
          },
        },
        {
          id: "sample-tts-b",
          name: "【示例】配音工具 B",
          priority: 2,
          status: "pending-login",
          statusLabel: "示例·待登录",
          purpose: "示例用途：配音备选，需先登录接入",
          quota: {
            kind: "unknown-total",
            total: null,
            used: null,
            unit: null,
            perBatch: null,
            note: "示例：额度未知，如实标注不编造",
          },
        },
      ],
      notes: ["示例备注：顺位 1 已用完，所以当前推荐顺位 2 并标注需先登录"],
    },
  ],
  rules: [
    "【示例】示例规则：额度用完自动切下一顺位",
    "【示例】示例规则：全部免费路线都断时汇报，不擅自付费",
  ],
};

/* ---------------- Day 2 状态层（纯函数，可单测） ---------------- */

const STORAGE_KEY = "free-tools-rotation-overrides-v1";

function isValidQuotaNumber(v) {
  return typeof v === "number" && Number.isFinite(v) && v >= 0;
}

// 输入框文本 → 数字或 null（留空=未知）；非法输入抛错，绝不猜数。
function parseQuotaInput(text, fieldLabel) {
  const s = String(text == null ? "" : text).trim();
  if (s === "") return null;
  const n = Number(s);
  if (!isValidQuotaNumber(n)) {
    throw new Error(`${fieldLabel}必须是大于等于 0 的数字，或留空表示未知`);
  }
  return n;
}

// 基础工具 + 用户覆盖层 → 生效视图。覆盖层字段缺失=沿用基础值，null=用户明确清空为未知。
function effectiveTool(tool, overrides) {
  const o = (overrides && overrides[tool.id]) || {};
  const quota = { ...tool.quota };
  if (Object.prototype.hasOwnProperty.call(o, "used")) quota.used = o.used;
  if (Object.prototype.hasOwnProperty.call(o, "total")) quota.total = o.total;
  const exhausted = isExhausted({ ...tool, quota }, o);
  return {
    ...tool,
    quota,
    exhausted,
    exhaustedAt: o.exhaustedAt || null,
    manuallyUpdatedAt: o.updatedAt || null,
    hasOverride: Object.keys(o).length > 0,
  };
}

function isExhausted(tool, override) {
  if (tool.quota.kind === "local-unlimited") return false; // 本地兜底无额度，永不用完
  if (override && override.exhausted === true) return true;
  const { total, used } = tool.quota;
  return isValidQuotaNumber(total) && total > 0 && isValidQuotaNumber(used) && used >= total;
}

function cloneOverrides(overrides) {
  return JSON.parse(JSON.stringify(overrides || {}));
}

function findTool(data, toolId) {
  for (const cat of data.categories) {
    const tool = cat.tools.find((t) => t.id === toolId);
    if (tool) return { category: cat, tool };
  }
  return null;
}

// 手动更新额度：used/total 为数字或 null（未知）。返回新的 overrides，不改入参。
function updateQuota(data, overrides, toolId, input, nowIso) {
  const found = findTool(data, toolId);
  if (!found) throw new Error(`未知工具：${toolId}`);
  if (found.tool.quota.kind === "local-unlimited") {
    throw new Error(`${found.tool.name} 是本地免费工具，没有额度可更新`);
  }
  const used = input.used === undefined ? undefined : input.used;
  const total = input.total === undefined ? undefined : input.total;
  if (used !== undefined && used !== null && !isValidQuotaNumber(used)) {
    throw new Error("已用额度必须是大于等于 0 的数字，或留空表示未知");
  }
  if (total !== undefined && total !== null && (!isValidQuotaNumber(total) || total <= 0)) {
    throw new Error("总额度必须是大于 0 的数字，或留空表示未知（总额为 0 请直接标记用完）");
  }
  const next = cloneOverrides(overrides);
  const entry = { ...(next[toolId] || {}) };
  if (used !== undefined) entry.used = used;
  if (total !== undefined) entry.total = total;
  entry.updatedAt = nowIso || new Date().toISOString();
  // 数字已显示未用完时，解除之前的手动「已用完」标记，避免状态自相矛盾。
  const effQuota = {
    ...found.tool.quota,
    ...(Object.prototype.hasOwnProperty.call(entry, "used") ? { used: entry.used } : {}),
    ...(Object.prototype.hasOwnProperty.call(entry, "total") ? { total: entry.total } : {}),
  };
  if (
    isValidQuotaNumber(effQuota.total) &&
    effQuota.total > 0 &&
    isValidQuotaNumber(effQuota.used) &&
    effQuota.used < effQuota.total
  ) {
    delete entry.exhausted;
    delete entry.exhaustedAt;
  }
  next[toolId] = entry;
  return next;
}

function markExhausted(data, overrides, toolId, nowIso) {
  const found = findTool(data, toolId);
  if (!found) throw new Error(`未知工具：${toolId}`);
  if (found.tool.quota.kind === "local-unlimited") {
    throw new Error(`${found.tool.name} 是本地免费工具，不能标记用完`);
  }
  const next = cloneOverrides(overrides);
  next[toolId] = {
    ...(next[toolId] || {}),
    exhausted: true,
    exhaustedAt: nowIso || new Date().toISOString(),
    updatedAt: nowIso || new Date().toISOString(),
  };
  return next;
}

function unmarkExhausted(data, overrides, toolId, nowIso) {
  const found = findTool(data, toolId);
  if (!found) throw new Error(`未知工具：${toolId}`);
  const next = cloneOverrides(overrides);
  const entry = { ...(next[toolId] || {}) };
  delete entry.exhausted;
  delete entry.exhaustedAt;
  // v2: if exhaustion came from used>=total, clearing only the flag left it
  // exhausted. Reset used to unknown so Restore takes effect immediately,
  // without requiring a separate Save.
  const effQuota={...found.tool.quota,...(Object.prototype.hasOwnProperty.call(entry,"used")?{used:entry.used}:{}),...(Object.prototype.hasOwnProperty.call(entry,"total")?{total:entry.total}:{})};
  if(isValidQuotaNumber(effQuota.total)&&effQuota.total>0&&isValidQuotaNumber(effQuota.used)&&effQuota.used>=effQuota.total) entry.used=null;
  entry.updatedAt = nowIso || new Date().toISOString();
  next[toolId] = entry;
  return next;
}

function resetTool(overrides, toolId) {
  const next = cloneOverrides(overrides);
  delete next[toolId];
  return next;
}

// 自动推荐下一个：分类内按顺位取第一个未用完的；全部用完返回 null。
function recommendNext(category, overrides) {
  const sorted = [...category.tools].sort((a, b) => a.priority - b.priority);
  for (const tool of sorted) {
    const eff = effectiveTool(tool, overrides);
    if (!eff.exhausted) {
      return {
        tool: eff,
        needsLogin: eff.status === "pending-login",
        isLocalFallback: eff.quota.kind === "local-unlimited",
      };
    }
  }
  return null;
}

function serializeOverrides(overrides) {
  return JSON.stringify({ version: 1, overrides: overrides || {} });
}

// 逐项校验覆盖层，坏数据丢弃而不是让整页崩掉。
function cleanOverrides(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean = {};
  for (const [toolId, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const e = {};
    if (entry.used === null || isValidQuotaNumber(entry.used)) e.used = entry.used;
    if (entry.total === null || isValidQuotaNumber(entry.total)) e.total = entry.total;
    if (entry.exhausted === true) e.exhausted = true;
    if (typeof entry.exhaustedAt === "string") e.exhaustedAt = entry.exhaustedAt;
    if (typeof entry.updatedAt === "string") e.updatedAt = entry.updatedAt;
    if (Object.keys(e).length) clean[toolId] = e;
  }
  return clean;
}

function deserializeOverrides(text) {
  if (!text) return {};
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return {};
  }
  return cleanOverrides(parsed && typeof parsed === "object" ? parsed.overrides : null);
}

/* ---------------- Day 3 导入/导出（纯函数，可单测） ---------------- */

const EXPORT_FORMAT = "free-tools-rotation";
const STATE_STORAGE_KEY = "free-tools-rotation-state-v1";
const ALLOWED_STATUS = ["in-use", "listed", "pending-login", "local"];
const ALLOWED_QUOTA_KIND = ["fixed-total", "per-batch", "unknown-total", "local-unlimited"];

function isPlainObject(v) {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

function importFail(message) {
  throw new Error(`导入失败：${message}`);
}

function reqString(value, label) {
  if (typeof value !== "string" || value.trim() === "") {
    importFail(`${label} 必须是非空文本`);
  }
  return value;
}

function optQuotaNumber(value, label) {
  if (value === null || value === undefined) return null;
  if (!isValidQuotaNumber(value)) {
    importFail(`${label} 必须是大于等于 0 的数字或 null（未知）`);
  }
  return value;
}

function normalizeQuota(raw, label) {
  if (!isPlainObject(raw)) importFail(`${label} 缺少 quota 额度信息`);
  if (!ALLOWED_QUOTA_KIND.includes(raw.kind)) {
    importFail(`${label} 的 quota.kind 不认识：${JSON.stringify(raw.kind)}`);
  }
  const perBatch = optQuotaNumber(raw.perBatch, `${label} 的 perBatch`);
  if (perBatch !== null && perBatch <= 0) {
    importFail(`${label} 的 perBatch 必须大于 0 或为 null`);
  }
  const total = optQuotaNumber(raw.total, `${label} 的 total`);
  if (total !== null && total <= 0) {
    importFail(`${label} 的 total 必须大于 0 或为 null（未知）`);
  }
  return {
    kind: raw.kind,
    total,
    used: optQuotaNumber(raw.used, `${label} 的 used`),
    unit: raw.unit === null || raw.unit === undefined ? null : reqString(raw.unit, `${label} 的 unit`),
    perBatch,
    note: typeof raw.note === "string" ? raw.note : "",
  };
}

function normalizeTool(raw, label, seenToolIds) {
  if (!isPlainObject(raw)) importFail(`${label} 不是有效的工具条目`);
  const id = reqString(raw.id, `${label} 的 id`);
  if (seenToolIds.has(id)) importFail(`工具 id 重复：${id}`);
  seenToolIds.add(id);
  if (!ALLOWED_STATUS.includes(raw.status)) {
    importFail(`工具「${id}」的 status 不认识：${JSON.stringify(raw.status)}`);
  }
  if (!isValidQuotaNumber(raw.priority) || raw.priority <= 0) {
    importFail(`工具「${id}」的 priority（顺位）必须是大于 0 的数字`);
  }
  return {
    id,
    name: reqString(raw.name, `工具「${id}」的 name`),
    priority: raw.priority,
    status: raw.status,
    statusLabel: reqString(raw.statusLabel, `工具「${id}」的 statusLabel`),
    purpose: reqString(raw.purpose, `工具「${id}」的 purpose`),
    quota: normalizeQuota(raw.quota, `工具「${id}」`),
  };
}

function normalizeStringList(raw, label) {
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.some((s) => typeof s !== "string")) {
    importFail(`${label} 必须是文本列表`);
  }
  return [...raw];
}

// 把任意来源的轮换表数据校验并收敛成已知字段；多余字段一律丢弃，
// 结构不对就抛错——导入方据此保持当前数据不变。
function normalizeData(raw) {
  if (!isPlainObject(raw)) importFail("文件里没有轮换表数据");
  if (!Array.isArray(raw.categories) || raw.categories.length === 0) {
    importFail("categories 至少要有一个分类");
  }
  const seenCategoryIds = new Set();
  const seenToolIds = new Set();
  const categories = raw.categories.map((cat, i) => {
    const label = `第 ${i + 1} 个分类`;
    if (!isPlainObject(cat)) importFail(`${label} 不是有效的分类`);
    const id = reqString(cat.id, `${label} 的 id`);
    if (seenCategoryIds.has(id)) importFail(`分类 id 重复：${id}`);
    seenCategoryIds.add(id);
    if (!Array.isArray(cat.tools) || cat.tools.length === 0) {
      importFail(`分类「${id}」至少要有一个工具`);
    }
    return {
      id,
      name: reqString(cat.name, `分类「${id}」的 name`),
      description:
        typeof cat.description === "string" ? cat.description : "",
      tools: cat.tools.map((t) => normalizeTool(t, `分类「${id}」`, seenToolIds)),
      notes: normalizeStringList(cat.notes, `分类「${id}」的 notes`),
    };
  });
  const data = {
    version: isValidQuotaNumber(raw.version) ? raw.version : 1,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : "",
    source: typeof raw.source === "string" ? raw.source : "导入的轮换表",
    principle: typeof raw.principle === "string" ? raw.principle : "",
    categories,
    rules: normalizeStringList(raw.rules, "rules"),
  };
  if (raw.sample === true) data.sample = true;
  return data;
}

// 导出包：基础表 + 手动覆盖层一起打包，导入回来数据一致。
// 示例数据导出时 isSample 与 sampleNotice 双重标注，绝不冒充真实轮换表。
function buildExportPayload(data, overrides, exportedAtIso) {
  const isSample = !!(data && data.sample === true);
  const payload = {
    format: EXPORT_FORMAT,
    formatVersion: 1,
    exportedAt: exportedAtIso || new Date().toISOString(),
    isSample,
    data: normalizeData(data),
    overrides: cleanOverrides(overrides),
  };
  if (isSample) {
    payload.sampleNotice =
      "这是示例数据：工具名与额度数字均为虚构演示，不是任何真实工具的额度。";
  }
  return payload;
}

function serializeExport(data, overrides, exportedAtIso) {
  return JSON.stringify(buildExportPayload(data, overrides, exportedAtIso), null, 2);
}

function exportFilename(data, date) {
  const d = date || new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
  return data && data.sample === true
    ? `free-tools-rotation-sample-示例-${stamp}.json`
    : `free-tools-rotation-${stamp}.json`;
}

// 解析导入文件：接受本面板导出的 JSON，也接受裸轮换表数据（顶层直接有 categories）。
// 校验不过抛错且不产生任何副作用；覆盖层里对不上工具 id 的条目丢弃并计数汇报。
function parseImport(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    importFail("文件不是有效的 JSON");
  }
  if (!isPlainObject(parsed)) importFail("文件内容不是轮换表");
  let rawData = parsed;
  let rawOverrides = {};
  let declaredSample = false;
  if (parsed.format !== undefined || parsed.data !== undefined) {
    if (parsed.format !== EXPORT_FORMAT) {
      importFail(`不认识的文件格式：${JSON.stringify(parsed.format)}`);
    }
    rawData = parsed.data;
    rawOverrides = parsed.overrides || {};
    declaredSample = parsed.isSample === true;
  }
  const data = normalizeData(rawData);
  if (declaredSample) data.sample = true;
  const knownToolIds = new Set();
  for (const cat of data.categories) for (const t of cat.tools) knownToolIds.add(t.id);
  const cleaned = cleanOverrides(rawOverrides);
  const overrides = {};
  let droppedOverrides = 0;
  for (const [toolId, entry] of Object.entries(cleaned)) {
    if (knownToolIds.has(toolId)) overrides[toolId] = entry;
    else droppedOverrides++;
  }
  return { data, overrides, isSample: data.sample === true, droppedOverrides };
}

// 当前显示状态的持久化：mode = default（我的轮换表）/ imported / sample。
// default 时不存 data（始终用内置最新基础表）；手动修改另存旧 key 备份，
// 载入示例/导入不会覆盖它，恢复时原样回来。
function serializeState(state) {
  return JSON.stringify({
    version: 1,
    mode: state.mode,
    data: state.mode === "default" ? null : state.data,
    overrides: cleanOverrides(state.overrides),
  });
}

function deserializeState(text) {
  if (!text) return null;
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isPlainObject(parsed)) return null;
  try {
    if (parsed.mode === "default") {
      return { mode: "default", data: DATA, overrides: cleanOverrides(parsed.overrides) };
    }
    if (parsed.mode === "imported" || parsed.mode === "sample") {
      const data = normalizeData(parsed.data);
      if (parsed.mode === "sample") data.sample = true;
      return {
        mode: data.sample === true ? "sample" : "imported",
        data,
        overrides: cleanOverrides(parsed.overrides),
      };
    }
  } catch {
    return null; // 存档坏了就回退到我的轮换表，不让整页崩掉
  }
  return null;
}

function countTools(data) {
  return data.categories.reduce((n, c) => n + c.tools.length, 0);
}

/* ---------------- Day 4 视图模式（纯函数，可单测） ---------------- */

const VIEW_STORAGE_KEY = "free-tools-rotation-view-v1";
const VIEW_MODES = ["standard", "compact"];

// 只认 standard / compact，其余一律回退标准视图，坏存档不让页面错位。
function normalizeViewMode(value) {
  return VIEW_MODES.includes(value) ? value : "standard";
}

// 决定初始视图：网址 ?view= 参数优先，其次上次记住的选择，最后标准视图。
function resolveViewMode(urlView, storedView) {
  if (VIEW_MODES.includes(urlView)) return urlView;
  return normalizeViewMode(storedView);
}


/* ---------------- v2 language (zh/en) ---------------- */
const LANG_STORAGE_KEY="free-tools-rotation-lang-v1";
function normalizeLang(v){return v==="en"?"en":"zh";}
function resolveLang(urlLang,stored){return (urlLang==="en"||urlLang==="zh")?urlLang:normalizeLang(stored);}
const I18N={
zh:{eyebrow:"Merry Shipmas · 免费额度轮换，额度用完自动推荐下一个",title:"免费工具轮换面板",categories:"个分类",tools:"个工具",local:"个本地免费兜底",exhaustedN:"个已用完",source:"数据来源",updated:"更新于",sourceNote:"未知额度如实标注，不编造；手动修改保存在本机浏览器",standard:"标准视图",compact:"紧凑小组件",export:"导出轮换表（JSON）",import:"导入轮换表",sample:"载入示例数据",restoreTable:"恢复我的轮换表",resetAll:"清除全部手动修改",toolbarNote:"导出包含基础表 + 你的手动修改，导入回来数据一致；导入前会先校验并确认，坏文件不会动当前数据。示例数据全程标注「示例」。",rules:"轮换规则",feedback:"试用反馈 / 提建议：",feedbackNote:"（数据只存你自己的浏览器，不上传）",recommended:"当前推荐",exhausted:"已用完",used:"已用",total:"总额",unknown:"未知",save:"保存额度",mark:"标记用完",restore:"恢复可用",reset:"恢复轮换表值",localNote:"本地免费，无额度，不用标记用完。",manual:"手动更新于",manualNote:"留空 = 未知，不编造。",fillNote:"填实测数字后保存；留空 = 未知。",quota:"额度",remaining:"剩余",needsLogin:"需先登录接入",localFallback:"本地兜底",currentRec:"当前推荐：",allOut:"免费工具全部用完 — 先汇报，不擅自付费",sampleBanner:"${L.sampleBanner}",langBtn:"English"},
en:{eyebrow:"Merry Shipmas · Rotate free quotas, auto-recommend the next tool",title:"Free Tools Rotation Panel",categories:"categories",tools:"tools",local:"local free fallbacks",exhaustedN:"exhausted",source:"Source",updated:"updated",sourceNote:"Unknown quotas are labelled unknown, never invented; edits stay in your browser",standard:"Standard view",compact:"Compact widget",export:"Export rotation (JSON)",import:"Import rotation",sample:"Load sample data",restoreTable:"Restore my rotation",resetAll:"Clear all manual edits",toolbarNote:"Export includes the base table plus your manual edits; import is validated first and bad files never touch current data. Sample data is labelled throughout.",rules:"Rotation rules",feedback:"Feedback / suggestions: ",feedbackNote:" (data stays in your browser, never uploaded)",recommended:"Recommended",exhausted:"Exhausted",used:"Used",total:"Total",unknown:"unknown",save:"Save quota",mark:"Mark exhausted",restore:"Restore available",reset:"Reset to table value",localNote:"Local and free, no quota to mark exhausted.",manual:"Manually updated",manualNote:"Blank = unknown, never invented.",fillNote:"Enter measured numbers, then save; blank = unknown.",quota:"Quota",remaining:"remaining",needsLogin:"login required first",localFallback:"local fallback",currentRec:"recommended: ",allOut:"all free tools exhausted — report first, never pay silently",sampleBanner:"⚠ This is <strong>sample data</strong>: tool names and quota numbers are fictional demos, not real quotas. Click Restore my rotation to return.",langBtn:"中文"}};
const EN_NAMES={visual:"Visual",voice:"Voice",lipsync:"Lip sync","motion-subtitle":"Motion & subtitles","sample-visual":"Sample · Visual","sample-voice":"Sample · Voice","muse-video":"Muse Video","muse-image":"Muse Image","muse-tts":"Muse TTS","doubao-tts":"Doubao TTS (Volcano Engine)","kaggle-musetalk":"Kaggle T4 + MuseTalk",hyperframes:"HyperFrames",ffmpeg:"FFmpeg","faster-whisper":"faster-whisper small"};
function localName(obj,lang){return lang==="en"?(EN_NAMES[obj.id]||obj.name):obj.name;}

/* ---------------- 渲染 ---------------- */

// 额度条模型：只有 total 与 used 都是真实数字时才算百分比，否则显示未知态，绝不编造。
function quotaBarModel(quota, exhausted, lang) { const L=I18N[normalizeLang(lang)];
  if (quota.kind === "local-unlimited") {
    return { percent: 100, kind: "local", label: quota.note };
  }
  const unit = quota.unit ? ` ${quota.unit}` : "";
  if (exhausted) {
    const numbers =
      isValidQuotaNumber(quota.used) && isValidQuotaNumber(quota.total)
        ? `（已用 ${quota.used.toLocaleString()} / ${quota.total.toLocaleString()}${unit}）`
        : "";
    return { percent: 100, kind: "exhausted", label: `${L.exhausted}${numbers}` };
  }
  if (isValidQuotaNumber(quota.total) && quota.total > 0 && isValidQuotaNumber(quota.used)) {
    const percent = Math.min(100, Math.max(0, (quota.used / quota.total) * 100));
    const remaining = Math.max(0, quota.total - quota.used);
    return {
      percent,
      kind: "known",
      label: `${L.used} ${quota.used.toLocaleString()} / ${quota.total.toLocaleString()}${unit}, ${L.remaining} ${remaining.toLocaleString()}${unit}`,
    };
  }
  if (isValidQuotaNumber(quota.used) && !isValidQuotaNumber(quota.total)) {
    return {
      percent: null,
      kind: "unknown",
      label: `已用 ${quota.used.toLocaleString()}${unit}，总额未知（${quota.note}）`,
    };
  }
  if (isValidQuotaNumber(quota.total) && !isValidQuotaNumber(quota.used)) {
    return {
      percent: null,
      kind: "unknown",
      label: `总额 ${quota.total.toLocaleString()}${unit}，已用未记录（${quota.note}）`,
    };
  }
  return { percent: null, kind: "unknown", label: quota.note };
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("zh-CN", { hour12: false });
}

function renderToolCard(tool, isRecommended, lang) { lang=normalizeLang(lang); const L=I18N[lang];
  const bar = quotaBarModel(tool.quota, tool.exhausted, lang);
  const fill =
    bar.percent === null
      ? `<div class="quota-fill quota-fill--unknown"></div>`
      : `<div class="quota-fill quota-fill--${bar.kind}" style="width:${bar.percent}%"></div>`;
  const isLocal = tool.quota.kind === "local-unlimited";
  const badges = [
    isRecommended && !tool.exhausted
      ? `<span class="badge badge--recommended">${L.recommended}</span>`
      : "",
    tool.exhausted
      ? `<span class="badge badge--exhausted">${L.exhausted}</span>`
      : `<span class="badge badge--${escapeHtml(tool.status)}">${escapeHtml(tool.statusLabel)}</span>`,
  ].join("");
  const controls = isLocal
    ? `<p class="controls-note">${L.localNote}</p>`
    : `
      <div class="controls">
        <label>${L.used}
          <input type="number" min="0" step="any" inputmode="decimal"
            data-field="used" value="${tool.quota.used == null ? "" : tool.quota.used}"
            placeholder="${L.unknown}">
        </label>
        <label>${L.total}
          <input type="number" min="0" step="any" inputmode="decimal"
            data-field="total" value="${tool.quota.total == null ? "" : tool.quota.total}"
            placeholder="${L.unknown}">
        </label>
        ${tool.quota.unit ? `<span class="unit">${escapeHtml(tool.quota.unit)}</span>` : ""}
        <button type="button" data-action="save-quota">${L.save}</button>
        ${
          tool.exhausted
            ? `<button type="button" data-action="unmark-exhausted">${L.restore}</button>`
            : `<button type="button" data-action="mark-exhausted">${L.mark}</button>`
        }
        ${tool.hasOverride ? `<button type="button" class="ghost" data-action="reset-tool">${L.reset}</button>` : ""}
      </div>
      ${
        tool.manuallyUpdatedAt
          ? `<p class="controls-note">${L.manual} ${escapeHtml(formatDate(tool.manuallyUpdatedAt))}. ${L.manualNote}</p>`
          : `<p class="controls-note">${L.fillNote}</p>`
      }`;
  return `
    <article class="card${tool.exhausted ? " card--exhausted" : ""}${isRecommended && !tool.exhausted ? " card--recommended" : ""}" data-tool-id="${escapeHtml(tool.id)}">
      <div class="card-head">
        <span class="priority">#${tool.priority}</span>
        <h3>${escapeHtml(localName(tool,lang))}</h3>
        ${badges}
      </div>
      <p class="purpose">${escapeHtml(tool.purpose)}</p>
      <div class="quota" role="img" aria-label="${L.quota}: ${escapeHtml(bar.label)}">
        <div class="quota-track">${fill}</div>
        <p class="quota-label">${escapeHtml(bar.label)}</p>
      </div>
      ${controls}
    </article>`;
}

function recommendationText(category, overrides, lang) { lang=normalizeLang(lang); const L=I18N[lang]; const catName=localName(category,lang);
  const rec = recommendNext(category, overrides);
  if (!rec) {
    return {
      rec: null,
      text: `${catName}: ${L.allOut}`,
      className: "recommend recommend--none",
    };
  }
  const hints = [
    rec.needsLogin ? L.needsLogin : "",
    rec.isLocalFallback ? L.localFallback : "",
  ].filter(Boolean);
  return {
    rec,
    text: `${catName} ${L.currentRec}#${rec.tool.priority} ${localName(rec.tool,lang)}${hints.length ? ` (${hints.join(" · ")})` : ""}`,
    className: "recommend",
  };
}

function renderApp(data, overrides, message, viewMode, messageKind, lang) { lang=normalizeLang(lang); const L=I18N[lang];
  overrides = overrides || {};
  viewMode = normalizeViewMode(viewMode);
  const toolCount = data.categories.reduce((n, c) => n + c.tools.length, 0);
  const localCount = data.categories.reduce(
    (n, c) => n + c.tools.filter((t) => t.status === "local").length,
    0
  );
  const exhaustedCount = data.categories.reduce(
    (n, c) => n + c.tools.filter((t) => effectiveTool(t, overrides).exhausted).length,
    0
  );
  const hasOverrides = Object.keys(overrides).length > 0;

  const sections = data.categories
    .map((cat) => {
      const { rec, text, className } = recommendationText(cat, overrides, lang);
      const cards = [...cat.tools]
        .sort((a, b) => a.priority - b.priority)
        .map((t) =>
          renderToolCard(effectiveTool(t, overrides), rec && rec.tool.id === t.id, lang)
        )
        .join("");
      return `
      <section class="category" data-category-id="${escapeHtml(cat.id)}">
        <div class="category-head">
          <h2>${escapeHtml(localName(cat,lang))}</h2>
          <p>${escapeHtml(cat.description)}</p>
        </div>
        <p class="${className}" data-recommendation>${escapeHtml(text)}</p>
        <div class="cards">${cards}</div>
        ${
          cat.notes.length
            ? `<ul class="notes">${cat.notes
                .map((n) => `<li>${escapeHtml(n)}</li>`)
                .join("")}</ul>`
            : ""
        }
      </section>`;
    })
    .join("");

  const isSample = data.sample === true;
  const isDefaultTable = data === DATA;
  return `
    <header class="hero">
      <p class="eyebrow">${L.eyebrow}</p>
      <h1>${L.title}</h1>
      ${
        isSample
          ? `<p class="sample-banner" role="alert">${L.sampleBanner}</p>`
          : ""
      }
      <p class="principle">${escapeHtml(data.principle)}</p>
      <div class="stats">
        <span><strong>${data.categories.length}</strong> ${L.categories}</span>
        <span><strong>${toolCount}</strong> ${L.tools}</span>
        <span><strong>${localCount}</strong> ${L.local}</span>
        <span><strong>${exhaustedCount}</strong> ${L.exhaustedN}</span>
      </div>
      <p class="source">${L.source}: ${escapeHtml(data.source)} · ${L.updated} ${escapeHtml(data.updatedAt)} · ${L.sourceNote}</p>
      <div class="toolbar">
        <button type="button" data-action="toggle-lang">${L.langBtn}</button>
        <span class="view-switch" role="group" aria-label="view">
          <button type="button" data-action="set-view-standard" aria-pressed="${viewMode === "standard"}">${L.standard}</button>
          <button type="button" data-action="set-view-compact" aria-pressed="${viewMode === "compact"}">${L.compact}</button>
        </span>
        <button type="button" data-action="export">${L.export}</button>
        <label class="button-like" for="import-file">${L.import}</label>
        <input type="file" id="import-file" accept=".json,application/json" hidden>
        ${
          isSample
            ? ""
            : `<button type="button" data-action="load-sample">${L.sample}</button>`
        }
        ${
          isDefaultTable
            ? ""
            : `<button type="button" data-action="restore-default">${L.restoreTable}</button>`
        }
        ${hasOverrides ? `<button type="button" class="ghost" data-action="reset-all">${L.resetAll}</button>` : ""}
      </div>
      <p class="toolbar-note">${L.toolbarNote}</p>
      <p class="message${messageKind === "error" ? " message--error" : ""}" role="status" aria-live="polite">${escapeHtml(message || "")}</p>
    </header>
    <main>${sections}</main>
    <footer class="rules">
      <h2>${L.rules}</h2>
      <ul>${data.rules.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>
      <p class="feedback">${L.feedback}<a href="https://github.com/qianli98666-ai/free-tools-rotation/issues" target="_blank" rel="noopener">GitHub Issues</a>${L.feedbackNote}</p>
    </footer>`;
}

/* ---------------- 浏览器接线 ---------------- */

function loadOverrides(storage) {
  try {
    return deserializeOverrides(storage.getItem(STORAGE_KEY));
  } catch {
    return {};
  }
}

function saveOverrides(storage, overrides) {
  try {
    storage.setItem(STORAGE_KEY, serializeOverrides(overrides));
    return true;
  } catch {
    return false;
  }
}

if (typeof document !== "undefined") {
  // 存储被浏览器拦截（隐私模式/禁用 cookie 等）时退回内存存储，页面照常能用，
  // 只在保存时如实提醒刷新会丢失，绝不整页空白。
  let storagePersistent = true;
  const storage = (() => {
    try {
      const s = window.localStorage;
      const probe = "__free-tools-rotation-probe__";
      s.setItem(probe, "1");
      try { s.removeItem(probe); } catch { /* 探针残留无害，不因此误判存储不可用 */ }
      return s;
    } catch {
      storagePersistent = false;
      const mem = new Map();
      return {
        getItem: (k) => (mem.has(k) ? mem.get(k) : null),
        setItem: (k, v) => mem.set(k, String(v)),
        removeItem: (k) => mem.delete(k),
      };
    }
  })();
  // 恢复上次状态（我的轮换表 / 导入的表 / 示例）；存档缺失或损坏时回退到我的轮换表，
  // 手动修改从 Day 2 的旧存储键读回。
  let state = null;
  try {
    state = deserializeState(storage.getItem(STATE_STORAGE_KEY));
  } catch {
    state = null;
  }
  if (!state) {
    state = { mode: "default", data: DATA, overrides: loadOverrides(storage) };
  }
  let message = "";
  let messageIsError = false;
  const appEl = document.getElementById("app");

  // Day 4 视图：?view=compact/standard 优先，其次记住的选择；切换后存本机。
  let storedView = null;
  try {
    storedView = storage.getItem(VIEW_STORAGE_KEY);
  } catch {
    storedView = null;
  }
  let lang = resolveLang(new URLSearchParams((window.location&&window.location.search)||"").get("lang"), (()=>{try{return storage.getItem(LANG_STORAGE_KEY);}catch{return null;}})());
  let viewMode = resolveViewMode(
    new URLSearchParams(
      (window.location && window.location.search) || ""
    ).get("view"),
    storedView
  );

  const render = () => {
    if (document.body.classList) {
      document.body.classList.toggle("view-compact", viewMode === "compact");
    }
    if (appEl.dataset) appEl.dataset.view = viewMode;
    // 键盘操作后重渲染不丢焦点：记住当前按钮（动作+工具），渲染后还回去。
    const active = document.activeElement;
    const focusAction =
      active && appEl.contains && appEl.contains(active) && active.dataset
        ? active.dataset.action
        : null;
    const focusCard =
      focusAction && active.closest ? active.closest("[data-tool-id]") : null;
    const focusToolId = focusCard ? focusCard.dataset.toolId : null;
    appEl.innerHTML = renderApp(
      state.data, state.overrides, message, viewMode,
      messageIsError ? "error" : "", lang
    ); if(document.documentElement) document.documentElement.lang = lang==="en"?"en":"zh-CN";
    if (focusAction) {
      // 标记用完/恢复可用是同一位置的配对按钮，动作名变了就找配对的那个。
      const paired = { "mark-exhausted": "unmark-exhausted", "unmark-exhausted": "mark-exhausted" };
      const actions = [focusAction, paired[focusAction]].filter(Boolean);
      let next = null;
      for (const a of actions) {
        next = appEl.querySelector(
          focusToolId
            ? `[data-tool-id="${focusToolId}"] button[data-action="${a}"]`
            : `button[data-action="${a}"]`
        );
        if (next) break;
      }
      if (next && next.focus) {
        try { next.focus({ preventScroll: true }); } catch { next.focus(); }
      }
    }
  };

  const persist = () => {
    try {
      storage.setItem(STATE_STORAGE_KEY, serializeState(state));
      // 我的轮换表的手动修改同步一份到 Day 2 旧键：载入示例/导入时不覆盖它，
      // 「恢复我的轮换表」时原样读回。
      if (state.mode === "default") saveOverrides(storage, state.overrides);
      return true;
    } catch {
      return false;
    }
  };

  const commit = (okMessage) => {
    messageIsError = false;
    message = !persist()
      ? `${okMessage}（注意：本机存储写入失败，刷新后会丢失）`
      : storagePersistent
        ? okMessage
        : `${okMessage}（注意：浏览器拦截了本机存储，本次修改刷新后会丢失）`;
    render();
  };

  const commitOverrides = (next, okMessage) => {
    state = { ...state, overrides: next };
    commit(okMessage);
  };

  const downloadExport = () => {
    const text = serializeExport(state.data, state.overrides);
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = exportFilename(state.data);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    messageIsError = false;
    message =
      state.mode === "sample"
        ? `已导出示例数据文件 ${a.download}（文件内已标注示例，非真实额度）。`
        : `已导出轮换表文件 ${a.download}，包含基础表与手动修改，可在别处导入回来。`;
    render();
  };

  appEl.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    try {
      if (action === "toggle-lang") { lang = lang==="en"?"zh":"en"; try{storage.setItem(LANG_STORAGE_KEY,lang);}catch{} message=""; render(); return; }
      if (action === "set-view-standard" || action === "set-view-compact") {
        viewMode = action === "set-view-compact" ? "compact" : "standard";
        try {
          storage.setItem(VIEW_STORAGE_KEY, viewMode);
        } catch {
          /* 存不下就只切当前页，不报错打扰 */
        }
        messageIsError = false;
        message =
          viewMode === "compact"
            ? "已切换到紧凑小组件视图，适合放在桌面一角扫一眼额度。"
            : "已切换到标准视图。";
        render();
        return;
      }
      if (action === "reset-all") {
        commitOverrides({}, "已清除全部手动修改，恢复轮换表值。");
        return;
      }
      if (action === "export") {
        downloadExport();
        return;
      }
      if (action === "load-sample") {
        // 不弹确认框：示例不覆盖我的轮换表与手动修改，随时可一键恢复，
        // 一键直达对首批试用用户更友好（Day 5 公开验证时确认框曾被自动化浏览器吞掉）。
        state = { mode: "sample", data: SAMPLE_DATA, overrides: {} };
        commit("已载入示例数据：所有工具名与额度数字均为示例演示，不是真实额度。");
        return;
      }
      if (action === "restore-default") {
        state = { mode: "default", data: DATA, overrides: loadOverrides(storage) };
        commit("已恢复我的轮换表，之前的手动修改原样保留。");
        return;
      }
      const card = button.closest("[data-tool-id]");
      const toolId = card && card.dataset.toolId;
      const found = toolId && findTool(state.data, toolId);
      if (!found) return;
      const { category, tool } = found;
      const recAfter = (next) => recommendationText(category, next, lang).text;

      if (action === "save-quota") {
        const used = parseQuotaInput(
          card.querySelector('[data-field="used"]').value,
          "已用额度"
        );
        const total = parseQuotaInput(
          card.querySelector('[data-field="total"]').value,
          "总额度"
        );
        const next = updateQuota(state.data, state.overrides, toolId, { used, total });
        const eff = effectiveTool(tool, next);
        commitOverrides(
          next,
          `已更新 ${tool.name} 额度${eff.exhausted ? "，已达总额，自动标记用完" : ""}。${recAfter(next)}。`
        );
      } else if (action === "mark-exhausted") {
        const next = markExhausted(state.data, state.overrides, toolId);
        commitOverrides(next, lang==="en"?`Marked ${localName(tool,lang)} exhausted. ${recAfter(next)}.`:`已标记 ${tool.name} 用完。${recAfter(next)}。`);
      } else if (action === "unmark-exhausted") {
        const next = unmarkExhausted(state.data, state.overrides, toolId);
        commitOverrides(next, lang==="en"?`Restored ${localName(tool,lang)} as available. ${recAfter(next)}.`:`已恢复 ${tool.name} 可用。${recAfter(next)}。`);
      } else if (action === "reset-tool") {
        const next = resetTool(state.overrides, toolId);
        commitOverrides(next, `已恢复 ${tool.name} 为轮换表值。${recAfter(next)}。`);
      }
    } catch (err) {
      messageIsError = true;
      message = err && err.message ? err.message : "操作失败，请检查输入。";
      render();
    }
  });

  appEl.addEventListener("change", async (event) => {
    const input = event.target;
    if (!input || input.id !== "import-file") return;
    const file = input.files && input.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      // 先完整校验，校验不过直接报错，当前数据一点不动。
      const imported = parseImport(text);
      const summary = `${imported.data.categories.length} 个分类、${countTools(imported.data)} 个工具${imported.isSample ? "（示例数据，数字虚构）" : ""}`;
      if (
        !window.confirm(
          `导入「${file.name}」？将切换显示为导入的轮换表（${summary}）。你的轮换表与手动修改不会被覆盖，随时可恢复。`
        )
      ) {
        messageIsError = false;
        message = "已取消导入，当前数据不变。";
        render();
        return;
      }
      state = {
        mode: imported.isSample ? "sample" : "imported",
        data: imported.data,
        overrides: imported.overrides,
      };
      commit(
        `已导入轮换表：${summary}。${
          imported.droppedOverrides
            ? `有 ${imported.droppedOverrides} 条手动修改对不上工具，已丢弃。`
            : ""
        }`
      );
    } catch (err) {
      messageIsError = true;
      message = `${err && err.message ? err.message : "导入失败"}。当前数据不变。`;
      render();
    }
  });

  render();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    DATA,
    SAMPLE_DATA,
    STORAGE_KEY,
    STATE_STORAGE_KEY,
    EXPORT_FORMAT,
    normalizeData,
    buildExportPayload,
    serializeExport,
    exportFilename,
    parseImport,
    serializeState,
    deserializeState,
    countTools,
    VIEW_STORAGE_KEY,
    LANG_STORAGE_KEY, normalizeLang, resolveLang, I18N,
    normalizeViewMode,
    resolveViewMode,
    quotaBarModel,
    renderApp,
    renderToolCard,
    effectiveTool,
    isExhausted,
    parseQuotaInput,
    updateQuota,
    markExhausted,
    unmarkExhausted,
    resetTool,
    recommendNext,
    recommendationText,
    serializeOverrides,
    deserializeOverrides,
    loadOverrides,
    saveOverrides,
  };
}
