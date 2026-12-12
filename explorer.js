'use strict';
const $ = id => document.getElementById(id);
const names = {sale:'일반매매',court:'법원경매',onbid:'온비드'};
const stages = [...Array.from({length:14},(_,i)=>'S'+String(i).padStart(2,'0')),'SX','SU'];
const labels = '논의 이전 주민모임 설명회 동의서 신청준비 심사 후보선정 계획 지정 조합 시행 관리처분 착공 준공 취소 미확인'.split(' ');
const stageName = code => code+' '+labels[stages.indexOf(code)];
const key = r => JSON.stringify([r.demo,r.source,r.source_id,r.round]);
const money = n => n == null ? '가격 미확인' : n.toLocaleString('ko-KR')+'원';
let saved={};
try{
  const data=JSON.parse(localStorage.getItem('auction-v3'));
  if(data && Array.isArray(data.watch) && ['map','table','card'].includes(data.mode)
     && data.filters && typeof data.filters==='object'
     && Object.values(data.filters).every(Array.isArray)) saved=data;
}catch{}
const watch = new Set(saved.watch);
let rows=[], mode=saved.mode||'card', selected, timer, outline;
const groups = ['source','region_code','property_type','stage'];
const inputs = ['price','share','failed','date'];
const filters = saved.filters||{stage:stages.slice(0,6)};
for(const id of inputs) if(saved[id]!=null) $(id).value=saved[id];
function add(parent, tag, text){
  const el=document.createElement(tag);
  if(text!=null) el.textContent=text;
  parent.append(el);
  return el;
}
function options(){
  for(const id of groups){
    $(id).replaceChildren();
    const values=id==='stage'?stages:id==='source'?Object.keys(names):[...new Set(rows.map(r=>r[id]).filter(Boolean))].sort();
    if(filters[id])filters[id]=filters[id].filter(v=>values.includes(v));
    for(const value of values){
      const label=add($(id),'label');
      const box=add(label,'input');
      box.type='checkbox';
      box.value=value;
      box.checked=filters[id]?.includes(value)||false;
      box.onchange=()=>{
        filters[id]=Array.from($(id).querySelectorAll(':checked'),b=>b.value);
      };
      label.append(id==='stage'?stageName(value):id==='source'?names[value]:value);
    }
  }
}
function matches(r){
  return groups.every(id=>!filters[id]?.length||filters[id].includes(r[id])) &&
    (!$('only').checked||watch.has(key(r))) &&
    [r.address,r.source_id,r.region_code].join(' ').includes($('query').value.trim()) &&
    (!$('price').value||(r.price!=null&&r.price<=Number($('price').value)*10000)) &&
    (!$('share').value||(r.land_share!=null&&r.land_share>=Number($('share').value))) &&
    (!$('failed').value||(r.failed_count!=null&&r.failed_count>=Number($('failed').value))) &&
    (!$('date').value||(r.sale_date&&r.sale_date>=$('date').value));
}
function mapView(parent,list){
  const map=add(parent,'div'); map.id='map';
  const svg=(tag,attrs,p=map)=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
    p.append(node);return node;
  };
  const canvas=svg('svg',{viewBox:'0 0 640 640','aria-label':'전국 매물 위치'});
  const xy=([x,y])=>[(x-124)*68,(39-y)*100];
  for(const ring of outline) svg('path',{d:'M'+ring.map(xy).join('L')+'Z'},canvas);
  let plotted=0;
  for(const r of list){
    if(r.lat==null||r.lng==null) continue;
    const [cx,cy]=xy([r.lng,r.lat]);
    if(cx<0||cx>640||cy<0||cy>640) continue;
    plotted++;
    const name=r.address+' '+money(r.price);
    const pin=svg('circle',{cx,cy,r:8,role:'button',tabindex:0,'aria-label':name},canvas);
    svg('title',{},pin).textContent=name;
    pin.onclick=()=>show(r);
    pin.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')pin.onclick()};
  }
  add(map,'div','Natural Earth · 개략 위치 '+plotted+'건 / 미표시 '+(list.length-plotted)+'건 · 경계 판정 불가');
}
function draw(){
  try{localStorage.setItem('auction-v3',JSON.stringify({mode,filters,watch:[...watch],...Object.fromEntries(inputs.map(id=>[id,$(id).value]))}));}catch{$('changes').textContent='브라우저에 저장할 수 없습니다'}
  const list=rows.filter(matches);
  $('count').textContent=list.length+'건';
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
  const root=$('results');root.replaceChildren();
  if(!list.length){add(root,'p','결과가 없습니다. 조건을 조정해 보세요.');return}
  if(mode==='map')mapView(root,list);
  let table;
  if(mode==='table'){
    const wrap=add(root,'div');wrap.className='wide';
    table=add(wrap,'table');
    const header=add(table,'tr');
    for(const h of ['물건','거래 · 유형','가격','단계','기일'])add(header,'th',h);
  }
  for(const r of list){
    const title=(watch.has(key(r))?'★ ':'')+(r.address||r.source_id);
    const kind=names[r.source]+' · '+(r.property_type||'미분류');
    const date=r.sale_date||'기일 미확인';
    if(table){
      const tr=add(table,'tr');
      add(add(tr,'td'),'button',title).onclick=()=>show(r);
      for(const cell of [kind,money(r.price),stageName(r.stage),date])add(tr,'td',cell);
    }else{
      const b=add(root,'button');b.className='item';b.onclick=()=>show(r);
      add(b,'small',kind+'  /  '+stageName(r.stage));
      add(b,'strong',title);add(b,'b',money(r.price));
      add(b,'span','지분 '+(r.land_share??'—')+'㎡ · '+date);
    }
  }
}
async function get(url){
  const res=await fetch(url);
  if(!res.ok)throw Error();
  return res.json();
}
async function show(r){
  selected=r;
  $('refresh').textContent='↻ 개별 조회';
  const panel=document.querySelector('article');panel.replaceChildren();
  add(panel,'h2',r.address||r.source_id);
  add(panel,'b',money(r.price)+' · '+stageName(r.stage));
  add(panel,'p',names[r.source]+' '+r.source_id+' / '+r.round+'회 · '+(r.status||'상태 미확인'));
  add(panel,'p','면적 '+(r.area??'—')+'㎡ · 지분 '+(r.land_share??'—')+'㎡ · 유찰 '+(r.failed_count??'—')+'회');
  add(panel,'p','감정 '+money(r.appraisal_price)+' · 최저 '+money(r.minimum_price)+' · 낙찰 '+money(r.winning_price));
  add(panel,'p','공식 단계 '+(r.official_stage||'미확인')+' · '+(r.case_no||r.cltrMngNo||r.source_id));
  add(panel,'p','확인 '+r.fetched_at+' · 구역 편입 및 입주권 미확인');
  for(const [label,url] of [['원문',r.source_url],['단계 근거',r.stage_evidence_url]]){
    if(/^https:\/\//i.test(url)){
      const a=add(panel,'a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';panel.append('  ');
    }
  }
  const history=add(panel,'details');add(history,'summary','가격 · 단계 이력');
  reportPanel(panel,r);
  function star(){$('watch').textContent=watch.has(key(r))?'★ 관심 해제':'☆ 관심 등록'}
  star();
  $('watch').onclick=()=>{watch.has(key(r))?watch.delete(key(r)):watch.add(key(r));star();draw()};
  renderInvestment($('investment'),r);
  $('detail').showModal();$('detail').scrollTop=0;
  try{
    const snapshots=await get('/v1/listings/'+r.id+'/history');
    if(snapshots.some(v=>key(v)!==key(r)))throw Error();
    for(const v of snapshots)
      add(history,'p',v.fetched_at+' · '+money(v.price)+' · '+stageName(v.stage));
  }catch{add(history,'p','이력을 불러오지 못했습니다.')}
}
async function load(one=false){
  const current=selected;
  try{
    outline??=await get('/coast.json');
    const data=await get('/v1/listings'+(one?'/'+current.id+'/history':''));
    const next=one?data.at(-1):null;
    if(one&&(!next||key(next)!==key(current)||!rows.some(v=>key(v)===key(current))))throw Error();
    const prev=new Map(rows.map(r=>[key(r),r]));
    const latest=one?[next]:data;
    const changed=latest.filter(r=>prev.has(key(r))&&['price','stage'].some(k=>prev.get(key(r))[k]!==r[k]));
    $('changes').textContent=rows.length?'신규 '+latest.filter(r=>!prev.has(key(r))).length+' · 가격/단계 변경 '+changed.length:'';
    rows=one?rows.map(r=>key(r)===key(next)?next:r):data;
    $('status').textContent=(rows.some(r=>r.demo)?'가상 데이터':'로컬 DB')+' · 조회 '+new Date().toLocaleTimeString('ko-KR');
    options();draw();
    if(one&&selected===current&&$('detail').open){
      if(current.raw_hash===next.raw_hash)$('refresh').textContent='변경 없음';
      else show(next);
    }
  }catch{$('status').textContent='조회 실패 · DATA-HUB 연결 확인 (기존 결과 유지)'}
}
$('filters').onsubmit=e=>e.preventDefault();
$('filters').oninput=event=>{if(event.target.type!=='checkbox')draw()};
$('filters').onchange=draw;
$('filters').onreset=()=>setTimeout(()=>{for(const id of groups)filters[id]=id==='stage'?stages.slice(0,6):[];options();draw()},0);
$('all').onclick=()=>{filters.stage=[];options();draw()};
$('close').onclick=()=>$('detail').close();
$('reload').onclick=()=>load();
$('refresh').onclick=()=>load(true);
$('auto').onchange=()=>{clearInterval(timer);if($('auto').checked)timer=setInterval(()=>load(),300000)};
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;draw()});
if(matchMedia('(max-width:740px)').matches)document.querySelectorAll('form details').forEach(d=>d.open=false);
load();

// Local workflow only. A report must refer to this exact source snapshot.
function reportPanel(parent,r){
  const section=add(parent,'details');
  add(section,'summary','실거래 · 건축물대장 · 주변 여건');
  const label=add(section,'label','DATA-HUB 분석 보고서 선택 (JSON)');
  const file=add(label,'input');file.type='file';file.accept='.json';
  const result=add(section,'div');
  file.onchange=async()=>{
    result.replaceChildren();
    const selectedFile=file.files[0];
    if(!selectedFile)return;
    try{
      if(selectedFile.size>2000000)throw Error();
      const data=JSON.parse(await selectedFile.text());
      if(['source','source_id','round','raw_hash','fetched_at'].some(k=>data.listing[k]!==r[k]))throw Error();
      const view=document.createDocumentFragment();
      add(view,'p','동일 지역·유형 실거래 '+data.comparables+'건 · ㎡당 중앙값 '+money(data.median_krw_per_m2));
      add(view,'p','기간 증감 · 인구 '+(data.change.residents??'—')+'명 · 점포 '+(data.change.shops??'—')+'곳');
      const descriptions={
        register:v=>'건축물대장 · 지분 '+(v.land_share??'—')+'㎡ · 위반 '+(v.illegal==null?'미확인':v.illegal?'표시':'미표시'),
        transaction:v=>'실거래 '+money(v.price)+(v.included?' 포함':' 제외'),
        transport:v=>'교통 거리 '+v.distance_m+'m',
        population:v=>'인구 '+v.residents+'명',
        commerce:v=>'점포 '+v.shops+'곳',
        plan:v=>'계획 '+({approved:'승인',proposed:'제안',cancelled:'취소'}[v.status]||'미확인')
      };
      for(const [kind,describe] of Object.entries(descriptions)){
        for(const v of data.evidence[kind]){
          const p=add(view,'p',v.observed_on+' · '+describe(v)+' · 확인 '+v.checked_on+' ');
          const u=new URL(v.source_url);
          if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)throw Error();
          const a=add(p,'a','근거');a.href=u.href;a.rel='noopener noreferrer';a.target='_blank';
        }
      }
      if(file.files[0]===selectedFile)result.replaceChildren(view);
    }catch{result.textContent='같은 매물·확인 시점의 정상 보고서(2MB 이하)를 선택하세요.'}
  };
}
