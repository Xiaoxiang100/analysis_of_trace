"""Build the BlenderWorld SFT V2 catalog from the frozen batch."""
import argparse
from collections import Counter, defaultdict
import json
from pathlib import Path
import re
from statistics import mean
from catalog import REPORTS, RES, navigation, paths

K = 1024
BINS = {
    'execution_tokens': [48*K,64*K,80*K,96*K,112*K,128*K,160*K,192*K],
    'training_tokens': [64*K,128*K,192*K,256*K,320*K,384*K],
    'turns': [30,40,50,60,70,80,90,100],
    'raw_turns': [30,40,50,60,70,80,90,100],
    'qwen35_token_count': [8*K,16*K,24*K,32*K,40*K,48*K,56*K,64*K],
}
# Remove infrastructure details even when copied into a summary or code comment.
PRIVATE = re.compile(r'(?i)/tmp/claude-\d+/[^\s"\'<>\x60\\]+|/var/tmp/[\w-]+-blender\d+-\d+|'
                     r'/m2v_\w+[^\s"\'<>\x60\\]*|https?://[^\s]*\.corp\.[^\s"\'<>\x60\\]+|'
                     r'\b(?:10|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.(?:\d+\.){1,2}\d+\b|'
                     r'\b[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}\b')
PROCESSES = re.compile(r'(?im)^.*(?:deliverables/modeling_sft_v2_run|/m2v_intern/|/m2v_model/\w+|rollout_runner\.py|/opt/conda/envs/|/usr/bin/tmux|10\.86\.10\.).*$')

def clean(x):
    if isinstance(x, str):
        if any(word in x for word in ('/m2v', '10.86.', 'deliverables/', 'rollout_runner.py', '/opt/conda/', '/usr/bin/tmux')):
            x = PROCESSES.sub('[host details removed]', x)
        return PRIVATE.sub('[redacted]', x)
    if isinstance(x, dict):
        return {k: clean(v) for k, v in x.items()}
    if isinstance(x, list):
        return [clean(v) for v in x]
    return x

def dump(path, x, js=None):
    text = json.dumps(x, ensure_ascii=False, indent=2, allow_nan=False)
    path = Path(path)
    path.parent.mkdir(exist_ok=True, parents=True)
    path.write_text(text+'\n', encoding='utf-8')
    if js:
        dest = RES/'offline'/('index.js' if js=='CATALOG' else x['task_id']+'.js')
        dest.parent.mkdir(exist_ok=True, parents=True)
        dest.write_text('window.'+js+' = '+text+';\n', encoding='utf-8')

def summary(items, field):
    vals = sorted(x[field] for x in items)
    def pct(p):
        i, fraction = divmod((len(vals)-1)*p, 100)
        return vals[i] + (vals[min(i+1,len(vals)-1)]-vals[i])*fraction/100
    edges = BINS.get(field, [])
    return dict(count=len(vals), total=sum(vals), min=min(vals), max=max(vals),
                mean=round(mean(vals),2), median=pct(50), p90=pct(90), p95=pct(95),
                p99=pct(99), upper_bounds_inclusive=edges,
                counts=[sum(lo < x <= hi for x in vals)
                        for lo,hi in zip([-1]+edges, edges+[float('inf')])])

def export(root, original):
    final = root/'sft_final'
    tasks = json.loads((root/'manifests/train_210.json').read_text())
    titles = Path(__file__).with_name('titles.txt').read_text().splitlines()
    scores = {r['task_id']:r for r in map(json.loads, (root/'manifests/rollout_scores.jsonl').open())}
    groups = defaultdict(list)
    with (final/'blenderworld_sft_v2_all_valid.jsonl').open() as fh:
        for line in fh:
            sample = json.loads(line)
            groups[sample['task_id']].append(sample)
            if original:
                dump(original/'samples'/(sample['sample_id']+'.json'), sample)
    assert len(titles)==len(tasks)==len(groups)==len(scores)
    entries, samples = [], []
    for task in tasks:
        tid, n = task['task_id'], task['index']
        assert re.fullmatch('cf_[a-f0-9]{20}', tid)
        rows = sorted(groups[tid],key=lambda x:(x['segment_idx'],x['turn_type']!='execution'))
        run = scores[tid]
        count = rows[0]['total_segments']
        assert [(s['segment_idx'],s['turn_type']) for s in rows] == [
            (i,t) for i in range(1,count+1) for t in ('execution','compaction')
            if t=='execution' or i<count]
        if original:
            dump(original/'traces'/(tid+'.json'),dict(task_id=tid, samples=rows))
        report = json.loads((root/'raw_rollouts'/tid/'eval_output/eval_report.json').read_text())
        assert report['task_id']==tid and report['eval_score']==run['eval_score']
        entry = {k:task[k] for k in ('task_id','index','scene_category','lang','has_spec','overlap_exterior_exp')}
        entry.update(title=titles[n-1], query=clean(task['query']), score=run['eval_score'],
                     window=run['compact_threshold'], raw_turns=run['stream_stats']['num_turns'],
                     elapsed_sec=run['elapsed_sec'], segments=count, samples=[])
        for s in rows:
            assert s['eval_score']==entry['score'] and s['scene_category']==entry['scene_category']
            assert s['over_64k_flag']==(s['qwen35_token_count']>65536)
            turns = sum(m['role']=='assistant' and (s['turn_type']=='execution' or m.get('is_compaction_summary',False))
                        for m in s['messages'])
            assert turns==s['thinking_qa']['total_target_turns']
            item = {k:s[k] for k in ('sample_id','segment_idx','turn_type','qwen35_token_count','over_64k_flag')}
            item.update(target_turns=turns, images=len(s['images']),loss_tokens=s['loss_token_breakdown']['total_loss_tokens'])
            entry['samples'].append(item)
            samples.append(item)
        parts = entry['samples']
        exe = [s for s in parts if s['turn_type']=='execution']
        entry.update(execution_tokens=sum(s['qwen35_token_count'] for s in exe),
                     training_tokens=sum(s['qwen35_token_count'] for s in parts),
                     turns=sum(s['target_turns'] for s in exe), images=sum(s['images'] for s in exe),
                     over_64k=any(s['over_64k_flag'] for s in parts))
        entries.append(entry)
        trace = dict(entry, evaluation=clean({k:report[k] for k in
                     ('summary_verdict','top_defects','s_vis','s_aes','s_stab','rubrics')}))
        trace['samples'] = clean(rows)
        paths(entry)
        for s, ref in zip(trace['samples'], entry['samples']):
            for msg in s['messages']:
                if isinstance(msg['content'],list):
                    for part in msg['content']:
                        if part['type']=='image':
                            part['image']=str(Path(part['image']).with_suffix('.webp'))
            s['images'] = [str(Path(p).with_suffix('.webp')) for p in s['images']]
            dump(ref['json_path'], s)
        dump(entry['json_path'],trace,'TRACE')
    assert len({s['sample_id'] for s in samples})==len(samples)
    stats = dict(tasks=len(entries), samples=len(samples), over_64k=sum(s['over_64k_flag'] for s in samples),
                 scenes=Counter(t['scene_category'] for t in entries),
                 segments=Counter(t['segments'] for t in entries),
                 **{k:summary(entries,k) for k in ('execution_tokens','training_tokens','turns','raw_turns')})
    for kind in ('all','execution','compaction'):
        subset = [s for s in samples if kind=='all' or s['turn_type']==kind]
        stats[kind]=summary(subset,'qwen35_token_count')
        stats[kind]['target_turns']=sum(s['target_turns'] for s in subset)
    navigation(entries)
    dump(REPORTS/'长度统计.json',stats)
    dump(REPORTS/'任务与样本索引.json',dict(stats=stats,tasks=entries),'CATALOG')
    print(json.dumps(stats,ensure_ascii=False,indent=2))

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('run',type=Path)
    args.add_argument('--original',type=Path, help='Additional unsanitized output outside this repository')
    opts=args.parse_args()
    if opts.original and Path.cwd().parent in opts.original.resolve().parents:
        args.error('Keep original files outside the repository')
    export(opts.run,opts.original)
