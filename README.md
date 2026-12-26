# 轨迹分析与可视化 · Analysis of Trace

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
