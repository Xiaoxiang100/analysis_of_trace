# Qwen3.5 训练文件

| 文件 / 目录 | 题数 | 执行 | 压缩摘要 | 说明 |
|---|---:|---:|---:|---|
| [全量_880条.jsonl](全量_880条.jsonl) | 210 | 545 | 335 | 全部样本合并为单个 JSONL |
| [高分_587条.jsonl](高分_587条.jsonl) | 149 | 368 | 219 | 评分 ≥ 0.95 的高分子集 |
| [按题拆分_210题/](按题拆分_210题/) | 210 | 545 | 335 | 一题一个带缩进换行的 `.json` 数组，按段序排列，便于直接阅读 |

高分版已包含在全量版中。GitHub 可能无法直接预览大文件，可[下载数据包](https://github.com/Xiaoxiang100/analysis_of_trace/releases/download/blenderworld-qwen35-sft-v2/BW-Qwen35-v2-data-880.zip)或从[任务目录](../任务目录.md)逐条阅读。图片包见[发布页](https://github.com/Xiaoxiang100/analysis_of_trace/releases/tag/blenderworld-qwen35-sft-v2)。
