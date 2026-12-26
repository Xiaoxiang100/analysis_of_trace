'use strict';
const resources = '04_可视化资源/';
const $ = id => document.getElementById(id);
const {tasks, stats} = window.CATALOG;
const scenes = {all:'全部', interior:'室内', exterior:'建筑外景', nature:'自然景观'};
const metrics = {
  execution_tokens:'每题执行段的 Token 之和，不计独立压缩样本',
  training_tokens:'每题所有训练样本之和，包含压缩样本中的重复上下文',
  turns:'每题执行段中的助手回复次数，不计压缩摘要',
  raw_turns:'采集日志中的 num_turns，包含清洗前的运行轮次',
  all:'每个训练样本单独计数，含执行和压缩样本',
  execution:'仅统计执行样本，每段单独计数',
  compaction:'仅统计压缩样本，每段单独计数'
};
const esc = text => String(text ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const num = n => Math.round(n).toLocaleString('en-US');
const pad = n => String(n).padStart(3,'0');
const token = n => (n/1024).toFixed(1)+'K';
const kind = s => s.turn_type==='execution' ? '执行' : '压缩';
const measure = $('measure'), detail = $('detail'), viewer = $('viewer');
let scene = 'all', bin = -1, visible = [], current = null, loadId = 0;
let matching = new Map();

function valuesFor(t, key) {
  if (Object.hasOwn(t,key)) return [{value:t[key], part:0}];
  return t.samples.map((s,part)=>({value:s.qwen35_token_count,type:s.turn_type,part}))
    .filter(x=>key==='all'||key===x.type);
}
function filtered(t) {
  const term = $('query').value.trim().toLowerCase().replace(/^#/,'');
  if (scene!=='all' && t.scene_category!==scene) return false;
  if (term && ![t.task_id,t.title,t.query,pad(t.index)].some(x=>x.toLowerCase().includes(term))) return false;
  switch ($('scope').value) {
    case 'hq':return t.score>=.95;
    case 'over':return t.over_64k;
    case '48':return t.window===48000;
    case '64':return t.window===64000;
    case 'overlap':return t.overlap_exterior_exp;
    default:return true;
  }
}
function render() {
  const key = measure.value, unit = key.endsWith('turns') ? '轮' : 'Token';
  const single = ['all','execution','compaction'].includes(key);
  const edges = stats[key].upper_bounds_inclusive;
  const bound = n => unit==='轮' ? n : n/1024;
  const labels = edges.map((hi,i)=>i ? bound(edges[i-1])+'–'+bound(hi) : '≤'+bound(hi));
  labels.push('>'+bound(edges.at(-1)));
  const counts = labels.map(()=>0), vals = [];
  matching = new Map();
  for (const t of tasks.filter(filtered)) {
    const selected = [];
    for (const item of valuesFor(t,key)) {
      let idx=edges.findIndex(x=>item.value<=x);
      if(idx===-1) idx=edges.length;
      vals.push(item.value);
      counts[idx]++;
      if (bin===-1 || idx===bin) selected.push(item);
    }
    if (selected.length) matching.set(t,selected.sort((a,b)=>b.value-a.value));
  }
  const peak = Math.max(1,...counts);
  const labelUnit = unit==='轮' ? ' 轮' : 'K';
  $('plot').innerHTML = counts.map((n,i)=>{
    const text = labels[i]+labelUnit+' · '+n+(single?' 个样本':' 条轨迹');
    return `<button class="bar ${i===bin?'active':bin>=0?'dim':n===peak?'peak':''}" data-bin="${i}"
      title="${text}" aria-label="${text}" aria-pressed="${i===bin}" ${n?'':'disabled'}>
      <b>${n}</b><i style="height:${n/peak*58}%"></i><span>${labels[i]}</span></button>`;
  }).join('');
  $('caption').textContent = metrics[key]+(unit==='轮'?'。':'，1K = 1,024。')+'点击柱子筛选轨迹。';
  vals.sort((a,b)=>a-b);
  const count = vals.length;
  function quantile(q) {
    const n = (count-1)*q, i=Math.floor(n);
    return vals[i]+(vals[Math.ceil(n)]-vals[i])*(n-i);
  }
  const measures = [[single?'训练样本':'轨迹总数',count],['平均值',vals.reduce((a,b)=>a+b,0)/count],
    ['中位数',quantile(.5)],['P95',quantile(.95)]];
  $('summary').innerHTML = `<div class="summaryTitle"><b>长度统计</b> &nbsp; / &nbsp; ${unit}</div>
    <div class="metrics">${measures.map(([k,v],i)=>`<div><small>${k}</small><strong>${i&&!count?'—':num(v)}</strong></div>`).join('')}</div>
    <div class="range note row"><span>最短 &nbsp; ${count?num(vals[0]):'—'}</span><span>最长 &nbsp; ${count?num(vals.at(-1)):'—'}</span></div>`;
  $('categories').innerHTML = Object.entries(scenes).map(([k,name])=>
    `<button data-scene="${k}" class="${scene===k?'active':''}" aria-pressed="${scene===k}">${name} <span>${k==='all'?tasks.length:stats.scenes[k]}</span></button>`).join('');
  const length = t=>matching.get(t)[0].value;
  visible = [...matching.keys()];
  switch ($('order').value) {
    case 'desc':visible.sort((a,b)=>length(b)-length(a));break;
    case 'asc':visible.sort((a,b)=>length(a)-length(b));break;
    case 'score':visible.sort((a,b)=>a.score-b.score);break;
  }
  $('applied').hidden = bin<0&&!$('query').value&&!$('scope').value&&!single;
  $('applied').innerHTML = (bin>=0?labels[bin]+labelUnit+' · ':'')+visible.length+' 条轨迹'+
    (single?' · '+(bin>=0?counts[bin]:count)+' 个样本，卡片显示命中的最长样本':'')+'<button>清除筛选</button>';
  $('gallery').innerHTML = visible.map(t=>{
    const metric = single?kind(t.samples[matching.get(t)[0].part])+' '+token(length(t)):
      unit==='轮'?length(t)+' 轮':token(length(t))+' tokens';
    return `<button class="tile" data-id="${t.task_id}">
    <img loading="lazy" src="${resources}media/${t.task_id}/thumb.webp" alt=""><span class="number">#${pad(t.index)}</span>
    <div class="info"><div class="row"><h3>${esc(t.title)}</h3><span title="评测得分" class="score ${t.score<.95?'low':''}">${t.score.toFixed(2)}</span></div>
    <div class="meta"><span>${scenes[t.scene_category]}</span><span>${metric}</span><span>${t.segments} 段</span><span>${unit==='轮'?token(t.execution_tokens)+' tokens':t.turns+' 轮'}</span></div></div></button>`;
  }).join('') || '<div class="empty">没有符合条件的轨迹，请调整筛选条件。</div>';
}
function refresh() {bin=-1;render()}
measure.onchange = $('scope').onchange = $('query').oninput = refresh;
$('order').onchange=render;
$('categories').onclick=e=>{const b=e.target.closest('button');if(b){scene=b.dataset.scene;refresh()}};
$('plot').onclick=e=>{const b=e.target.closest('button');if(b){bin=+b.dataset.bin===bin?-1:+b.dataset.bin;render()}};
$('applied').onclick=e=>{
  if(e.target.closest('button')) {scene='all';$('scope').value=$('query').value='';measure.selectedIndex=0;refresh()}
};

// The offline data files are loaded only when the user opens a task.
function openTask(t,part) {
  const version=++loadId;
  current=t;
  const pos=visible.indexOf(t);
  $('prev').disabled=pos<=0;
  $('after').disabled=pos<0||pos===visible.length-1;
  $('heading').textContent='#'+pad(t.index)+'  '+t.title;
  $('json').href=t.json_path;
  $('body').innerHTML='<div class="empty">正在读取轨迹…</div>';
  if(!detail.open)detail.showModal();
  const script=document.createElement('script');
  script.src=resources+'offline/'+t.task_id+'.js';
  script.onload=()=>{
    script.remove();
    const trace=window.TRACE;
    if(version!==loadId||trace.task_id!==t.task_id)return;
    showTrace(trace,part);
  };
  script.onerror=()=>{
    script.remove();
    if(version===loadId)$('body').innerHTML='<div class="empty">无法读取轨迹。请完整解压仓库，保留「04_可视化资源」文件夹。</div>';
  };
  document.head.append(script);
}
function showTrace(t,part) {
  const base=resources+'media/'+t.task_id+'/view';
  const views=['主视角','正面全景','背面全景','局部细节'];
  const ev=t.evaluation;
  $('body').innerHTML=`<section class="context">
    <img class="hero" src="${base}0.webp" alt="主视角" tabindex="0">
    <div class="views">${views.map((v,i)=>`<button title="${v}" data-view="${i}" class="${i?'':'active'}"><img src="${base+i}.webp" alt="${v}"></button>`).join('')}</div>
    <div class="meta"><span>${scenes[t.scene_category]}</span><span>评分 ${t.score.toFixed(2)}</span><span>${num(t.execution_tokens)} tokens</span><span>${t.turns} 轮</span><span>${t.images} 张过程图</span></div>
    <div class="note">${t.task_id} · ${t.window/1000}K 档 · ${Math.round(t.elapsed_sec/60)} 分钟</div>
    <details open><summary>任务要求</summary><pre class="prose">${esc(t.query)}</pre></details>
    <details><summary>评测结果与改进意见</summary><pre class="prose">${esc(ev.summary_verdict)}</pre>
    <ul>${(ev.top_defects||[]).map(x=>'<li>'+esc(x)+'</li>').join('')}</ul></details>
    <details><summary>逐项评分</summary>${(ev.rubrics||[]).map(r=>`<p><b>${esc(r.id)} · ${esc(r.score)}</b> ${esc(r.criterion)}</p><pre class="prose">${esc(r.reason)}</pre>`).join('')}</details>
    </section>
    <section class="log"><div class="controls"><div class="row">
      <select id="part" aria-label="选择训练样本">${t.samples.map((s,i)=>`<option value="${i}">${String(i+1).padStart(2,"0")} · 第 ${s.segment_idx} 段 · ${s.turn_type==="execution"?"建模执行":"压缩摘要"} · ${token(s.qwen35_token_count)}</option>`).join('')}</select>
      <a class="btn" id="sample" download><svg><use href="#download"/></svg>独立样本 JSON</a></div><div id="sampleInfo" class="note"></div>
    </div><div id="messages"></div></section>`;
  $('body').scrollTop=0;
  const buttons=[...document.querySelectorAll('.views button')];
  buttons.forEach((b,i)=>b.onclick=()=>{
    const hero=document.querySelector('.hero');
    hero.src=base+i+'.webp';hero.alt=views[i];
    buttons.forEach(a=>a.classList.toggle('active',a===b));
  });
  $('part').selectedIndex=t.samples[part]?part:0;
  $('part').onchange=()=>showSample(t,+$('part').value);
  $('part').onchange();
}
function section(label,text,cls='',open=false) {
  return `<details class="${cls}" ${open?'open':''}><summary>${esc(label)}</summary><pre>${esc(text)}</pre></details>`;
}
function displayMessage(m,turn) {
  if(m.role==='system'||m.role==='user') return section(m.role==='user'?'用户输入':'系统提示',m.content,'message');
  if(m.role==='tool') {
    if(Array.isArray(m.content)) return m.content.map(p=>p.type==='image'?
      `<img class="shot" tabindex="0" loading="lazy" src="${esc(resources+p.image)}" alt="过程图">`:
      `<div class="note">${esc(p.text)}</div>`).join('');
    return section('工具返回 · '+m.content.trim().slice(0,64),m.content,'tool');
  }
  const calls=(m.tool_calls||[]).map(({function:f})=>{
    const a=f.arguments;
    const label=f.name+' · '+String(a.description||a.file_path||a.command||a.pattern||'参数').slice(0,140);
    const body=typeof a==='string'?a:Object.entries(a).map(([k,v])=>k+'\n'+(typeof v==='string'?v:JSON.stringify(v,null,2))).join('\n\n');
    return section(label,body,'tool');
  }).join('');
  return `<article class="message"><strong>${m.is_compaction_summary?'压缩摘要':'助手 · 第 '+turn+' 轮'}</strong>
    ${m.reasoning_content?section('补全思考',m.reasoning_content,'reason'):''}
    ${m.content?'<pre class="prose">'+esc(m.content)+'</pre>':''}${calls}</article>`;
}
function showSample(t,i) {
  const s=t.samples[i], compact=s.turn_type==='compaction';
  history.replaceState(null,'','#task='+t.task_id+'&part='+(i+1));
  $('sample').href=current.samples[i].json_path;
  $('sampleInfo').textContent=num(s.qwen35_token_count)+' tokens · '+s.thinking_qa.total_target_turns+' 个目标轮次 · '+num(s.loss_token_breakdown.total_loss_tokens)+' loss tokens'+(s.over_64k_flag?' · 超过 64K':'');
  let turn=0;
  const messages=s.messages.map(m=>displayMessage(m,m.role==='assistant'?++turn:turn));
  const target=messages.at(-1);
  $('messages').innerHTML=compact?'<details><summary>压缩前的上下文</summary>'+messages.slice(0,-1).join('')+'</details>'+target:messages.join('');
  $('messages').scrollTop=0;
}
function closeTask() {
  loadId++;
  detail.close();
  history.replaceState(null,'',location.href.split('#')[0]);
  $('body').replaceChildren();window.TRACE=null;
}
function choose(t) {
  if(t)openTask(t,matching.get(t)?.[0].part||0);
}
$('gallery').onclick=e=>choose(visible.find(t=>t.task_id===e.target.closest('.tile')?.dataset.id));
$('prev').onclick=()=>choose(visible[visible.indexOf(current)-1]);
$('after').onclick=()=>choose(visible[visible.indexOf(current)+1]);
$('dismiss').onclick=closeTask;
detail.oncancel=e=>{e.preventDefault();closeTask()};
detail.onclick=e=>{
  if(e.target===detail)closeTask();
  if(e.target.matches('.hero,.shot')){
    viewer.querySelector('img').src=e.target.src;viewer.showModal();
  }
};
detail.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('.hero,.shot'))e.target.click()};
viewer.onclick=()=>viewer.close();
function route(){
  const url=new URLSearchParams(location.hash.slice(1));
  const task=tasks.find(t=>t.task_id===url.get('task'));
  if(task)openTask(task,Number(url.get('part'))-1);
  else if(detail.open)closeTask();
}
window.onhashchange=route;
render();route();
