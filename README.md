# free-tools-rotation — 免费工具轮换

**中文**：一个给 AI agent 用的 skill。做视频和日常内容时，按环节（画面、配音、口型、动效、字幕……）排好免费工具的顺位，额度用完自动换下一个，每个环节留本地 / 开源兜底，全程不花钱，付费 / 绑卡 / 实名先问用户。

**English**: An agent skill for zero-cost content production. For each stage of the pipeline (visuals, voiceover, lip-sync, motion, subtitles, …) it keeps a ranked list of free-quota tools, switches to the next one when a quota runs out, keeps a local/open-source fallback for every stage, and asks before any payment, card binding, or real-name verification.

## 网页版面板 / Web panel

不想装 skill 也能直接用网页版：按画面、配音、口型、动效字幕分类排顺位，
填已用/总额看额度条，标记用完后自动推荐下一个；可导入/导出自己的轮换表（JSON），
有示例数据一键载入、紧凑小组件视图，手机上也能用。不用注册，
数据只存在你自己的浏览器里，不上传。

**在线试用**：https://qianli98666-ai.github.io/free-tools-rotation/

用法 3 步：① 看每个分类顶部绿色横幅的当前推荐；② 用后填「已用 / 总额」保存
（不知道留空，如实显示未知），耗尽点「标记用完」自动轮换；
③ 导出 JSON 改成自己的工具表再导入回来。

反馈提建议请提 Issue。额度数字只写实测或自己填写的，未知就标未知，不编造。

## 安装 / Install

把 `SKILL.md` 放进你的 agent skills 目录即可（支持 SKILL.md 格式的 agent 均可）：

```bash
git clone https://github.com/qianli98666-ai/free-tools-rotation.git
cp -r free-tools-rotation ~/.agent/skills/   # 路径按你的 agent 调整
```

## 用法 / Usage

1. 复制 `examples/registry.example.md`，按你的工具改成自己的轮换表；或用 JSON 版配合脚本。
2. 开工前让 agent 按轮换表选工具；额度耗尽时标记并切换：

```bash
# 查看各环节当前可用工具
python3 scripts/rotate.py status --registry examples/registry.example.json

# 标记某工具额度用完，自动输出下一个
python3 scripts/rotate.py mark-exhausted voiceover cloud-tts-a --registry examples/registry.example.json

# 额度重置后恢复
python3 scripts/rotate.py reset --registry examples/registry.example.json
```

状态默认存在脚本同目录 `state.json`，可用 `--state <路径>` 指定。

## 示例轮换表 / Example registry

| 环节 Stage | 顺位 1 | 顺位 2 | 本地兜底 Fallback |
|---|---|---|---|
| 画面 Visuals | 云端视频生成（免费额度） | 云端图片生成 | 本地排版 / 图文版 |
| 配音 Voiceover | 云端 TTS A | 云端 TTS B | 开源 TTS |
| 口型 Lip-sync | 云端数字人 | 免费 GPU + 开源口型模型 | 字幕版（无人声） |
| 动效字幕 Motion & subtitles | 本地动效渲染 | — | FFmpeg |
| 转录 Transcription | 云端 ASR 免费额度 | — | 本地 Whisper |

完整示例见 `examples/registry.example.md` 与 `examples/registry.example.json`。

## 规则要点 / Rules

- 新工具入表前核实：免费额度、商用条件、水印、绑卡 / 实名门槛。
- 额度不足立即切下一顺位，不反复重试。
- 付费、绑卡、实名一律先问用户。
- 每次失败记一行，避免反复撞同一限额。

## License

MIT © 2026 qianli98666-ai
