# BlenderWorld · Qwen3.5 三字段训练集 · SFT v2

[看 210 题的四视角成品、交付回复和工具返回](05_成品与工具返回/) · [看 Video-DR 的工具对照](../Video-DR_轨迹对照/)

**[按题名浏览 210 题](任务目录.md)**　·　[下载 JSON、JSONL 和索引](https://github.com/Xiaoxiang100/analysis_of_trace/releases/download/blenderworld-qwen35-sft-v2/BW-Qwen35-v2-data-880.zip)　·　[下载原分辨率图片](https://github.com/Xiaoxiang100/analysis_of_trace/releases/tag/blenderworld-qwen35-sft-v2)

| 入口 | 内容 | 数量 |
|---|---|---:|
| [01 单段完成](01_单段完成_25题/) | 一次完成的任务，每题一个 JSON | 25 题 · 25 条 |
| [02 分段续接](02_分段续接_185题/) | 每题一个文件夹，压缩前的执行和摘要在同一子目录 | 185 题 · 855 条 |
| [03 逐样本索引](03_索引与统计/逐样本索引.csv) | 对照题号、段号、样本 ID、长度、评分和文件名 | 880 行 |
| [04 训练文件](04_训练文件_JSONL/) | 全量和高分子集，按原始行序排列 | 880 条 / 587 条 |

## 怎么读分段题

以 [001 黄昏中的法式科幻公寓](02_分段续接_185题/01_室内/001_黄昏中的法式科幻公寓/) 为例。沿着段号往下看，每次压缩都有一份执行记录和一份交接摘要，最后一份文件给出交付结果。

```text
001_黄昏中的法式科幻公寓/
├── 第01段_压缩续接/
│   ├── 01_执行至压缩点.json
│   └── 02_压缩摘要.json
├── 第02段_压缩续接/
│   ├── 01_执行至压缩点.json
│   └── 02_压缩摘要.json
└── 第03段_完成交付.json
```

执行至压缩点的 335 条记录以工具返回结束。每条都有一份对应的压缩摘要。分段沿用原始边界，未按长度裁剪。[超过 64K 的 11 条样本](03_索引与统计/超过64K的11条样本.md) 单独列出，保留全文。

## 数据格式

- 每条训练记录只含 `messages`、`tools`、`images`。消息保留 `role`、`content` 和布尔值 `loss`。`tools` 是 JSON 字符串。
- 执行样本有 11,793 个助手目标轮次。压缩样本只训练最后的 335 个摘要，历史中的 8,749 个助手轮次标为 `loss=false`。系统提示、用户输入和工具返回均不计入损失。
- 逐题 JSON 与全量 JSONL 对应同一批样本。高分版选取评分 ≥ 0.95 的 149 题，已包含在全量版中。请勿合并计数。
- [全量元数据](03_索引与统计/全量_880条_元数据.jsonl) 和 [高分元数据](03_索引与统计/高分_587条_元数据.jsonl) 各自逐行对应同名训练文件。`line_idx` 从 0 开始，CSV 中的全量行号从 1 开始。

## 图片和路径

将数据包和 6 个图片包解压到同一个父目录，合并同名的 `BlenderWorld_Qwen3.5_SFT_v2` 文件夹。只查看 JSON 时，下载数据包即可。仓库源码包不含原分辨率图片。

| 场景与题号 | 张数 | 大小 |
|---|---:|---:|
| [室内 001–040](https://github.com/Xiaoxiang100/analysis_of_trace/releases/download/blenderworld-qwen35-sft-v2/BW-Qwen35-v2-images-001-040-interior.zip) | 641 | 1083 MB |
| [室内 041–080](https://github.com/Xiaoxiang100/analysis_of_trace/releases/download/blenderworld-qwen35-sft-v2/BW-Qwen35-v2-images-041-080-interior.zip) | 560 | 886 MB |
| [建筑外景 081–115](https://github.com/Xiaoxiang100/analysis_of_trace/releases/download/blenderworld-qwen35-sft-v2/BW-Qwen35-v2-images-081-115-exterior.zip) | 550 | 848 MB |
| [建筑外景 116–150](https://github.com/Xiaoxiang100/analysis_of_trace/releases/download/blenderworld-qwen35-sft-v2/BW-Qwen35-v2-images-116-150-exterior.zip) | 491 | 790 MB |
| [自然景观 151–180](https://github.com/Xiaoxiang100/analysis_of_trace/releases/download/blenderworld-qwen35-sft-v2/BW-Qwen35-v2-images-151-180-nature.zip) | 409 | 637 MB |
| [自然景观 181–210](https://github.com/Xiaoxiang100/analysis_of_trace/releases/download/blenderworld-qwen35-sft-v2/BW-Qwen35-v2-images-181-210-nature.zip) | 420 | 655 MB |

`images` 中的相对路径以 `BlenderWorld_Qwen3.5_SFT_v2/` 为根，例如 `images/001/001.png`。按消息中 `<image>` 的出现顺序读取。共 3,071 张，已逐张核对解码像素和尺寸。[图片包校验值](03_索引与统计/图片分包_SHA256.txt)

公开版已清理内部路径、网络地址和会话标识，图片使用相对路径。长度沿用脱敏前母版的统计，公开文本可能与本地原文逐字不同。
