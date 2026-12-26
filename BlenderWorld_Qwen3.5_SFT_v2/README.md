# BlenderWorld · Qwen3.5 三字段训练集 · SFT v2

[看 210 题的四视角成品、交付回复和工具返回](05_成品与工具返回/) · [看 Video-DR 的工具对照](../Video-DR_轨迹对照/)

**[按题名浏览 210 题](任务目录.md)**　·　[下载 JSON、JSONL 和索引](https://github.com/Xiaoxiang100/analysis_of_trace/releases/download/blenderworld-qwen35-sft-v2/BW-Qwen35-v2-data-880.zip)　·　[下载原分辨率图片](https://github.com/Xiaoxiang100/analysis_of_trace/releases/tag/blenderworld-qwen35-sft-v2)

| 入口 | 内容 | 数量 |
|---|---|---:|
| [04 训练文件（JSONL）](04_训练文件_JSONL/) | 全量与高分标准 JSONL，以及按题拆分的 210 个缩进格式化 `.json` | 880 条 / 587 条 / 210 题 |
| [05 成品与工具返回](05_成品与工具返回/) | 210 题的四视角成品图、评测记录、交付回复与读图返回对照 | 210 题 |

## 按题查看（格式化 JSON）

标准 `.jsonl` 需要一行一条无缩进，不便人眼阅读，因此在 [按题拆分_210题/](04_训练文件_JSONL/按题拆分_210题/) 中每道题保存为一个带缩进换行的 `.json` 数组，按时间顺序依次排列各段执行样本与压缩摘要（最后一条是完成交付）。例如 [001 黄昏中的法式科幻公寓](04_训练文件_JSONL/按题拆分_210题/001_黄昏中的法式科幻公寓.json) 包含 5 条样本，单段完成的 [007 昏暗的七十年代客厅](04_训练文件_JSONL/按题拆分_210题/007_昏暗的七十年代客厅.json) 包含 1 条样本。训练框架直接读取外层的 `全量_880条.jsonl` 或 `高分_587条.jsonl` 即可。

执行至压缩点的 335 条记录以工具返回结束，每条之后紧跟对应的压缩摘要。分段沿用原始边界，未按长度裁剪。

## 数据格式

- 每条训练记录只含 `messages`、`tools`、`images`。消息保留 `role`、`content` 和布尔值 `loss`。`tools` 是 JSON 字符串。
- 执行样本有 11,793 个助手目标轮次。压缩样本只训练最后的 335 个摘要，历史中的 8,749 个助手轮次标为 `loss=false`。系统提示、用户输入和工具返回均不计入损失。
- `按题拆分_210题/` 与 `全量_880条.jsonl` 对应同一批 880 条样本；`高分_587条.jsonl` 选取评分 ≥ 0.95 的 149 题，已包含在全量版中，请勿合并计数。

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

`images` 中的相对路径以 `BlenderWorld_Qwen3.5_SFT_v2/` 为根，例如 `images/001/001.png`。按消息中 `<image>` 的出现顺序读取。共 3,071 张，已逐张核对解码像素和尺寸。

公开版已清理内部路径、网络地址和会话标识，图片使用相对路径。长度沿用脱敏前母版的统计，公开文本可能与本地原文逐字不同。
