"""Shared names and GitHub navigation for this batch. Run from the dataset root."""
from pathlib import Path
import csv

FULL = Path('01_完整连续轨迹_210题')
PARTS = Path('02_独立训练样本_880条')
REPORTS = Path('03_长度统计与索引')
RES = Path('04_可视化资源')
SCENES = {'interior':'01_室内','exterior':'02_建筑外景','nature':'03_自然景观'}

def paths(t):
    scene = SCENES[t['scene_category']]
    name = f"{t['index']:03d}_{t['title'].replace(' ', '')}"
    if Path(name).name != name:
        raise ValueError(name)
    t['json_path'] = (FULL / scene / (name+'_完整轨迹.json')).as_posix()
    for i, sample in enumerate(t['samples'], 1):
        kind = {'execution':'建模执行','compaction':'压缩摘要'}[sample['turn_type']]
        filename = f"{name}_{i:02d}_第{sample['segment_idx']:02d}段_{kind}.json"
        sample['json_path'] = (PARTS / scene / name / filename).as_posix()

def navigation(tasks):
    REPORTS.mkdir(exist_ok=True)
    with (REPORTS/'逐题长度.csv').open('w',encoding='utf-8-sig',newline='') as f:
        out = csv.writer(f,lineterminator='\n')
        out.writerow('编号 标题 场景 评分 执行段累计token 含压缩样本累计token 执行轮数 原始运行轮数 执行段数 训练样本数 最大单样本token 超过64K的样本数 任务ID 完整轨迹路径'.split())
        for t in tasks:
            samples=t['samples']
            out.writerow([t['index'],t['title'],SCENES[t['scene_category']][3:],
                          t['score'],t['execution_tokens'],t['training_tokens'],t['turns'],
                          t['raw_turns'],t['segments'],len(samples),
                          max(s['qwen35_token_count'] for s in samples),
                          sum(s['over_64k_flag'] for s in samples),t['task_id'],t['json_path']])
    lines = ['# 210 道建模任务','',
             '点击题名打开完整轨迹，点击样本数查看同一题的独立训练样本。执行长度按各建模执行段的 token 数相加。','']
    for key, scene in SCENES.items():
        group=[t for t in tasks if t['scene_category']==key]
        lines += [f"## {scene[3:]} · {len(group)} 题",'',
                  '| 编号 | 题名 · 完整轨迹 | 独立训练样本 | 执行长度 | 评分 |',
                  '|---|---|---|---:|---:|']
        for t in group:
            folder=Path(t['samples'][0]['json_path']).parent.as_posix()
            lines.append(f"| {t['index']:03d} | [{t['title']}]({t['json_path']}) | [{len(t['samples'])} 条]({folder}/) | {t['execution_tokens']:,} | {t['score']:.2f} |")
        lines.append('')
    Path('任务目录.md').write_text('\n'.join(lines),encoding='utf-8')
