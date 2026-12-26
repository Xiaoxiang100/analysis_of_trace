"""Verify all exported tasks and images, including offline copies."""
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image
from export import summary
from catalog import FULL, PARTS, REPORTS, RES, paths
from copy import deepcopy

def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))

def compare_offline(data, name, key):
    script = (RES/'offline'/(name+'.js')).read_text(encoding='utf-8')
    prefix = 'window.'+key+' = '
    assert script.startswith(prefix) and script.endswith(';\n')
    assert json.loads(script[len(prefix):-2]) == data

def check_task(t):
    tid = t['task_id']
    expected = deepcopy(t)
    paths(expected)
    assert expected == t
    data = read(t['json_path'])
    compare_offline(data,tid,'TRACE')
    assert all(data[k]==v for k,v in t.items() if k not in ('samples','json_path'))
    assert len(data['samples']) == len(t['samples']) == 2*t['segments']-1
    pictures = [f'media/{tid}/{v}.webp' for v in ('thumb','view0','view1','view2','view3')]
    for s,ref in zip(data['samples'],t['samples']):
        assert read(ref['json_path'])==s
        assert s['task_id']==tid and s['sample_id']==ref['sample_id']
        assert s['qwen35_token_count']==ref['qwen35_token_count']
        images=[p['image'] for m in s['messages'] if isinstance(m['content'],list)
                for p in m['content'] if p['type']=='image']
        assert images==s['images']
        pictures.extend(images)
        assert all(isinstance(c['function']['arguments'],(str,dict)) for m in s['messages'] for c in m.get('tool_calls',[]))
    assert t['images']==len(pictures)-5
    assert t['execution_tokens']==sum(s['qwen35_token_count'] for s in data['samples'] if s['turn_type']=='execution')
    assert t['training_tokens']==sum(s['qwen35_token_count'] for s in data['samples'])
    for p in pictures:
        with Image.open(RES/p) as image:
            assert image.format=='WEBP'
            image.load()
    return len(pictures)

if __name__=='__main__':
    index = read(REPORTS/'任务与样本索引.json')
    compare_offline(index,'index','CATALOG')
    stats,tasks=index['stats'],index['tasks']
    samples=[s for t in tasks for s in t['samples']]
    assert len(tasks)==len(set(t['task_id'] for t in tasks))==len(list(FULL.rglob('*.json')))==210
    assert len(samples)==len(set(s['sample_id'] for s in samples))==len(list(PARTS.rglob('*.json')))==880
    assert read(REPORTS/'长度统计.json')==stats
    assert sum(s['qwen35_token_count']>65536 for s in samples)==stats['over_64k']==11
    for k in ('execution_tokens','training_tokens','turns','raw_turns'):
        assert summary(tasks,k)==stats[k]
    for k in ('all','execution','compaction'):
        rows = [s for s in samples if k=='all' or s['turn_type']==k]
        assert dict(summary(rows,'qwen35_token_count'),target_turns=sum(s['target_turns'] for s in rows))==stats[k]
    with ThreadPoolExecutor(12) as pool:
        print(len(tasks),'tasks,',len(samples),'samples,',sum(pool.map(check_task,tasks)),'image references OK')
