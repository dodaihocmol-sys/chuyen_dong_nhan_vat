'use strict'
const {names,scenes:clips}=ChemCatalog
for(let a of clips)if(a.group===2){a.frames=Array.from({length:Math.ceil(a.ms*.06)},(_,i)=>[Math.round(i*1000/60),0,i]);a.frames.forEach((f,i)=>f[1]=(a.frames[i+1]?.[0]??a.ms)-f[0])}
const $=id=>document.getElementById(id),data=new Map(),pending=new Map(),cache=new Map(),pad=n=>String(n).padStart(3,'0'),sec=t=>(t/1000).toFixed(3).replace('.',',')+' s'
let c,r,rows=[],idx=0,t=0,total=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,ready=false,last=0,version=0,paint=0
let engine
const banks=new Map()
function runtime(){
 if(!engine)engine=new Promise((ok,no)=>{
  const tag=document.createElement('script');tag.src='cast09.js';tag.onload=()=>ok(window.BubbleLab.ready);tag.onerror=no;document.head.append(tag)
 }).catch(e=>{engine=null;throw e})
 return engine
}
async function block(n){
 if(banks.has(n))return banks.get(n)
 const p=(async()=>{
  const response=await fetch('frames-'+String(n).padStart(2,'0')+'.bin')
  if(!response.ok)throw Error('HTTP '+response.status)
  const blob=await response.blob()
  if(blob.size!==sizes[n])throw Error('Incomplete data')
  return blob
 })().catch(e=>{banks.delete(n);throw e})
 banks.set(n,p);return p
}
function trim(active){
 const wanted=new Set(active.flatMap(a=>(atlas[a.key]||[]).map(v=>v[0])))
 for(const n of banks.keys())if(!wanted.has(n))banks.delete(n)
 for(const k of data.keys())if(!active.some(a=>a.key===k))data.delete(k)
}
async function fetchSet(a){
 if(a.group===2)return runtime()
 if(data.has(a.key))return
 const list=atlas[a.key],ids=[...new Set(list.map(x=>x[0]))],loaded=new Map()
 await Promise.all(ids.map(async n=>{
  loaded.set(n,await block(n))
  if(a===c&&!ready)$('load').textContent='Đang tải cảnh… '+loaded.size+' / '+ids.length
 }))
 if(a===c||a===r)data.set(a.key,list.map(([n,x,len])=>loaded.get(n).slice(x,x+len,'image/webp')))
}
function image(a,i){
 if(a.group===2)return Promise.resolve(i)
 let n=a.frames[i][2],k=a.key+'/'+n
 if(!cache.has(k)){
  let im=new Image(),u=URL.createObjectURL(data.get(a.key)[n]);im.src=u
  cache.set(k,im.decode().then(()=>im).catch(e=>{cache.delete(k);throw e}).finally(()=>URL.revokeObjectURL(u)))
  if(cache.size>60)cache.delete(cache.keys().next().value)
 }
 return cache.get(k)
}

function put(id,a,im){
 if(a.group===2){BubbleLab.draw($(id),a.id,a.frames[im][0]);return}
 let ctx=$(id).getContext('2d'),[x,y,u,v]=a.box,w=u-x,h=v-y,s=937/Math.max(w,h)
 ctx.clearRect(0,0,1000,1000);ctx.imageSmoothingQuality='high';ctx.drawImage(im,x,y,w,h,(1000-w*s)/2,(1000-h*s)/2,w*s,h*s)
}
function stopError(){ready=false;playing=false;controls();$('load').textContent='Chưa tải được cảnh. Kiểm tra mạng rồi bấm nút tải lại của trình duyệt hoặc chọn video ở trên.';$('load').hidden=false}
function controls(){$('play').textContent=playing?'Dừng':'Phát';for(let id of ['seek','prev','next','start','sync'])$(id).disabled=!ready}
function timeline(){
 let real=$('sync').value==='time',mapped=!real&&c.group===0
 total=real?Math.max(c.ms,r.ms):c.ms
 let factor=real?1:c.ms/r.ms
 let starts=r.frames.map(f=>f[0]*factor)
 let keys=[...new Set([...c.frames.map(f=>f[0]),...(mapped?[]:starts)])].sort((a,b)=>a-b)
 rows=keys.map(ms=>{let i=c.frames.findLastIndex(f=>f[0]<=ms);return [ms,i,mapped?poses[c.id][i]:starts.findLastIndex(x=>x<=ms)]})
 $('seek').max=rows.length-1
 $('sync').options[0].textContent=c.group===0?'Theo mốc tư thế':'Cùng tiến độ cảnh'
 $('status').textContent=(real?'Hai bên chạy theo thời lượng riêng. Cảnh ngắn giữ hình cuối để chờ bên kia.':mapped?'Mỗi hình của bản chỉnh đi cùng mốc tư thế đã đánh dấu trên bản gốc.':'Hai bên bắt đầu và kết thúc cùng lúc. Các động tác có thể khác nhau.')+([179,180,140].includes(c.id)?' Tệp gốc chỉ hiện một phần chân. Khung bên phải giữ nguyên toàn cảnh.':'')+([2,55,69,90,96,106,110,123,146,218,219].includes(c.id)?' Mẫu của mã này là hiệu ứng hoặc màn hình ứng dụng.':'')
}
function show(){
 if(!ready)return
 let id=++paint,[ms,i,k]=rows[idx]
 Promise.all([image(r,k),image(c,i)]).then(([a,b])=>{
  if(id!==paint)return
  put('ref',r,a);put('san',c,b);$('load').hidden=true
  $('blank').hidden=!r.blank.includes(k);$('blank').textContent='Khung gốc trong suốt'
  $('rf').textContent='Hình '+(k+1)+' / '+r.frames.length;$('sf').textContent='Hình '+(i+1)+' / '+c.frames.length
  $('rt').textContent=sec(r.frames[k][0])+' / '+sec(r.ms);$('st').textContent=sec(c.frames[i][0])+' / '+sec(c.ms)
  $('seek').value=idx
 }).catch(()=>{if(id===paint)stopError()})
 for(let j=1;j<=12;j++){let [,u,v]=rows[(idx+j)%rows.length];image(c,u).catch(()=>{});image(r,v).catch(()=>{})}
}
async function choose(a,run=true){
 let ticket=++version;history.replaceState(null,"","#"+a.key);$("compare09").href="truoc.html#"+a.key;paint++;ready=false;playing=run;c=a;r=refs[a.id];last=t=idx=0;controls()
 if(!visible.includes(a)){ $('cast').value=a.cast[0];options() }
 $('who').textContent=a.cast.length===1?names[a.cast[0]]:'Cả nhóm'
 $('scene').value=a.key;$('refName').textContent=r.title;$('sanName').textContent=a.title+' · '+a.ver
 for(let b of $('quick').children)b.setAttribute('aria-pressed',b.dataset.key===a.key)
 for(let id of ['rf','sf','rt','st'])$(id).textContent=''
 for(let id of ['ref','san'])$(id).getContext('2d').clearRect(0,0,1000,1000)
 $('blank').hidden=true;$('load').hidden=false;$('load').textContent='Đang tải hình cho lần xem đầu…';timeline()
 try{
  await Promise.all([fetchSet(a),fetchSet(r)])
  if(ticket!==version)return
  trim([c,r])
  ready=true;controls();show()
 }catch(e){if(ticket===version)stopError()}
}
function seek(j,run=false){
 if(!ready)return
 idx=Math.min(rows.length-1,Math.max(0,j));t=rows[idx][0];playing=run;last=0;controls();show()
}
function step(d){
 if(!ready)return
 if($('step').value==='all')return seek(idx+d)
 let k=rows[idx][2]+d
 if(k<0)return seek(0)
 let j=rows.findIndex(f=>f[2]===k);seek(j<0?idx:j)
}
let visible=[]
function skip(){choose(visible[(visible.indexOf(c)+1)%visible.length])}
for(let [k,v] of [['*','Cả bộ'],...Object.entries(names)])$('cast').append(new Option(v,k))
function options(){
 let key=$('cast').value;visible=clips.filter(a=>key==='*'||a.cast.includes(key));$('scene').replaceChildren();$('quick').replaceChildren()
 let groups=new Map()
 for(let a of visible){
  let label=a.group===2?a.category:'Bản riêng'
  if(!groups.has(label)){let g=document.createElement('optgroup');g.label=label;groups.set(label,g);$('scene').append(g)}
  groups.get(label).append(new Option(pad(a.id)+' · '+a.title+' · '+a.ver,a.key))
  if(a.group!==2){let b=document.createElement('button');b.textContent=a.title;b.dataset.key=a.key;b.onclick=()=>choose(a);$('quick').append(b)}
 }
 visible=Array.from($('scene').options,o=>clips.find(a=>a.key===o.value))
 $('count').textContent=visible.length+' lựa chọn trong danh sách này'
}
$('cast').onchange=()=>{options();choose(visible[0])}
let initial=clips.find(a=>a.key===location.hash.slice(1))||clips.find(a=>a.key==="0-179")
$('cast').value=initial.cast[0];options()
$('scene').onchange=e=>choose(clips.find(a=>a.key===e.target.value))
$('sync').onchange=()=>{let i=rows[idx][1];timeline();seek(rows.findIndex(f=>f[1]===i),playing)}
$('play').onclick=()=>{playing=!playing;last=0;controls()}
$('start').onclick=()=>seek(0,true);$('seek').oninput=e=>seek(+e.target.value)
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('skip').onclick=skip
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('app').requestFullscreen()
document.onfullscreenchange=()=>$('full').textContent=document.fullscreenElement?'Thu nhỏ':'Toàn màn hình'
document.onkeydown=e=>{if(e.target.matches('select,input')||e.ctrlKey||e.metaKey||e.altKey)return
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
 if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();$('play').click()}}
function tick(now){
 requestAnimationFrame(tick)
 if(!ready||!playing||document.hidden){last=0;return}
 if(last)t+=Math.min(100,now-last)*Number($('rate').value)
 last=now
 if(t>=total){if(!$('loop').checked)return skip();t%=total}
 if(t<rows[idx][0]||idx+1<rows.length&&t>=rows[idx+1][0]){idx=rows.findLastIndex(f=>f[0]<=t);show()}
}
choose(initial,playing);requestAnimationFrame(tick)
