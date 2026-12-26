# Video-DR · 从工具调用到最终答案

双击解压后仓库中的 **Video-DR_轨迹对照/index.html**，可以离线查看每步返回、切换到 BlenderWorld 图集。只在 GitHub 浏览时，直接点击下表的题名。

建议先看 [05 悉尼歌剧院](05_悉尼歌剧院的设计师/)，再看 [09 停机坪上的客机](09_停机坪上的客机/)。前者的网页结果直接给出设计人，后者的搜索词已经含有候选机型。两题都走完了流程，但能支持结论的证据强度不同。

这 8 条来自仓库 [VideoSearcher 参考集](../reference/README.md) 中 ID 以 `vdr-sft-` 开头的记录，沿用原编号。07、08 来自另一批数据，未收入本页。共 27 次调用，432 处图片引用，包含开头提供给模型的采样帧。**这些是已有视频问答轨迹，最终产物是文字答案。** 没有独立判分或标准答案字段，下表只评估记录里的证据。

| 画面 | 问题 | 工具调用次数 | 原答案 | 证据说明 |
|---|---|---:|---|---|
| [![画面](../reference/video_dr_gen/deepeyes_1000_nocandidate_500test_2.5flashlite_2.5pro/frames/00384__00384_Pacific%20giant%20salamander_gkIzYiLfcdA/frame_000000.jpg)](01_识别林间蝾螈/) | [01 · 识别林间蝾螈](01_识别林间蝾螈/)<br>画面里的动物叫什么？ | 2 | Pacific giant salamander | 图搜结果直接给出名称 |
| [![画面](../reference/video_dr_gen/youtube_web_2.5flashlite_2.5pro/frames/00014__00014_Jensen%20Huang_-W_MnEkwwPw/frame_000000.jpg)](02_公司成立到市值里程碑/) | [02 · 公司成立到市值里程碑](02_公司成立到市值里程碑/)<br>从图中人物创办公司到公司市值首次突破四万亿美元，相隔多少年？ | 2 | 32 | 年份可以复算 |
| [![画面](../reference/video_dr_gen/youtube_web_2.5flashlite_2.5pro/frames/00003__00003_Stanley%20Druckenmiller_LkJ8gmadmfw/frame_000025.jpg)](03_两次投资事件相隔多久/) | [03 · 两次投资事件相隔多久](03_两次投资事件相隔多久/)<br>从成立投资公司到题中提到的 2024 年投资，相隔多少年？ | 3 | 43 | 年份可以复算 |
| [![画面](../reference/video_dr_gen/youtube_web_2.5flashlite_2.5pro/frames/00169__00169_Elgin%20Marbles_EqwqQVbNOtk/frame_000059.jpg)](04_博物馆里的古代雕塑/) | [04 · 博物馆里的古代雕塑](04_博物馆里的古代雕塑/)<br>这组古代雕塑叫什么？ | 3 | Parthenon sculptures / Elgin Marbles | 局部线索指向整组藏品 |
| [![画面](../reference/video_dr_gen/fvqa_2.5flashlite_2.5pro/frames/fvqa_327_aug__fvqa_327_aug_Sydney%20Opera%20House_-Imu2BMnydc/frame_000008.jpg)](05_悉尼歌剧院的设计师/) | [05 · 悉尼歌剧院的设计师](05_悉尼歌剧院的设计师/)<br>视频中那座白色帆形的滨水建筑是谁设计的？ | 3 | Jørn Utzon | 返回直接支持答案 |
| [![画面](../reference/video_dr_gen/youtube_images_2.5flashlite_2.5pro/frames/00650__00650_Anomalocaris_6_sfpjUI0kY/frame_000005.jpg)](06_史前海洋生物与地质时期/) | [06 · 史前海洋生物与地质时期](06_史前海洋生物与地质时期/)<br>画面中的红褐色分节海洋动物代表哪个地质时期？ | 4 | Cambrian period | 答案有依据，放大步骤效果弱 |
| [![画面](../reference/video_dr_gen/youtube_images_2.5flashlite_2.5pro/frames/00357__00357_Tupolev%20Tu-204_sWKhJ0Kifc8/frame_000119.jpg)](09_停机坪上的客机/) | [09 · 停机坪上的客机](09_停机坪上的客机/)<br>廊桥旁这架机翼下装有发动机的客机是什么型号？ | 5 | Tupolev Tu-204 | 具体机型仍需核实 |
| [![画面](../reference/video_dr_gen/youtube_web_2.5flashlite_2.5pro/frames/00183__00183_parquet%20patterns_P3bI7X9gc3g/frame_000100.jpg)](10_木地板拼花工艺/) | [10 · 木地板拼花工艺](10_木地板拼花工艺/)<br>两种木地板图案使用的工艺统称是什么？ | 5 | Parquetry | 两段画面支持上位概念 |

## 为什么搜不到 tool_response 字段

以第 05 题取第 8 帧为例。模型调用 `find_frame`，工具返回一行说明和一张图。三个文件记录了同一件事。

1. [原始 JSONL](../reference/05.jsonl) 用 `conversations` 存对话，工具结果放在 `from: "human"` 的消息中，文本已带 `<tool_response>` 标签。
2. [Qwen3.5 三字段 JSON](05_悉尼歌剧院的设计师/Qwen3.5_三字段.json) 用 `role: "tool"` 表示工具结果。读取消息的 `content` 就能看到返回内容。图片按 `<image>` 出现的顺序从顶层 `images` 取，路径相对于仓库根目录。`loss: false` 表示这条消息作为上下文，不要求模型学习生成工具结果。
3. [Qwen3.5 模板渲染全文](05_悉尼歌剧院的设计师/Qwen3.5_渲染全文.txt) 展示模型对话的文本形式。模板把工具返回包在 `<tool_response>` 中，连续多条工具结果共用一个 user 消息块。这里保留视觉预处理前的 `<image>` 占位符。

**三字段文件中的消息**

```json
{"role":"tool","content":"Here is Frame 8:\n<image>","loss":false}
```

**模板渲染出的这一段**

```text
<|im_start|>user
<tool_response>
Here is Frame 8:
<image>
</tool_response><|im_end|>
```

## 对照版做了哪些转换

- 原始文件完整保留。对照版将工具定义移入 `tools`，调整系统提示中的调用格式说明，保留原工作流和最终 `<answer>` 约定。
- 把原来的 JSON 调用转换成 Qwen3.5 的 `<tool_call>`、`<function=...>` 和 `<parameter=...>` 写法。工具返回只去掉外层标签，交给模板加回。
- 使用指定检查点 `staticaes_qwen35_2b_ckpt1400` 的 `chat_template.jinja`，先将 `tools` 字符串解析为列表，再渲染完整对话。核对了 27 条原始返回在渲染后逐条保留、图片占位符和路径数量一致。没有重新调用搜索工具或生成答案。

如需对比建模任务，请看 [BlenderWorld 的成品和读图返回](../BlenderWorld_Qwen3.5_SFT_v2/05_成品与工具返回/)。建模任务的交付回复直接保存在最后一个执行段里。
