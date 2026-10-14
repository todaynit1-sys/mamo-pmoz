/* UI enhancements around the existing analysis engine. */
(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const state = _0x13fd4f;
  const storageKey = 'aqms.savedSelection.v1';
  let lastFocus;
  const button = (text, action) => {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'workspace-button';
    el.textContent = text; el.addEventListener('click', action); return el;
  };
  function announce(message) { const el = $('#workspaceNotice'); if (el) el.textContent = message; }
  function saveSelection() {
    try { localStorage.setItem(storageKey, JSON.stringify([...state.selected])); announce('선택한 산업단지를 이 브라우저에 저장했습니다.'); }
    catch { announce('브라우저 저장소를 사용할 수 없습니다.'); }
  }
  function restoreSelection() {
    try {
      const names = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (!Array.isArray(names) || !names.length) { announce('저장된 선택이 없습니다.'); return; }
      const valid = new Set(_0x4d8615.map(c => c.name));
      $('#clearAll').click(); names.filter(n => valid.has(n)).forEach(n => state.selected.add(n));
      const search = $('#complexSearch'); search.dispatchEvent(new Event('input', { bubbles: true }));
      const checkbox = $('#complexList input'); if (checkbox) checkbox.dispatchEvent(new Event('change', { bubbles: true }));
      announce(`${state.selected.size}개 산업단지를 불러왔습니다.`);
    } catch { announce('저장된 선택을 불러올 수 없습니다.'); }
  }
  function download(name, contents) {
    const url = URL.createObjectURL(new Blob(['\ufeff', contents], {type:'text/csv;charset=utf-8'}));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function enhanceMain() {
    const main = $('main'); if (!main || main.dataset.workspace) return;
    main.dataset.workspace = 'true'; main.id = 'mainContent';
    const intro = document.createElement('section'); intro.className = 'workspace-intro';
    intro.innerHTML = '<div><p class="workspace-eyebrow">AIR QUALITY · 수도권 대기환경</p><h2>데이터로 찾는 관리 우선순위</h2><p>대기질 데이터를 준비하고 산업단지를 선택해 관리 우선순위를 비교하세요.</p></div><ol class="workspace-steps"><li>01 <span>데이터 준비</span></li><li>02 <span>분석 대상 선택</span></li><li>03 <span>결과 확인·내보내기</span></li></ol>';
    main.prepend(intro);
    const search = $('#complexSearch'); search.setAttribute('aria-label', '산업단지 이름 검색');
    search.type = 'search';
    const tools = document.createElement('div'); tools.className = 'workspace-tools';
    tools.innerHTML = '<label>지역 <select id="regionFilter"><option value="">전체 지역</option><option value="서울">서울</option><option value="인천">인천</option><option value="경기">경기</option></select></label><label class="workspace-check"><input id="selectedOnly" type="checkbox"> 선택한 대상만</label><span id="visibleComplexCount"></span>';
    tools.append(button('선택 저장', saveSelection), button('저장한 선택 불러오기', restoreSelection));
    $('#complexList').before(tools);
    const notice = document.createElement('p'); notice.id = 'workspaceNotice'; notice.className = 'workspace-notice'; notice.setAttribute('role', 'status'); tools.after(notice);
    const empty = document.createElement('p'); empty.id = 'complexEmpty'; empty.hidden = true; empty.className = 'workspace-empty'; empty.textContent = '조건에 맞는 산업단지가 없습니다. 검색어나 필터를 변경하세요.'; $('#complexList').after(empty);
    const filter = () => {
      const region = $('#regionFilter').value, only = $('#selectedOnly').checked; let count = 0;
      $('#complexList').querySelectorAll('label').forEach(label => {
        const name = label.querySelector('span').textContent;
        const complex = _0x4d8615.find(c => c.name === name);
        const visible = (!region || complex?.address?.startsWith(region)) && (!only || state.selected.has(name));
        label.hidden = !visible; if (visible) count++;
      });
      $('#visibleComplexCount').textContent = `${count}개 표시`; empty.hidden = count !== 0;
      $('#selectAll').textContent = '표시된 대상 선택';
    };
    tools.addEventListener('change', filter);
    new MutationObserver(filter).observe($('#complexList'), {childList:true});
    $('#complexList').addEventListener('change', filter);
    $('#selectAll').addEventListener('click', event => {
      event.stopImmediatePropagation();
      $('#complexList').querySelectorAll('label').forEach(label => {
        if (!label.hidden) state.selected.add(label.querySelector('span').textContent);
      });
      search.dispatchEvent(new Event('input', {bubbles:true}));
      const input = $('#complexList input'); if (input) input.dispatchEvent(new Event('change', {bubbles:true}));
      filter();
    }, true);
    const hint = document.createElement('p'); hint.id = 'analysisHint'; hint.className = 'workspace-notice'; hint.setAttribute('role','status'); $('#btnAnalyze').parentElement.after(hint);
    const updateHint = () => {
      const text = state.selected.size === 0 ? '분석할 산업단지를 1개 이상 선택하세요.' : state.mode === 'upload' && !state.files.length ? '분석할 CSV 또는 Excel 파일을 추가하세요.' : `${state.selected.size}개 산업단지 분석 준비가 완료되었습니다.`;
      if (hint.textContent !== text) hint.textContent = text;
    };
    new MutationObserver(updateHint).observe($('#btnAnalyze'), {attributes:true, childList:true});
    main.addEventListener('change', updateHint); main.addEventListener('click', () => queueMicrotask(updateHint));
    $('#drop').tabIndex = 0; $('#drop').setAttribute('role','button'); $('#drop').setAttribute('aria-label','대기질 CSV 또는 Excel 파일 선택');
    $('#drop').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') {e.preventDefault(); $('#fileInput').click();} });
    $('#err')?.setAttribute('role','alert');
    document.querySelectorAll('.polBtn,.modeBtn,.scopeBtn').forEach(el => {
      const sync = () => el.setAttribute('aria-pressed', String(el.dataset.pol ? el.dataset.pol === state.pollutant : el.dataset.mode ? el.dataset.mode === state.mode : el.dataset.scope === state.dateScope));
      new MutationObserver(sync).observe(el, {attributes:true,attributeFilter:['class']}); sync();
    });
    document.querySelectorAll('label:not([for])').forEach(label => {const input = label.nextElementSibling; if (input?.id && /INPUT|SELECT/.test(input.tagName)) label.htmlFor = input.id;});
    filter(); updateHint();
  }
  function enhanceResults() {
    const results = $('#results'), table = $('table', results || document);
    if (!results || !table || table.dataset.workspace) return;
    table.dataset.workspace = 'true';
    const rows = [...table.tBodies[0].rows];
    const tools = document.createElement('div'); tools.className = 'workspace-tools result-tools';
    tools.innerHTML = '<label>결과 검색 <input id="resultSearch" type="search" placeholder="산업단지·측정소 이름"></label><label>정렬 <select id="resultSort"><option value="rank">우선순위순</option><option value="name">산업단지 이름순</option><option value="latest">최근 농도 높은순</option><option value="distance">측정소 가까운순</option></select></label><span id="resultCount" role="status"></span>';
    const empty = document.createElement('p'); empty.className = 'workspace-empty'; empty.hidden = true; empty.textContent = '검색 결과가 없습니다.';
    const apply = () => {
      const query = $('#resultSearch').value.trim().toLowerCase(), sort = $('#resultSort').value;
      const sorted = rows.slice().sort((a,b) => {
        const ia = Number(a.dataset.rank), ib = Number(b.dataset.rank);
        if(sort === 'name') return a.cells[1].textContent.localeCompare(b.cells[1].textContent,'ko');
        if(sort === 'latest') return (parseFloat(b.cells[3].textContent) || 0)-(parseFloat(a.cells[3].textContent) || 0) || ia-ib;
        if(sort === 'distance') return state.result.rankedComplexes[ia].distanceKm-state.result.rankedComplexes[ib].distanceKm || ia-ib;
        return ia-ib;
      });
      let count = 0; sorted.forEach(row => {row.hidden = !`${row.cells[1].textContent} ${row.cells[2].textContent}`.toLowerCase().includes(query); if(!row.hidden)count++; table.tBodies[0].append(row);});
      $('#resultCount').textContent = `${count} / ${rows.length}개`; empty.hidden = count !== 0;
    };
    const escapeCSV = value => {let text = String(value).trim(); if(/^[=+@-]/.test(text))text = "'"+text; return '"'+text.replace(/"/g,'""')+'"';};
    tools.append(button('표시 결과 CSV 다운로드', () => {
      const metadata = [['오염물질', state.result.pollutantType],['분석 시작',state.result.startTimestamp],['분석 종료',state.result.endTimestamp]];
      const headers = [...table.tHead.rows[0].cells].map(c => c.textContent);
      const data = [...table.tBodies[0].rows].filter(r => !r.hidden).map(r => [...r.cells].map(c => c.textContent));
      download(`산업단지_분석_${state.result.pollutantType.replace('.','_')}.csv`, [...metadata,headers,...data].map(r => r.map(escapeCSV).join(',')).join('\r\n'));
    }));
    table.parentElement.before(tools); table.parentElement.after(empty);
    tools.addEventListener('input', apply); tools.addEventListener('change', apply);
    rows.forEach(row => { row.tabIndex=0; row.setAttribute('aria-label',`${row.cells[1].textContent} 상세 분석 보기`); row.addEventListener('keydown', e => {if(e.key==='Enter'||e.key===' '){e.preventDefault();row.click();}}); });
    apply();
  }
  function enhanceDialog() {
    const root = $('#modalRoot'); if(!root)return;
    const dialog = root.firstElementChild?.firstElementChild;
    if(!dialog){ if(lastFocus){lastFocus.focus();lastFocus=null;} document.body.classList.remove('dialog-open');return; }
    if(dialog.getAttribute('role')==='dialog')return;
    lastFocus=document.activeElement;
    dialog.setAttribute('role','dialog'); dialog.setAttribute('aria-modal','true');
    const title=$('h3',dialog); if(title){title.id='workspaceDialogTitle';dialog.setAttribute('aria-labelledby',title.id);}
    dialog.querySelectorAll('button').forEach(b => {if(b.textContent.trim()==='×')b.setAttribute('aria-label','닫기');});
    document.body.classList.add('dialog-open'); $('button',dialog)?.focus();
    dialog.addEventListener('keydown',e => {
      if(e.key==='Escape'){$('button',dialog)?.click();return;}
      if(e.key!=='Tab')return;
      const nodes=[...dialog.querySelectorAll('button,input,select,a[href],summary,[tabindex="0"]')].filter(el=>el.getClientRects().length&&!el.disabled);
      const first=nodes[0],last=nodes[nodes.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
    });
  }
  const observer = new MutationObserver(() => {enhanceMain();enhanceResults();enhanceDialog();});
  observer.observe($('#app'),{childList:true,subtree:true});
  const skip=document.createElement('a');skip.href='#mainContent';skip.className='skip-link';skip.textContent='본문으로 이동';document.body.prepend(skip);
  const login=$('#loginForm');if(login){$('#code').setAttribute('aria-label','접속코드');$('#loginErr').setAttribute('role','alert');}
  enhanceMain();enhanceResults();enhanceDialog();
})();
