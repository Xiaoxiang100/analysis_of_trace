const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
let tasks = [], current = null, controller = null, galleryLimit = 36, lastFocus = null;
const evidenceDialog = $('#evidence-dialog');
const imageDialog = $('#image-dialog');

function receiveTrace(data) {
  document.currentScript.trace = data;
}
function loadTask(id, signal) {
  if (!tasks.some(t => t.id === id)) throw new Error('未找到案例 ' + id);
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'records/' + id + '.js';
    script.onload = () => {
      script.remove();
      if (signal.aborted) return reject(new DOMException('已切换案例', 'AbortError'));
      if (script.trace?.id !== id) return reject(new Error('案例数据异常 ' + id));
      resolve(script.trace);
    };
    script.onerror = () => reject(new Error('无法读取 ' + script.src));
    document.head.append(script);
  });
}
function report(error) {
  if (error.name === 'AbortError') return;
  $('#error').hidden = false;
  $('#error').textContent = error.message;
  console.error(error);
}
function action(handler) {
  return event => Promise.resolve().then(() => handler(event)).catch(report);
}
function openDialog(dialog, title) {
  lastFocus = document.activeElement;
  if (title) $('#dialog-title').textContent = title;
  if (!dialog.open) dialog.showModal();
}
document.querySelectorAll('.dialog-close').forEach(button => {
  button.addEventListener('click', () => button.closest('dialog').close());
});
[evidenceDialog, imageDialog].forEach(dialog => {
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => lastFocus?.focus());
});
function tab(name) {
  document.querySelectorAll('[data-tab]').forEach(button => button.setAttribute('aria-selected', String(button.dataset.tab === name)));
  ['result', 'reference', 'gallery'].forEach(item => $(`#${item}-panel`).hidden = item !== name);
  if (name === 'gallery') renderGallery();
}
document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => tab(button.dataset.tab)));

function renderList() {
  const search = $('#task-search').value.trim().toLowerCase();
  const visible = tasks.filter(task => `${task.id} ${task.title} ${task.category}`.toLowerCase().includes(search));
  $('#task-count').textContent = search ? `${visible.length} / 26` : '26';
  $('#task-list').innerHTML = visible.map(task => `<button class="task-item ${current?.id === task.id ? 'active' : ''}" data-task="${task.id}" aria-current="${current?.id === task.id ? 'page' : 'false'}"><img src="${task.thumbnail}" alt="" loading="lazy"><span><small>${task.id.toUpperCase()} · ${task.video ? '动画' : task.category}</small><span class="task-name">${esc(task.title)}</span></span></button>`).join('') || '<p class="empty">没有匹配的题目</p>';
  $('#task-list').querySelectorAll('[data-task]').forEach(button => button.addEventListener('click', () => location.hash = `task=${button.dataset.task}`));
}
$('#task-search').addEventListener('input', renderList);

function mediaElement(item, autoplay = false) {
  if (item.video) return `<video controls playsinline preload="metadata" ${autoplay ? 'autoplay' : ''} src="${esc(item.url)}" aria-label="${esc(item.name)}"></video>`;
  return `<img src="${esc(item.url)}" alt="${esc(item.name)}">`;
}
function showMedia(item, stage = false) {
  $('#main-media video')?.pause();
  $('#main-media').innerHTML = mediaElement(item);
  $('#media-label').textContent = stage ? '阶段预览 · 点击图片可放大' : item.video ? '最终动画 · 可播放与拖动进度' : '最终渲染 · 点击图片可放大';
  $('#media-name').textContent = item.name;
  $('#media-original').href = item.url;
  $('#restore-final').hidden = item.primary;
  $('#main-media img')?.addEventListener('click', () => zoom(item));
  $('#main-media img, #main-media video').addEventListener('error', () => report(new Error(`媒体无法载入：${item.name}`)), {once:true});
  $('#final-strip').querySelectorAll('button').forEach(button => button.classList.toggle('active', button.dataset.name === item.name));
  tab('result');
}
function zoom(item) {
  $('#image-body').innerHTML = `<img src="${esc(item.url)}" alt="${esc(item.name)}">`;
  imageDialog.querySelector('h2').textContent = item.name;
  openDialog(imageDialog);
}
$('#restore-final').addEventListener('click', () => showMedia(current.primary));

function toolLabel(tool) {
  const script = tool.command.match(/(?:--script\s+|--python\s+)([^\s'";]+)/);
  if (script) return script[1].split('/').pop();
  if (tool.command.includes('ffprobe')) return '视频参数检查';
  if (tool.command.includes('--fetch')) return '取回已保存的文件';
  return tool.command.length > 100 ? `${tool.command.slice(0, 100)}…` : tool.command;
}
function stepHtml(step, number) {
  const diagnostics = step.tools.filter(tool => tool.diagnostic);
  const tagged = {issue:'问题与修改', check:'检查与验证', work:'创建与调整'};
  return `<article class="step" id="event-${step.event}" data-kind="${step.kind}">
    <div class="step-head"><span class="kind ${step.kind}">${tagged[step.kind]}</span><span class="step-source">阶段 ${String(number + 1).padStart(2, '0')} · ${esc(step.source_id)}</span></div>
    <h3>${esc(step.title)}</h3><p class="step-body clamp">${esc(step.text)}</p>
    <button class="expand-step">展开完整描述</button>
    ${step.images.length ? `<div class="step-images">${step.images.slice(0, 3).map(image => `<button data-image="${esc(image.name)}" title="在效果区查看 ${esc(image.name)}"><img loading="lazy" src="${esc(image.url)}" alt="${esc(image.name)}"><span>${esc(image.name.split('/').pop())}</span></button>`).join('')}</div><p class="image-note">这些文件名出现在本段相邻工具记录中；可结合命令核对。</p>` : ''}
    <div class="step-actions"><button data-source="${step.event}">原始消息</button>${diagnostics.slice(0, 2).map(tool => `<button data-evidence="${tool.event}">检查证据 · ${esc(toolLabel(tool))}</button>`).join('')}${step.changes.slice(0, 3).map(name => `<button class="code-action" data-code="${esc(name)}">代码 · ${esc(name)}</button>`).join('')}</div>
    ${step.reasoning.length ? `<details class="tools-list"><summary>接口公开的推理摘要（${step.reasoning.length}）</summary>${step.reasoning.map(item => `<div class="tool-row"><button data-evidence="${item.event}">${esc(item.text)}</button></div>`).join('')}</details>` : ''}
    ${step.tools.length ? `<details class="tools-list"><summary>相关工具记录（${step.tools.length}）${step.change_events.length ? ` · 文件修改记录（${step.change_events.length}）` : ''}</summary>${step.tools.map(tool => `<div class="tool-row"><button data-evidence="${tool.event}">${esc(toolLabel(tool))}</button><span class="exit ${tool.exit_code !== 0 ? 'failed' : ''}">退出 ${tool.exit_code ?? '未记录'}</span></div>`).join('')}${step.change_events.map(index => `<div class="tool-row"><button data-evidence="${index}">查看原始文件修改事件 #${index}</button></div>`).join('')}</details>` : ''}
  </article>`;
}
function renderTimeline() {
  const needle = $('#trace-search').value.trim().toLowerCase();
  const issues = $('#issues-only').checked;
  const shown = current.steps.filter(step => (!issues || step.kind !== 'work') && `${step.text} ${step.changes.join(' ')}`.toLowerCase().includes(needle));
  $('#step-count').textContent = `${shown.length} 个阶段`;
  $('#timeline').innerHTML = shown.map(step => stepHtml(step, current.steps.indexOf(step))).join('') || '<p class="empty">没有符合条件的阶段</p>';
  $('#timeline').querySelectorAll('.expand-step').forEach(button => button.addEventListener('click', () => {
    const body = button.previousElementSibling;
    const collapsed = body.classList.toggle('clamp');
    button.textContent = collapsed ? '展开完整描述' : '收起描述';
  }));
  $('#timeline').querySelectorAll('[data-image]').forEach(button => button.addEventListener('click', () => showMedia(current.media.find(item => item.name === button.dataset.image), true)));
  $('#timeline').querySelectorAll('[data-source]').forEach(button => button.addEventListener('click', action(() => source(Number(button.dataset.source)))));
  $('#timeline').querySelectorAll('[data-evidence]').forEach(button => button.addEventListener('click', action(() => evidence(Number(button.dataset.evidence)))));
  $('#timeline').querySelectorAll('[data-code]').forEach(button => button.addEventListener('click', action(() => codeHistory(button.dataset.code))));
}
$('#trace-search').addEventListener('input', renderTimeline);
$('#issues-only').addEventListener('change', renderTimeline);

async function source(index) {
  const data = current.events[index];
  $('#dialog-body').innerHTML = `<p class="dialog-note">原始事件 #${index} · ${esc(data.item?.id || '')}</p><blockquote class="source-quote">${esc(data.item?.text || JSON.stringify(data, null, 2))}</blockquote>`;
  openDialog(evidenceDialog, '原始公开消息');
}
async function evidence(index) {
  const id = current.id;
  const data = current.events[index];
  if (current.id !== id) return;
  const item = data.item;
  if (item.type === 'reasoning') {
    $('#dialog-body').innerHTML = `<p class="dialog-note">接口实际返回的公开推理摘要 · 原始事件 #${index}</p><pre>${esc(item.text)}</pre>`;
    openDialog(evidenceDialog, '公开推理摘要');
    return;
  }
  $('#dialog-body').innerHTML = item.type === 'command_execution' ? `<div class="status-grid"><span>事件 #${index}</span><span>退出状态 ${esc(item.exit_code)}</span></div><p class="evidence-label">命令</p><pre>${esc(item.command)}</pre><p class="evidence-label">脱敏工具输出</p><pre>${esc(item.aggregated_output || '该工具未返回文本输出。')}</pre>` : `<pre>${esc(JSON.stringify(data, null, 2))}</pre>`;
  openDialog(evidenceDialog, '工具输出与定位证据');
}
async function codeHistory(name, initialVersion = null) {
  const groups = current.versions;
  if (!groups.length) throw new Error('本题没有已保存的代码版本。');
  const selected = groups.find(group => group.name === name) || groups[0];
  $('#dialog-body').innerHTML = `<p class="dialog-note">比较运行期间实际保存的相邻代码版本。绿色为增加内容，红色为删除内容；版本记录由定时观察生成，原始工具调用仍可独立核对。</p><div class="dialog-controls"><label>文件 <select id="code-file">${groups.map(group => `<option value="${esc(group.name)}" ${group === selected ? 'selected' : ''}>${esc(group.name)}.py（${group.count} 个版本）</option>`).join('')}</select></label><label>版本 <select id="code-version"></select></label><button id="show-current" class="quiet">查看该版本全文</button></div><div id="diff-meta" class="run-meta"></div><pre id="diff-output" class="diff"></pre>`;
  openDialog(evidenceDialog, '代码修改证据');
  let full = false, activeDiff = null;
  async function load() {
    const group = groups.find(item => item.name === $('#code-file').value);
    const version = Number($('#code-version').value);
    activeDiff = group.versions[version];
    full = false;
    paint();
  }
  function paint() {
    $('#show-current').textContent = full ? '查看与前版的差异' : '查看该版本全文';
    $('#diff-meta').textContent = full ? activeDiff.after : `${activeDiff.before || '尚无已记录版本'} → ${activeDiff.after}`;
    const text = full ? activeDiff.current : activeDiff.text;
    $('#diff-output').innerHTML = text.split('\n').map(line => `<span class="${!full && line.startsWith('+') ? 'add' : !full && line.startsWith('-') ? 'remove' : !full && line.startsWith('@@') ? 'hunk' : ''}">${esc(line) || ' '}</span>`).join('');
  }
  async function fileChanged() {
    const group = groups.find(item => item.name === $('#code-file').value);
    $('#code-version').innerHTML = group.versions.map((version, i) => `<option value="${i}" ${i === group.count - 1 ? 'selected' : ''}>版本 ${i + 1} / ${group.count} · ${esc(version.name.slice(-15))}</option>`).join('');
    if (initialVersion !== null) {
      $('#code-version').value = String(initialVersion);
      initialVersion = null;
    }
    await load();
  }
  $('#code-file').addEventListener('change', action(fileChanged));
  $('#code-version').addEventListener('change', action(load));
  $('#show-current').addEventListener('click', () => { full = !full; paint(); });
  await fileChanged();
}
$('#code-button').addEventListener('click', action(() => codeHistory()));
$('#files-button').addEventListener('click', () => {
  if (!current) return;
  const meta = current.metadata;
  $('#dialog-body').innerHTML = `<div class="status-grid"><span>工程与媒体检查退出码 ${meta.artifact_validation_exit_code}</span><span>提交打包退出码 ${meta.packaging_exit_code}</span></div><p class="dialog-note">官方质量评分尚未执行。离线版提供预览媒体和公开轨迹，工程保存在实验机。</p><p class="run-meta">${esc(meta.model)} / ${esc(meta.effort)} / ${esc(meta.codex_version)}</p><ul class="file-list"><li><a href="${current.files.trajectory}" target="_blank">中文轨迹 JSON</a></li><li><a href="${current.files.events}" target="_blank">脱敏事件 JSONL</a></li></ul>`;
  openDialog(evidenceDialog, '文件与验证报告');
});

function renderGallery() {
  const filter = $('#gallery-filter').value;
  const images = current.media.filter(item => !item.video && (filter === 'all' || item.group === filter));
  images.sort((a,b) => a.name.localeCompare(b.name, 'zh-CN', {numeric:true}));
  $('#gallery-count').textContent = `${images.length} 张已保存图片`;
  $('#gallery').innerHTML = images.slice(0, galleryLimit).map(image => `<figure><button data-zoom="${esc(image.name)}"><img src="${esc(image.url)}" alt="${esc(image.name)}" loading="lazy"></button><figcaption>${esc(image.name)}</figcaption><button class="image-actions" data-show="${esc(image.name)}">在效果区查看</button></figure>`).join('') || '<p class="empty">此分类没有已保存图片</p>';
  $('#gallery-more').hidden = images.length <= galleryLimit;
  $('#gallery').querySelectorAll('[data-zoom]').forEach(button => button.addEventListener('click', () => zoom(images.find(item => item.name === button.dataset.zoom))));
  $('#gallery').querySelectorAll('[data-show]').forEach(button => button.addEventListener('click', () => showMedia(images.find(item => item.name === button.dataset.show), true)));
}
$('#gallery-filter').addEventListener('change', () => { galleryLimit = 36; renderGallery(); });
$('#gallery-more').addEventListener('click', () => { galleryLimit += 36; renderGallery(); });
$('#compare-button').addEventListener('click', () => {
  const images = current.media.filter(item => !item.video);
  if (images.length < 2) throw new Error('至少需要两张已保存图片才能比较。');
  images.sort((a,b) => a.name.localeCompare(b.name, 'zh-CN', {numeric:true}));
  const firstStage = images.findIndex(item => item.group === 'stage');
  const optionHtml = images.map((item, i) => `<option value="${i}">${esc(item.name)}</option>`).join('');
  $('#image-body').innerHTML = `<div class="compare-controls"><select id="compare-left" aria-label="比较左图">${optionHtml}</select><select id="compare-right" aria-label="比较右图">${optionHtml}</select></div><div class="compare-grid"></div>`;
  $('#compare-left').value = String(Math.max(0, firstStage));
  $('#compare-right').value = String(Math.min(images.length - 1, Math.max(0, firstStage) + 1));
  function paint() {
    const left = images[Number($('#compare-left').value)], right = images[Number($('#compare-right').value)];
    $('.compare-grid').innerHTML = [left, right].map(item => `<figure><img src="${esc(item.url)}" alt="${esc(item.name)}"><figcaption>${esc(item.name)}</figcaption></figure>`).join('');
  }
  $('#compare-left').addEventListener('change', paint);
  $('#compare-right').addEventListener('change', paint);
  paint();
  imageDialog.querySelector('h2').textContent = '比较两张已保存图片';
  openDialog(imageDialog);
});

function focusEvent(index) {
  $('#trace-search').value = '';
  $('#issues-only').checked = false;
  renderTimeline();
  const card = $(`#event-${index}`);
  if (!card) return;
  card.classList.add('highlight');
  card.scrollIntoView({behavior:'smooth', block:'center'});
  const params = new URLSearchParams({task:current.id, event:index});
  history.replaceState(null, '', '#' + params);
}
$('#focus-issue').addEventListener('click', () => focusEvent(current.highlighted));

async function selectTask() {
  const params = new URLSearchParams(location.hash.slice(1));
  const id = params.get('task') || 'bw_0213';
  if (current?.id === id && $('#loading').hidden) {
    if (params.has('event')) focusEvent(Number(params.get('event')));
    return;
  }
  controller?.abort();
  controller = new AbortController();
  $('#loading').hidden = false;
  $('#error').hidden = true;
  $('#content').hidden = true;
  $('#main-media video')?.pause();
  const data = await loadTask(id, controller.signal);
  current = data;
  renderList();
  $('#breadcrumb').textContent = id;
  $('#task-id').textContent = `${id.toUpperCase()} / ${data.category} / GPT-6.1 SOL · ULTRA`;
  $('#task-title').textContent = data.title;
  document.title = `${data.title} · BlenderWorld`;
  $('#overview').innerHTML = data.overview.map(text => `<li>${esc(text)}</li>`).join('');
  $('#delivery').textContent = data.delivery;
  $('#agent-count').textContent = data.agents.length + ' 份子任务记录 · ' + data.actions.length + ' 次协作调用';
  $('#agents').innerHTML = data.agents.map(a => `<h3>${esc(a.名称)}</h3>${a.公开回复.map(r => `<p>${esc(r.消息)}</p>`).join('') || '<p>未记录独立回复</p>'}`).join('');
  $('#agents').insertAdjacentHTML('beforeend', '<h3>协作时间线（UTC）</h3>' + data.actions.map(a => `<p>${esc(a.时间.slice(11,19))} · ${esc(a.调用)} · ${esc(a.对象)}</p>`).join(''));
  $('#diagnosis').hidden = !data.diagnosis;
  if (data.diagnosis) {
    const diagnosis = data.diagnosis;
    $('#diagnosis').innerHTML = `<h2>${esc(diagnosis.title)}</h2><p class="dialog-note">${esc(diagnosis.description)}</p><div class="metric">${diagnosis.rows.map(row => `<div><strong>${esc(row.label)}</strong> · ${esc(row.value)}</div>`).join('')}</div><div class="step-actions"><button id="diagnosis-output">查看原始诊断输出</button><button id="diagnosis-patch">查看缩放继承的代码修改</button></div>`;
    $('#diagnosis-output').addEventListener('click', action(() => evidence(diagnosis.event)));
    $('#diagnosis-patch').addEventListener('click', action(() => codeHistory(diagnosis.code, diagnosis.version)));
  }
  $('#focus-issue').hidden = data.highlighted === null;
  $('#query').textContent = data.query;
  $('#reference-media').innerHTML = data.references.map(item => `<div class="reference-label">${esc(item.name)}</div>${mediaElement(item)}`).join('') || '<p class="dialog-note">这道题的输入为文字说明。</p>';
  $('#final-strip').innerHTML = data.media.filter(item => item.group === 'final').map(item => `<button class="final-choice" data-name="${esc(item.name)}">${item.video ? '视频 · ' : ''}${esc(item.name)}</button>`).join('');
  $('#final-strip').querySelectorAll('button').forEach(button => button.addEventListener('click', () => showMedia(data.media.find(item => item.name === button.dataset.name))));
  $('#trace-search').value = '';
  $('#issues-only').checked = false;
  galleryLimit = 36;
  $('#gallery-filter').value = data.media.some(m => !m.video && m.group === 'stage') ? 'stage' : 'all';
  $('#compare-button').disabled = data.media.filter(m => !m.video).length < 2;
  renderTimeline();
  for (const [name, title] of [['operations', '连接与文件传输记录'], ['progress', '重复进度消息']]) {
    const section = $(`#${name}`);
    section.hidden = !data[name].length;
    section.querySelector('summary').textContent = `${title}（${data[name].length}）`;
    section.querySelector('div').innerHTML = data[name].map(item => `<p>${esc(item.text)}</p>`).join('');
    section.open = false;
  }
  $('#raw-trajectory').href = data.files.trajectory;
  $('#raw-events').href = data.files.events;
  $('#loading').hidden = true;
  $('#content').hidden = false;
  showMedia(data.primary);
  if (params.has('event')) focusEvent(Number(params.get('event')));
  else window.scrollTo({top:0});
}
window.addEventListener('hashchange', action(selectTask));
function receiveCatalog(list) {
  tasks = list;
  renderList();
  selectTask().catch(report);
}
