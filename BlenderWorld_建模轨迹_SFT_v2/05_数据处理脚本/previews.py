"""Create local WebP previews without carrying source metadata into the catalog."""
import argparse
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import json
from PIL import Image
from catalog import RES

VIEWS = ('reference_default_camera', 'overall_front_34', 'overall_opposite_34', 'local_closeup')

def jobs(root):
    for task in json.loads((root/'manifests/train_210.json').read_text()):
        tid = task['task_id']
        for i, view in enumerate(VIEWS):
            src = root/'raw_rollouts'/tid/'eval_output/views'/(view+'.png')
            folder = RES/'media'/tid
            yield src, folder/f'view{i}.webp', 1000 if not i else 760
            if not i:
                yield src, folder/'thumb.webp', 360
    with (root/'sft_final/blenderworld_sft_v2_all_valid.jsonl').open() as f:
        for line in f:
            for path in json.loads(line)['images']:
                yield root/'sft_final'/path, RES/Path(path).with_suffix('.webp'), 680

def convert(job):
    src, dest, size = job
    dest.parent.mkdir(exist_ok=True, parents=True)
    with Image.open(src) as im:
        im.thumbnail((size, size), Image.Resampling.LANCZOS)
        im.convert('RGB').save(dest, quality=76, method=3)
    return dest.stat().st_size

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('run', type=Path)
    parser.add_argument('--workers', type=int, default=8)
    args = parser.parse_args()
    with ProcessPoolExecutor(args.workers) as pool:
        sizes = list(pool.map(convert, jobs(args.run), chunksize=4))
        print(len(sizes), 'previews,', sum(sizes), 'bytes')
