# 轨迹分析与可视化 · Analysis of Trace

**[Video-DR · 8 条逐步对照](Video-DR_轨迹对照/)**　·　**[BlenderWorld · 210 题四视角成品](BlenderWorld_Qwen3.5_SFT_v2/05_成品与工具返回/)**

| [05 · 谁设计了歌剧院？](Video-DR_轨迹对照/05_悉尼歌剧院的设计师/) | [001 · 黄昏中的公寓](BlenderWorld_Qwen3.5_SFT_v2/05_成品与工具返回/001_黄昏中的法式科幻公寓.md) | [084 · 危地马拉城雨夜](BlenderWorld_Qwen3.5_SFT_v2/05_成品与工具返回/084_危地马拉城雨夜.md) |
|---|---|---|
| ![视频帧](./reference/video_dr_gen/fvqa_2.5flashlite_2.5pro/frames/fvqa_327_aug__fvqa_327_aug_Sydney%20Opera%20House_-Imu2BMnydc/frame_000008.jpg) | ![公寓](BlenderWorld_建模轨迹_SFT_v2/04_可视化资源/media/cf_ba6dd769997a14b2751c/thumb.webp) | ![雨夜](BlenderWorld_建模轨迹_SFT_v2/04_可视化资源/media/cf_9259b179d2fa0c495b66/thumb.webp) |
| 从选帧、取图到搜索设计师 | 原评测 1.00，含过程图和最终交付 | 原评测 0.80，切到正面机位查看问题 |

### 工具返回在哪里

在 Qwen3.5 训练 JSON 里找 `"role": "tool"`，它的 `content` 就是工具实际返回的内容。模板渲染时再加上 `<tool_response>`。例如 [001 第一次读图](BlenderWorld_Qwen3.5_SFT_v2/05_成品与工具返回/001_黄昏中的法式科幻公寓.md#一次真实的读图调用) 读取 `renders/step_01.png` 后，文件里保存了这条消息。

```json
{"role":"tool","content":"Loaded image: step_01.png\n<image>","loss":false}
```

```text
<tool_response>
Loaded image: step_01.png
<image>
</tool_response>
```

用指定的 Qwen3.5 模板检查了 880 条样本，每条的调用数、工具消息数和渲染出的返回块数都相等。执行样本有 13,335 条工具返回，压缩摘要样本另含 9,727 条历史返回。分段任务要打开最后的 **完成交付** 文件看最终回答。评测分数来自建模时的原记录，训练后效果还需另测。

## BlenderWorld · Qwen3.5 三字段训练集

[按题名浏览 210 题](BlenderWorld_Qwen3.5_SFT_v2/任务目录.md) · [下载数据包和原分辨率图片](https://github.com/Xiaoxiang100/analysis_of_trace/releases/tag/blenderworld-qwen35-sft-v2)

| 入口 | 组织方式 | 数量 |
|---|---|---:|
| [单段完成](BlenderWorld_Qwen3.5_SFT_v2/01_单段完成_25题/) | 一题一个 JSON | 25 题 |
| [分段续接](BlenderWorld_Qwen3.5_SFT_v2/02_分段续接_185题/) | 每道题按段号排列，执行记录和压缩摘要放在一起 | 185 题 |
| [训练文件](BlenderWorld_Qwen3.5_SFT_v2/04_训练文件_JSONL/) | 全量和高分子集，每行只含 `messages`、`tools`、`images` | 880 条 / 587 条 |

[逐样本索引](BlenderWorld_Qwen3.5_SFT_v2/03_索引与统计/逐样本索引.csv) · [超过 64K 的 11 条样本](BlenderWorld_Qwen3.5_SFT_v2/03_索引与统计/超过64K的11条样本.md)

## BlenderWorld 建模轨迹 · SFT v2 · 查看器与评测明细

以下是同一批任务的展示版，含评测和审计字段。

**[按题名浏览 210 道建模任务](BlenderWorld_建模轨迹_SFT_v2/任务目录.md)**

| 入口 | 适合查看 | 数量 |
|---|---|---:|
| [完整连续轨迹](BlenderWorld_建模轨迹_SFT_v2/01_完整连续轨迹_210题/) | 从任务要求到最终评测的全过程，每题一个 JSON | 210 题 |
| [独立训练样本](BlenderWorld_建模轨迹_SFT_v2/02_独立训练样本_880条/) | 分开的建模执行和压缩摘要，每条一个 JSON | 880 条 |
| [逐题长度与评分](BlenderWorld_建模轨迹_SFT_v2/03_长度统计与索引/逐题长度.csv) | 每题的 token 数、轮数和评分 | 210 行 |

[查看界面预览与长度分布](BlenderWorld_建模轨迹_SFT_v2/)。离线浏览时，解压后双击 **BlenderWorld_建模轨迹_SFT_v2/index.html**。

## Code2Video

双击 **code2video/index.html** 即可在浏览器中离线查看 26 个 BlenderWorld 案例。

- [查看器说明](code2video/README.md)
- [全部轨迹索引](code2video/index.json)
- [直接阅读花朵建模轨迹](code2video/traces/bw_0043.json)
- [主会话与子任务的逐事件轨迹](trace_original/README.md)
- [asm-agent](asm-agent/) 为预留目录。
