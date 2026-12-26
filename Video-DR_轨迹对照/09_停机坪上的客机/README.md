# 09 · 停机坪上的客机

[全部案例](../README.md) · [原始 JSONL](../../reference/09.jsonl) · [原始图文](../../reference/09.md) · [三字段 JSON](Qwen3.5_三字段.json) · [模板渲染全文](Qwen3.5_渲染全文.txt)

**问题**　廊桥旁这架机翼下装有发动机的客机是什么型号？

**原轨迹答案**　Tupolev Tu-204

![返回图 1](../../reference/video_dr_gen/youtube_images_2.5flashlite_2.5pro/frames/00357__00357_Tupolev%20Tu-204_sWKhJ0Kifc8/frame_000119.jpg)

**具体机型仍需核实**　图搜主要支持航司身份。末次网页查询已经带有 Tu-204，返回说明这家航司使用过该机型。仅凭机队信息无法确定镜头里这一架。可以再核对注册号、舷窗及机身细节。

以下按调用顺序展示原始记录中的返回。调用采用 Qwen3.5 模板格式，展开每步可对照原记录和三字段存储。完整对话含 69 处图片引用。

## 01 · `choose_frames`

抽取第 117 至 119 帧。

**模型调用**

````xml
<tool_call>
<function=choose_frames>
<parameter=start_frame_index>
117
</parameter>
<parameter=end_frame_index>
119
</parameter>
</function>
</tool_call>
````

**工具实际返回**

````text
<tool_response>
Here are 3 uniformly sampled frames from the interval [Frame 117 to Frame 119]:

<image>
<image>
<image>
</tool_response>
````

![返回图 1](../../reference/video_dr_gen/youtube_images_2.5flashlite_2.5pro/frames/00357__00357_Tupolev%20Tu-204_sWKhJ0Kifc8/frame_000117.jpg) ![返回图 2](../../reference/video_dr_gen/youtube_images_2.5flashlite_2.5pro/frames/00357__00357_Tupolev%20Tu-204_sWKhJ0Kifc8/frame_000118.jpg) ![返回图 3](../../reference/video_dr_gen/youtube_images_2.5flashlite_2.5pro/frames/00357__00357_Tupolev%20Tu-204_sWKhJ0Kifc8/frame_000119.jpg)

<details><summary>对照原始调用与三字段 JSON 中的工具消息</summary>


````json
{
  "name": "choose_frames",
  "arguments": {
    "start_frame_index": 117,
    "end_frame_index": 119
  }
}
````



````json
{
  "role": "tool",
  "content": "Here are 3 uniformly sampled frames from the interval [Frame 117 to Frame 119]:\n\n<image>\n<image>\n<image>",
  "loss": false
}
````

</details>

## 02 · `find_frame`

锁定第 119 帧，查看机身和登机桥。

**模型调用**

````xml
<tool_call>
<function=find_frame>
<parameter=frame_index>
119
</parameter>
</function>
</tool_call>
````

**工具实际返回**

````text
<tool_response>
Here is Frame 119:
<image>
</tool_response>
````

![返回图 1](../../reference/video_dr_gen/youtube_images_2.5flashlite_2.5pro/frames/00357__00357_Tupolev%20Tu-204_sWKhJ0Kifc8/frame_000119.jpg)

<details><summary>对照原始调用与三字段 JSON 中的工具消息</summary>


````json
{
  "name": "find_frame",
  "arguments": {
    "frame_index": 119
  }
}
````



````json
{
  "role": "tool",
  "content": "Here is Frame 119:\n<image>",
  "loss": false
}
````

</details>

## 03 · `zoom_in`

放大机身与发动机。

**模型调用**

````xml
<tool_call>
<function=zoom_in>
<parameter=bbox>
[203, 363, 804, 675]
</parameter>
</function>
</tool_call>
````

**工具实际返回**

````text
<tool_response>
Here is the zoomed-in region [x1=0.203, y1=0.363, x2=0.804, y2=0.675] of Frame 119:
<image>
</tool_response>
````

![返回图 1](../../reference/video_dr_gen/youtube_images_2.5flashlite_2.5pro/crops/00357__00357_Tupolev%20Tu-204_sWKhJ0Kifc8/crop_001.jpg)

<details><summary>对照原始调用与三字段 JSON 中的工具消息</summary>


````json
{
  "name": "zoom_in",
  "arguments": {
    "bbox": [
      203,
      363,
      804,
      675
    ]
  }
}
````



````json
{
  "role": "tool",
  "content": "Here is the zoomed-in region [x1=0.203, y1=0.363, x2=0.804, y2=0.675] of Frame 119:\n<image>",
  "loss": false
}
````

</details>

## 04 · `image_search`

反向图片搜索主要返回航司信息。

**模型调用**

````xml
<tool_call>
<function=image_search>
<parameter=bbox>
[203, 0, 804, 1000]
</parameter>
</function>
</tool_call>
````

**工具实际返回**

````text
<tool_response>
Reverse Image Search Results (region [0.203, 0.000, 0.804, 1.000] of Frame 119):

Summary: The search results primarily focus on Air Koryo, North Korea's national airline, highlighting its resumption of international flights post-COVID and specific routes such as the flight from Pyongyang to Vladivostok. Several sources discuss the airline's reputation, including a debate over whether it truly deserves a one-star rating, alongside a list of its destinations and a YouTube video documenting a flight experience. While most results center on Air Koryo, one snippet mentions China Eastern Airlines seeking approval to shift flights between New York and Shanghai, which appears unrelated to the airline in question. Additionally, a news report covers NBC News correspondent Bill Neely traveling to North Korea to report on floods, indicating broader media coverage of the country. Overall, the results provide a mix of operational updates, traveler experiences, and general news regarding North Korea, with no conflicting information regarding the airline's identity.

Top Lens Results:

Result 1:
  Title: Air Koryo Operates North Korea's 1st Post-COVID ...
  Source: Simple Flying
  URL: https://simpleflying.com/air-koryo-resumes-north-korea-international-flights/

Result 2:
  Title: Air Koryo Tu-204-300 | Flight from Pyongyang to Vladivostok ...
  Source: Reddit
  URL: https://www.reddit.com/r/northkorea/comments/1heakgx/air_koryo_tu204300_flight_from_pyongyang_to/

Result 3:
  Title: List of Air Koryo destinations - Wikipedia
  Source: Wikipedia
  URL: https://en.wikipedia.org/wiki/List_of_Air_Koryo_destinations

Result 4:
  Title: China Eastern Airlines seeks U.S. approval to shift New York ...
  Source: Reuters
  URL: https://www.reuters.com/business/aerospace-defense/china-eastern-airlines-seeks-us-approval-shift-new-york-shanghai-flights-2022-03-16/

Result 5:
  Title: 1000 Subscribers! FLIGHT TO NORTH KOREA 🇰🇵 Air Koryo ...
  Source: YouTube
  URL: https://www.youtube.com/watch?v=l5tyK4zROfs

Result 6:
  Title: Is Air Koryo Really a 1 Star Airline? | Rocky Road Travel ...
  Source: Rocky Road Travel
  URL: https://rockyroadtravel.com/is-air-koryo-a-1-star-airline/

Result 7:
  Title: North Korea Floods: NBC News' Bill Neely Travels to Orang
  Source: NBC News
  URL: https://www.nbcnews.com/news/world/north-korea-floods-nbc-news-bill-neely-travels-orang-n657256
</tool_response>
````

<details><summary>对照原始调用与三字段 JSON 中的工具消息</summary>


````json
{
  "name": "image_search",
  "arguments": {
    "bbox": [
      203,
      0,
      804,
      1000
    ]
  }
}
````



````json
{
  "role": "tool",
  "content": "Reverse Image Search Results (region [0.203, 0.000, 0.804, 1.000] of Frame 119):\n\nSummary: The search results primarily focus on Air Koryo, North Korea's national airline, highlighting its resumption of international flights post-COVID and specific routes such as the flight from Pyongyang to Vladivostok. Several sources discuss the airline's reputation, including a debate over whether it truly deserves a one-star rating, alongside a list of its destinations and a YouTube video documenting a flight experience. While most results center on Air Koryo, one snippet mentions China Eastern Airlines seeking approval to shift flights between New York and Shanghai, which appears unrelated to the airline in question. Additionally, a news report covers NBC News correspondent Bill Neely traveling to North Korea to report on floods, indicating broader media coverage of the country. Overall, the results provide a mix of operational updates, traveler experiences, and general news regarding North Korea, with no conflicting information regarding the airline's identity.\n\nTop Lens Results:\n\nResult 1:\n  Title: Air Koryo Operates North Korea's 1st Post-COVID ...\n  Source: Simple Flying\n  URL: https://simpleflying.com/air-koryo-resumes-north-korea-international-flights/\n\nResult 2:\n  Title: Air Koryo Tu-204-300 | Flight from Pyongyang to Vladivostok ...\n  Source: Reddit\n  URL: https://www.reddit.com/r/northkorea/comments/1heakgx/air_koryo_tu204300_flight_from_pyongyang_to/\n\nResult 3:\n  Title: List of Air Koryo destinations - Wikipedia\n  Source: Wikipedia\n  URL: https://en.wikipedia.org/wiki/List_of_Air_Koryo_destinations\n\nResult 4:\n  Title: China Eastern Airlines seeks U.S. approval to shift New York ...\n  Source: Reuters\n  URL: https://www.reuters.com/business/aerospace-defense/china-eastern-airlines-seeks-us-approval-shift-new-york-shanghai-flights-2022-03-16/\n\nResult 5:\n  Title: 1000 Subscribers! FLIGHT TO NORTH KOREA 🇰🇵 Air Koryo ...\n  Source: YouTube\n  URL: https://www.youtube.com/watch?v=l5tyK4zROfs\n\nResult 6:\n  Title: Is Air Koryo Really a 1 Star Airline? | Rocky Road Travel ...\n  Source: Rocky Road Travel\n  URL: https://rockyroadtravel.com/is-air-koryo-a-1-star-airline/\n\nResult 7:\n  Title: North Korea Floods: NBC News' Bill Neely Travels to Orang\n  Source: NBC News\n  URL: https://www.nbcnews.com/news/world/north-korea-floods-nbc-news-bill-neely-travels-orang-n657256",
  "loss": false
}
````

</details>

## 05 · `web_search`

检索候选机型与航司的关系，留意查询里已有机型。

**模型调用**

````xml
<tool_call>
<function=web_search>
<parameter=query>
Air Koryo Tupolev Tu-204
</parameter>
</function>
</tool_call>
````

**工具实际返回**

````text
<tool_response>
Web Search Results for "Air Koryo Tupolev Tu-204":

Based on the provided passages, **Air Koryo operates the Tupolev Tu-204** as part of its fleet, which primarily consists of Soviet and Russian aircraft. The airline acquired these aircraft to address safety and maintenance concerns that had previously led to a ban on its operations within the European Union airspace from 2006 to 2020.

Key details regarding the Tu-204 in relation to Air Koryo include:
*   **Regulatory Impact:** The acquisition of the Tu-204 was a specific condition that allowed Air Koryo to resume flights into the EU in 2020.
*   **Prior Authorization:** The airline was granted flying rights for the Tu-204 in March 2010, though the EU ban remained in effect until the fleet was updated.
*   **Aircraft Context:** The Tu-204 is a twin-engined, medium-range narrow-body jet designed to replace older models like the Tu-154, capable of carrying up to 210 passengers.

The passages do not specify the exact number of Tu-204s currently in Air Koryo's active fleet or the specific routes they serve beyond the general resumption of EU operations.
</tool_response>
````

<details><summary>对照原始调用与三字段 JSON 中的工具消息</summary>


````json
{
  "name": "web_search",
  "arguments": {
    "query": "Air Koryo Tupolev Tu-204"
  }
}
````



````json
{
  "role": "tool",
  "content": "Web Search Results for \"Air Koryo Tupolev Tu-204\":\n\nBased on the provided passages, **Air Koryo operates the Tupolev Tu-204** as part of its fleet, which primarily consists of Soviet and Russian aircraft. The airline acquired these aircraft to address safety and maintenance concerns that had previously led to a ban on its operations within the European Union airspace from 2006 to 2020.\n\nKey details regarding the Tu-204 in relation to Air Koryo include:\n*   **Regulatory Impact:** The acquisition of the Tu-204 was a specific condition that allowed Air Koryo to resume flights into the EU in 2020.\n*   **Prior Authorization:** The airline was granted flying rights for the Tu-204 in March 2010, though the EU ban remained in effect until the fleet was updated.\n*   **Aircraft Context:** The Tu-204 is a twin-engined, medium-range narrow-body jet designed to replace older models like the Tu-154, capable of carrying up to 210 passengers.\n\nThe passages do not specify the exact number of Tu-204s currently in Air Koryo's active fleet or the specific routes they serve beyond the general resumption of EU operations.",
  "loss": false
}
````

</details>

## 最终回答

````xml
<answer>
Tupolev Tu-204
</answer>
````

样本 ID　`vdr-sft-dd01a56dd8fe`。答案沿用原记录。上面的评语仅检查已有证据，不代表独立判分。
