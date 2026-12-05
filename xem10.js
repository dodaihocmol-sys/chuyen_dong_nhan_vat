'use strict'
const {names,scenes:clips}=ChemCatalog
for(let a of clips)if(a.group===2){a.frames=Array.from({length:Math.ceil(a.ms*.06)},(_,i)=>[Math.round(i*1000/60),0,i]);a.frames.forEach((f,i)=>f[1]=(a.frames[i+1]?.[0]??a.ms)-f[0])}
const $=id=>document.getElementById(id),data=new Map(),pending=new Map(),cache=new Map(),pad=n=>String(n).padStart(3,'0'),sec=t=>(t/1000).toFixed(3).replace('.',',')+' s'
let c,r,rows=[],idx=0,t=0,total=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,ready=false,last=0,version=0,paint=0
let engine
const banks=new Map()
function runtime(){
 if(!engine)engine=new Promise((ok,no)=>{
  const tag=document.createElement('script');tag.src='cast10.js';tag.onload=()=>ok(window.BubbleLab.ready);tag.onerror=no;document.head.append(tag)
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
const notes10={"0": ["Vy — tự tin, tinh nghịch. Đón tia chớp bằng cổ tay rồi nhìn lên."], "1": ["Khoa — hào hứng, bộc trực. Đấm gió hai nhịp theo sét kép, giữ cốc cân bằng."], "3": ["Thầy Sơn — trầm tĩnh, gợi mở. Khựng bên trang sách, ngước nhìn tia điện."], "4": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Hai tay bật lệch nhau khi chớp xanh lóe."], "5": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Khum tay quanh ngọn lửa đầu tiên."], "6": ["Vy — tự tin, tinh nghịch. Nâng ống theo thanh điểm, ngẩng cằm khi đầy."], "7": ["Nam — kiên nhẫn, nhẹ nhàng. Nghiêng tinh thể đón vệt khúc xạ."], "8": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Dõi tim rơi, khép tay rồi mở ra an ủi."], "9": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Xoay một vòng rồi đưa hai tay đón rương."], "10": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Mở tay cân bằng ở mốc đầu, nhấc tay phải ở mốc sau."], "11": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Gom tay, thổi các hạt rồi ngửa mặt nhìn nước hình thành."], "12": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Mím miệng huýt sáo, một tay đánh nhịp."], "13": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Đổi tay dẫn khi chuyển từ mốc sáu sang bảy."], "14": ["Muối — rụt rè, thích ôm. Rụt người ôm khối muối khi bụi vàng bung ra."], "15": ["Lam — điềm tĩnh, hơi tinh quái. Nhướng mày, nâng cằm rất chậm khi nút sáng."], "16": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Duỗi tay theo tiếp tuyến khi lăn quanh quỹ đạo."], "17": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Cúi sát sách, hai tay mở như lật trang."], "18": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Đưa một tay làm chỗ đậu, ngước theo bướm."], "19": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Hô hai nhịp, tay thứ hai cao hơn ở nhịp đáp."], "20": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Nghiêng hai tay ngược nhau khi ngọc đổi ánh."], "21": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Vòng tay ôm lấy đường cong Trái Đất."], "22": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Nhún theo nhạc và đánh phách xen kẽ."], "23": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Chào chiếc bình bên cạnh bằng hai cái vẫy ngắn."], "24": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Mở hai tay đón nắng bên dưới kính râm."], "25": ["Vy — tự tin, tinh nghịch. Nghiêng ống ra xa ngọn lửa rồi nhìn sát lại."], "26": ["Vy — tự tin, tinh nghịch. Mắt đón hạt trước khi cổ tay vòng theo."], "27": ["Khoa — hào hứng, bộc trực. Hất tay trống lên theo bóng rồi đón đường rơi."], "28": ["Khoa — hào hứng, bộc trực. Mở khuỷu giữ thăng bằng khi vượt sóng."], "29": ["Muối — rụt rè, thích ôm. Xoay nhẹ cả hai bàn chân trước để ngắm ô mạng."], "30": ["Muối — rụt rè, thích ôm. Dõi giọt nước rơi rồi khum hai chân trước đón."], "31": ["Muối — rụt rè, thích ôm. Hít vào, hắt hơi rồi ôm lại khối muối."], "32": ["Muối — rụt rè, thích ôm. Ôm tinh thể, tựa sang một bên rồi thở đều trong giấc ngủ."], "33": ["Tí — hiếu kỳ, hấp tấp. Hạ kính sát mầm cây, giữ mắt ở chiếc lá."], "34": ["Tí — hiếu kỳ, hấp tấp. Rà kính từ mép tinh thể lên đỉnh."], "35": ["Tí — hiếu kỳ, hấp tấp. Nén người thật thấp rồi bật như lò xo, mắt mở tròn khi lên cao."], "36": ["Tí — hiếu kỳ, hấp tấp. Gật gù sau kính, giật mình ngẩng lên một thoáng rồi lại ngủ."], "37": ["Lam — điềm tĩnh, hơi tinh quái. Mắt đọc dọc thẻ, tay vẫn khoanh."], "38": ["Lam — điềm tĩnh, hơi tinh quái. Liếc theo mây, đầu chỉ xoay sau khi mây qua."], "39": ["Lam — điềm tĩnh, hơi tinh quái. Đổi mắt giữa hai màu rồi gõ chân chốt lựa chọn."], "40": ["Minh — tỉ mỉ, thích thử nghiệm. Cổ tay chỉnh góc theo bánh xe, mắt đi trước."], "41": ["Minh — tỉ mỉ, thích thử nghiệm. Nghiêng ống sang bên, chờ một nhịp rồi gửi tim."], "42": ["Bà Hà — ấm áp, thích khích lệ. Cúi chào chú mèo rồi nghiêng vai trìu mến."], "43": ["Bà Hà — ấm áp, thích khích lệ. Vẫy dải màu qua lại theo tín hiệu."], "44": ["Thầy Sơn — trầm tĩnh, gợi mở. Nhấc sách theo mầm cây đang vươn."], "45": ["Thầy Sơn — trầm tĩnh, gợi mở. Mắt đi hết quỹ đạo rồi cằm mới xoay theo."], "46": ["Thầy Sơn — trầm tĩnh, gợi mở. Nhìn hoa nở trên sách, nâng sách chậm."], "47": ["Thầy Sơn — trầm tĩnh, gợi mở. Nghiêng tay hai lần khi so các màu."], "48": ["Nam — kiên nhẫn, nhẹ nhàng. Chùn khuỷu khi thử nhiệt rồi nhìn sát."], "49": ["Nam — kiên nhẫn, nhẹ nhàng. Nâng mẫu, mắt theo làn hơi đi lên."], "50": ["Nam — kiên nhẫn, nhẹ nhàng. Xoay nhanh hai cổ tay theo đường đĩa bay."], "51": ["Nam — kiên nhẫn, nhẹ nhàng. Nâng đều hai tay ngắm vườn tinh thể."], "56": ["Nam — kiên nhẫn, nhẹ nhàng. Nâng khối ngọc sát ngực, ngẩng cằm chào."], "57": ["Khoa — hào hứng, bộc trực. Thu nắm tay sát ngực và ưỡn vai đón huy chương."], "58": ["Vy — tự tin, tinh nghịch. Nâng ống chậm như nâng cúp, giữ chân vững khi lên hạng."], "59": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Hạ thân và đẩy tay lên hai lần như nâng tạ."], "60": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Buông hai tay theo rương rơi, cúi xuống nhìn."], "61": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Ló lên, giơ tay cao rồi mới vẫy."], "62": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Ghé từ mép trái, tay phải thăm dò trước."], "63": ["Bà Hà — ấm áp, thích khích lệ. Nâng tay che chở ngọn lửa, cười chậm."], "64": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Hé hai tay như chờ nắp rương mở."], "65": ["Lam — điềm tĩnh, hơi tinh quái. Siết nhẹ hai cánh tay khi rương mở."], "66": ["Khoa — hào hứng, bộc trực. Hơi lùi vai để tránh tia lửa, tay giữ chắc cốc."], "67": ["Vy — tự tin, tinh nghịch. Khựng cổ tay khi rương bật mở rồi mới cười."], "68": ["Thầy Sơn — trầm tĩnh, gợi mở. Nâng sách, nhìn sao trên lịch rồi gật chốt."], "70": ["Tí — hiếu kỳ, hấp tấp. Bắt vệt sáng bên trái bằng một cú lia kính."], "71": ["Vy — tự tin, tinh nghịch. Quét mắt từ phải sang trái, ống theo sau."], "72": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Xoay với hai tay xòe thành vòng cầu vồng."], "73": ["Tí — hiếu kỳ, hấp tấp. Nhìn xuyên kính rồi ngẩng theo quỹ đạo."], "74": ["Thầy Sơn — trầm tĩnh, gợi mở. Mở khuỷu giới thiệu kết quả, sách vẫn sát người."], "75": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Chạm bên đầu rồi bật tay lên khi nghĩ ra."], "76": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Đưa tay gần má rồi khép lại theo hai nhịp tim."], "77": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Chúi về phía trước, hai tay vuốt ra sau."], "78": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Ngửa mặt, mở tay dưới đôi mắt đầy sao."], "79": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Phất tay cao như vẫy cờ, tay kia làm trụ."], "80": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Lướt ngang rồi đưa tay dẫn về đích."], "81": ["Thầy Sơn — trầm tĩnh, gợi mở. Nâng cằm nhận huy chương, cúi nhẹ sau đó."], "82": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Bật lên dang tay khi sao hiện trong mắt."], "83": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Rụt tay trước ánh pháo rồi xòe ra."], "84": ["Nam — kiên nhẫn, nhẹ nhàng. Đổi góc quan sát viên ngọc theo ba nhịp."], "85": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Nghiêng theo quỹ đạo, đưa tay vẽ vòng rồi dừng ở điểm cao."], "86": ["Khoa — hào hứng, bộc trực. Hất nắm tay mở đường cho chùm hạt."], "87": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Đếm ba mốc bằng tay và đổi chân theo nhịp."], "88": ["Thầy Sơn — trầm tĩnh, gợi mở. Khép khuỷu giữ sách khi lá chắn bật lên."], "89": ["Bà Hà — ấm áp, thích khích lệ. Cúi nhìn trang bài qua kính rồi ngước lên."], "91": ["Vy — tự tin, tinh nghịch. Ghé nhìn bọt dưới đáy rồi dõi lên miệng bình."], "92": ["Khoa — hào hứng, bộc trực. Vai trái dẫn theo sóng, tay cầm cốc đi sau."], "93": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Mở hai tay từ thấp lên cao khi qua dải màu."], "94": ["Lam — điềm tĩnh, hơi tinh quái. Liếc dọc nét gạch, nhướng một nhịp rồi thôi."], "95": ["Minh — tỉ mỉ, thích thử nghiệm. Đếm bằng hai nhịp cổ tay nhỏ, mũi chân theo sau."], "97": ["Vy — tự tin, tinh nghịch. Kéo ống lại gần, dịu mắt khi lửa ổn định."], "98": ["Muối — rụt rè, thích ôm. Đung đưa hai bên theo quầng sáng."], "99": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Rụt tay trước tia sáng rồi chỉ sang phải, chân gõ nhẹ."], "100": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Leo ngược chiều, tay trái dẫn ở mốc cuối."], "101": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Lướt ngang, hai tay lần theo trang sách."], "102": ["Bà Hà — ấm áp, thích khích lệ. Mở tay đón trái tim hồi lại."], "103": ["Muối — rụt rè, thích ôm. Siết khối muối vào lòng rồi thả lỏng."], "104": ["Khoa — hào hứng, bộc trực. Chìa cốc sang Bọt rồi chờ phản hồi.", "Bọt — nảy, lanh lợi, giàu nhịp điệu. Nhìn xuống cốc của Khoa, giơ tay xin trả lời và chờ."], "105": ["Lam — điềm tĩnh, hơi tinh quái. Hạ cằm, giữ vai vững sau lá chắn."], "107": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Nâng quà từ thấp rồi đưa cả hai tay ra."], "108": ["Thầy Sơn — trầm tĩnh, gợi mở. Dõi ánh tím rồi ngẩng đầu đón huy hiệu."], "109": ["Vy — tự tin, tinh nghịch. Xoay ống theo nét xác nhận từ trái qua phải rồi nhìn bạn."], "111": ["Tí — hiếu kỳ, hấp tấp. Đếm các mốc bằng hai nhịp chân khác bên."], "112": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Khoát tay mời bạn bước vào lớp."], "113": ["Khoa — hào hứng, bộc trực. Nâng khuỷu chậm theo huy hiệu và nhấc gối cuối nhịp."], "114": ["Lam — điềm tĩnh, hơi tinh quái. Liếc lịch rồi chớp mắt chậm."], "115": ["Bà Hà — ấm áp, thích khích lệ. Nhìn ô lịch rồi gật một nhịp tròn."], "116": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Giữ tay chỉ vào bình, nhìn theo rồi quay mắt về lớp."], "117": ["Minh — tỉ mỉ, thích thử nghiệm. Chúc đầu ống khi giọt rơi rồi giữ yên."], "118": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Vạch dấu đúng gọn rồi gật xác nhận."], "119": ["Thầy Sơn — trầm tĩnh, gợi mở. Chờ đếm chậm, tay bên cằm gần như đứng yên."], "120": ["Bà Hà — ấm áp, thích khích lệ. Xoay dải chỉ thị theo hình quạt, mắt so hai đầu."], "121": ["Khoa — hào hứng, bộc trực. Chờ pin đầy rồi mới giật nắm tay."], "122": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Xoay ngược giữa các hạt, thu tay ở cuối vòng."], "124": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Nhảy qua thẻ, nhìn xuống lúc sắp đáp."], "125": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Bật cao qua cầu vồng, tay phải vươn trước."], "126": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Bật lên tung tay chào năm mới."], "127": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Rung tay như chuông hai tiếng rồi nhìn giờ."], "128": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Chụm tay đỡ lửa rồi nâng một tay cao hơn khi lửa tách lớp."], "129": ["Nam — kiên nhẫn, nhẹ nhàng. Nghiêng đầu cùng hướng mầm tinh thể."], "130": ["Muối — rụt rè, thích ôm. Giữ khối muối nghiêng sang một bên rồi ngó qua mép khối."], "131": ["Vy — tự tin, tinh nghịch. Ngoái sang trái khi pháo bung, giữ ống thẳng."], "132": ["Tí — hiếu kỳ, hấp tấp. Nhổm nhẹ theo dấu cộng rồi gật."], "133": ["Vy — tự tin, tinh nghịch. Liếc mực dung dịch rồi trở lại nhìn bạn."], "134": ["Khoa — hào hứng, bộc trực. Nhìn xuống cốc, thả lỏng khuỷu theo hơi thở."], "135": ["Tí — hiếu kỳ, hấp tấp. Đảo mắt tìm manh mối qua vành kính."], "136": ["Lam — điềm tĩnh, hơi tinh quái. Mắt liếc ngang, vai gần như đứng yên."], "137": ["Minh — tỉ mỉ, thích thử nghiệm. So mực giọt, cổ tay chỉ xoay rất nhẹ."], "138": ["Bà Hà — ấm áp, thích khích lệ. Liếc qua kính và thả cổ tay."], "139": ["Nam — kiên nhẫn, nhẹ nhàng. Đỡ mẫu bằng cả hai tay theo nhịp thở."], "141": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Cười tít mắt, hai tay đưa lên gần má và lắc lư."], "142": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Áp hai tay gần má, nghiêng đầu trìu mến."], "143": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Thu tay khi xoay rồi mở nhẹ mừng chuỗi."], "144": ["Khoa — hào hứng, bộc trực. Kéo nắm tay về ngực rồi nhấn vai lần nữa."], "145": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Nghiêng người khi cánh lửa mở, tay trái dẫn rồi mới dang tay phải."], "147": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Trụ vững, giật hai tay luân phiên mừng mười câu."], "148": ["Muối — rụt rè, thích ôm. Nhấc khối muối lên khi sao bật khỏi rương."], "149": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Nâng hai lớp lửa lệch nhịp rồi dừng tay khi chuỗi tăng."], "150": ["Bà Hà — ấm áp, thích khích lệ. Khép khuỷu giữ lửa rồi ngước nhìn."], "151": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Ngừng một nhịp, đưa một tay ra mời thử lại."], "152": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Thu khuỷu lấy thế rồi đưa tay nhận thử thách."], "153": ["Vy — tự tin, tinh nghịch. Nghiêng ống chúc mừng Bọt bên phải.", "Bọt — nảy, lanh lợi, giàu nhịp điệu. Nhìn ống nghiệm của Vy, nâng tay đáp lễ."], "154": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Khép hai tay đúng lúc hai phần ghép khít."], "155": ["Khoa — hào hứng, bộc trực. Bật lên ăn mừng trước rồi quay mắt sang Bọt.", "Bọt — nảy, lanh lợi, giàu nhịp điệu. Đợi Khoa bật trước rồi mới nhảy hưởng ứng."], "156": ["Tí — hiếu kỳ, hấp tấp. Giật mình nhận ra đáp án rồi nhìn sang Bọt.", "Bọt — nảy, lanh lợi, giàu nhịp điệu. Nghiêng nhìn kính của Tí rồi giơ tay khi hiểu ra."], "157": ["Lam — điềm tĩnh, hơi tinh quái. Chờ Bọt mừng xong mới gật đáp.", "Bọt — nảy, lanh lợi, giàu nhịp điệu. Nhìn Lam, ra dấu đúng ngắn rồi chờ cái gật."], "158": ["Minh — tỉ mỉ, thích thử nghiệm. Đưa dụng cụ về phía Bọt để cùng xem.", "Bọt — nảy, lanh lợi, giàu nhịp điệu. Đỡ tay dưới giọt của Minh, mắt dõi xuống."], "159": ["Bà Hà — ấm áp, thích khích lệ. Nghiêng về phía Bọt và mở tay mời.", "Bọt — nảy, lanh lợi, giàu nhịp điệu. Nghiêng về bà Hà và ôm tay vào lòng."], "160": ["Thầy Sơn — trầm tĩnh, gợi mở. Nhìn Bọt trước, nâng nhẹ cuốn sách rồi mới cúi đầu công nhận.", "Bọt — nảy, lanh lợi, giàu nhịp điệu. Ghé nhìn sách của thầy Sơn rồi gật đáp."], "161": ["Nam — kiên nhẫn, nhẹ nhàng. Nâng mẫu về phía Bọt để cùng xem.", "Bọt — nảy, lanh lợi, giàu nhịp điệu. Nghiêng hai tay theo góc mẫu của Nam."], "162": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Dang tay đối xứng với San và nhấc chân ngoài."], "163": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Trụ vững, nâng luân phiên hai tay rồi ưỡn người mừng cột mốc."], "164": ["Vy — tự tin, tinh nghịch. Vươn theo đầu ngọn lửa, động tác chậm dần."], "165": ["Vy — tự tin, tinh nghịch. Khẽ gật và xoay ống về phía bạn."], "166": ["Vy — tự tin, tinh nghịch. Cúi sát ống, giữ mắt ở chỗ cần xem lại."], "167": ["Khoa — hào hứng, bộc trực. Siết tay trái thật gọn khi thấy bọt khí."], "168": ["Khoa — hào hứng, bộc trực. Hạ khuỷu và giữ cốc yên để đợi bọt lắng."], "169": ["Tí — hiếu kỳ, hấp tấp. Gật nhanh phía sau kính khi thấy nguyên tử."], "170": ["Tí — hiếu kỳ, hấp tấp. Soi bên phải, ngừng rồi rà ngược lại."], "171": ["Lam — điềm tĩnh, hơi tinh quái. Hạ cằm một lần rất nhỏ, hai tay vẫn khoanh."], "172": ["Lam — điềm tĩnh, hơi tinh quái. Nghiêng đầu ngược hướng mắt để cân nhắc."], "173": ["Minh — tỉ mỉ, thích thử nghiệm. Thả đúng một giọt rồi mới gật."], "174": ["Minh — tỉ mỉ, thích thử nghiệm. Căn lại độ nghiêng, đợi giọt thứ hai."], "175": ["Bà Hà — ấm áp, thích khích lệ. Xoay dải màu về phía bạn, giữ một nhịp rồi cười hiền qua kính."], "176": ["Bà Hà — ấm áp, thích khích lệ. Nhìn dải màu rồi so lại lần nữa qua kính."], "177": ["Nam — kiên nhẫn, nhẹ nhàng. Nâng mầm một đoạn ngắn rồi gật."], "178": ["Nam — kiên nhẫn, nhẹ nhàng. Cúi xuống chờ kết tinh, hai tay giữ chắc."], "181": ["Vy — tự tin, tinh nghịch. Dồn trọng tâm, nâng ống và nhìn bọt nở sao."], "182": ["Vy — tự tin, tinh nghịch. Chờ một nhịp rồi đưa ống ra mời thử lại."], "183": ["Khoa — hào hứng, bộc trực. Bật gối phải và giật nắm tay trái lên cao."], "184": ["Khoa — hào hứng, bộc trực. Nhìn lại cốc rồi đưa ra chậm, khích lệ bạn."], "185": ["Muối — rụt rè, thích ôm. Ôm tinh thể và nhịp hai chân luân phiên."], "186": ["Muối — rụt rè, thích ôm. Xoay chậm một mặt khối muối về phía bạn."], "187": ["Tí — hiếu kỳ, hấp tấp. Dừng kính ở manh mối, mở tròn mắt rồi nhổm nhẹ một chân khi hiểu ra."], "188": ["Tí — hiếu kỳ, hấp tấp. Ghé kính vào manh mối rồi nhường tầm nhìn."], "189": ["Lam — điềm tĩnh, hơi tinh quái. Nhếch cười rồi gõ mũi chân hai nhịp."], "190": ["Lam — điềm tĩnh, hơi tinh quái. Cúi nhìn lại, thả vai rồi gật động viên."], "191": ["Minh — tỉ mỉ, thích thử nghiệm. Chờ giọt chạm đích, cổ tay bật nhẹ trở lại."], "192": ["Minh — tỉ mỉ, thích thử nghiệm. Dừng tay, nhìn bạn rồi đưa dụng cụ ra thử lại."], "193": ["Bà Hà — ấm áp, thích khích lệ. Xòe dải màu, ngẩng mặt cười và nhấc nhẹ gót."], "194": ["Bà Hà — ấm áp, thích khích lệ. Hạ tay cho bạn nhìn rõ rồi mỉm cười khích lệ."], "195": ["Thầy Sơn — trầm tĩnh, gợi mở. Dừng suy nghĩ, bất chợt ngẩng lên khi đèn sáng."], "196": ["Thầy Sơn — trầm tĩnh, gợi mở. Nhìn xuống sách rồi nghiêng tay gợi ý."], "197": ["Nam — kiên nhẫn, nhẹ nhàng. Theo ngọn tinh thể vươn lên, hai khuỷu mở dần."], "198": ["Nam — kiên nhẫn, nhẹ nhàng. Đổi góc khối tinh thể bằng hai tay, đợi bạn nhìn rõ rồi mỉm cười."], "201": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Nhún tại chỗ rồi tung hoa giấy từ hai tay."], "202": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Khum tay bên miệng gọi lớp, ngừng lại nghe rồi mới vẫy."], "203": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Khép hai tay ôm sách, mắt cúi xuống."], "204": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Nháy mắt rồi vẫy chào bạn mới."], "205": ["Vy — tự tin, tinh nghịch. Ra hiệu cho cả nhóm bằng một vòng cổ tay nhỏ.", "Lam — điềm tĩnh, hơi tinh quái. Nhìn từ Vy sang Bọt, chỉ nhích một bên vai.", "Bọt — nảy, lanh lợi, giàu nhịp điệu. Nhìn hai bên, giơ tay gọi cả nhóm.", "Khoa — hào hứng, bộc trực. Đáp lại nhóm bằng một cú kéo khuỷu sát sườn.", "Tí — hiếu kỳ, hấp tấp. Nhón một chân để nhìn qua nhóm bạn."], "206": ["Thầy Sơn — trầm tĩnh, gợi mở. Mời Bọt vào bài bằng một cử chỉ mở khuỷu.", "Bọt — nảy, lanh lợi, giàu nhịp điệu. Nghiêng về trang sách của thầy Sơn, mở hai tay rồi gật khi hiểu bài."], "207": ["Lam — điềm tĩnh, hơi tinh quái. Bắt nhịp bằng mũi chân, liếc Muối đang lắc lư.", "Muối — rụt rè, thích ôm. Nghiêng sang Lam rồi đung đưa theo nhịp đáp."], "208": ["Khoa — hào hứng, bộc trực. Giữ hai chân vững, hô hai nhịp bằng tay trái rồi hướng cốc sang Bọt.", "Bọt — nảy, lanh lợi, giàu nhịp điệu. Nhịp hai chân luân phiên và khum tay đáp tiếng Khoa."], "209": ["Vy — tự tin, tinh nghịch. Nhìn sang Khoa rồi hạ ống để cùng xem.", "Khoa — hào hứng, bộc trực. Xoay vai từ Vy sang Bọt để khoe kết quả.", "Bọt — nảy, lanh lợi, giàu nhịp điệu. Ghé nhìn bài làm của Vy và Khoa."], "210": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Thu một tay, xoay theo thẻ rồi mở tay còn lại."], "211": ["Tí — hiếu kỳ, hấp tấp. Nghiêng kính theo vòng quỹ đạo đổi màu."], "212": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Co tay sát thân, bật chéo một lần rồi duỗi tay về đích."], "213": ["Vy — tự tin, tinh nghịch. Đợi Bọt đáp lại rồi nghiêng ống chúc mừng.", "Bọt — nảy, lanh lợi, giàu nhịp điệu. Nhìn Vy rồi ra dấu xác nhận đã xong bài."], "214": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Ló lên cuối trang và vẫy từ bên thấp."], "215": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Đưa quà về phía bạn rồi giữ tay chờ nhận."], "216": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Mở tay trái rồi tay phải đón hai rương."], "217": ["Thầy Sơn — trầm tĩnh, gợi mở. Đếm sao bằng mắt, gật chốt ở ngôi cuối."], "218": ["Minh — tỉ mỉ, thích thử nghiệm. Ra hiệu hai lần để nhóm cùng đếm.", "Khoa — hào hứng, bộc trực. Ngả vai lắng nghe Minh rồi nhìn sang San.", "Lam — điềm tĩnh, hơi tinh quái. Im lặng nghe nhóm trao đổi rồi hạ cằm."], "220": ["Thầy Sơn — trầm tĩnh, gợi mở. Nghiêng tai nghe, giữ sách sát ngực."], "221": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Ra hiệu bắt đầu rồi nhìn lần lượt về phía các bạn.", "Tí — hiếu kỳ, hấp tấp. Nhìn qua kính về phía bạn kế bên để bắt đầu.", "Minh — tỉ mỉ, thích thử nghiệm. So hướng hai bên trước khi bắt đầu.", "Nam — kiên nhẫn, nhẹ nhàng. Hướng mẫu về phía các bạn bên trái.", "Vy — tự tin, tinh nghịch. Nhìn dọc hàng bạn rồi đưa ống vào giữa."], "222": ["Nam — kiên nhẫn, nhẹ nhàng. Giữ mẫu sát người đến khi vết nứt liền lại."], "223": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Nghe nốt lạc, giơ vây lấy đà, đánh phách, cúi chào. Dùng bảng riêng trong bot.cjs."], "224": ["Tí — hiếu kỳ, hấp tấp. Rà kính sang bên, khựng lại rồi nhấc một chân khi tìm ra đáp án."], "225": ["Lam — điềm tĩnh, hơi tinh quái. Ngẩng cằm nhìn chuỗi điểm rồi gõ chân đáp Bọt.", "Bọt — nảy, lanh lợi, giàu nhịp điệu. Đợi Lam gật, nghiêng bình rồi đưa tay trái lên chúc mừng."], "226": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Chụm hai tay thấp rồi bật một tay thắp lửa."], "227": ["Bọt — nảy, lanh lợi, giàu nhịp điệu. Thu tay khi xoay, mở rộng hai cánh muộn khi phượng hoàng hiện lên."], "228": ["Thầy Sơn — trầm tĩnh, gợi mở. Hướng mép sách về thẻ vừa mở."], "229": ["Lam — điềm tĩnh, hơi tinh quái. Từ từ nâng vai khoe bộ huy hiệu, cười kín đáo."]}, picks10=[181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,201,202,223];
const changed10=a=>a.group===2&&!!notes10[a.id];
for(let a of clips)if(changed10(a))a.ver='3.8 · Thử 10';
let old10,loading10,compare10=false;
function oldPlayer10(){
 if(!loading10)loading10=new Promise((resolve,reject)=>{
  const now=window.BubbleLab,s=document.createElement('script');s.src='cast09.js';
  s.onload=()=>{old10=window.BubbleLab;window.BubbleLab=now;old10.ready.then(resolve,reject)};
  s.onerror=reject;document.head.append(s)
 }).catch(e=>{loading10=null;throw e});
 return loading10
}
function label10(){
 $('compare10').hidden=!changed10(c);
 $('compare10').textContent=compare10?'So với bản gốc':'So với bản 09';
 $('left10').textContent=compare10?'Bản 09':'Bản gốc';
 $('refName').textContent=compare10?c.title:r.title;
 $('sync').disabled=compare10||!ready;$('step').disabled=compare10;
 $('status').hidden=compare10;
}
function setup10(){
 compare10=compare10&&changed10(c);label10();
 $('feedback').value='';$('feedback').hidden=true;
 $('note10').textContent=changed10(c)?notes10[c.id].join('   ·   '):'Giữ nguyên phiên bản này để đối chiếu.';
}
$('compare10').onclick=async()=>{
 if(!ready)return;
 let key=c.key,frame=rows[idx][1],run=playing;playing=false;controls();
 try{if(!compare10)await oldPlayer10()}catch(e){$('note10').textContent='Chưa mở được bản 09. Thầy thử tải lại trang.';return}
 if(c.key!==key||!ready)return;
 compare10=!compare10;timeline();seek(rows.findIndex(f=>f[1]===frame),run);label10()
};
$('copy10').onclick=async()=>{
 if(!ready)return;seek(idx);let i=rows[idx][1],ms=c.frames[i][0],u=new URL(location.href);
 u.hash=c.key+'@'+ms;
 let msg=c.title+' · '+c.key+' · '+c.ver+' · hình '+(i+1)+' · '+ms+' ms'+(u.protocol==='https:'?' '+u.href:'');
 $('feedback').hidden=false;$('feedback').value=msg;
 try{await navigator.clipboard.writeText(msg);$('copy10').textContent='Đã chép mốc'}catch(e){$('feedback').select()}
};
window.addEventListener('hashchange',()=>{let [k,ms]=location.hash.slice(1).split('@'),a=clips.find(x=>x.key===k);if(a)openMark10(a,ms)});
async function openMark10(a,ms){await choose(a,ms==null&&playing);if(ms!=null&&ready&&c===a){seek(Math.max(0,rows.findLastIndex(f=>f[0]<=Number(ms))));history.replaceState(null,'','#'+c.key+'@'+ms)}}

function timeline(){
 if(compare10){total=c.ms;rows=c.frames.map((f,i)=>[f[0],i,0]);$('seek').max=rows.length-1;return}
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
function show(){$('copy10').textContent='Chép mốc góp ý';$('feedback').hidden=true;
 if(!ready)return
 let id=++paint,[ms,i,k]=rows[idx]
 Promise.all([image(r,k),image(c,i)]).then(([a,b])=>{
  if(id!==paint)return
  if(compare10)old10.draw($('ref'),c.id,c.frames[i][0]);else put('ref',r,a);put('san',c,b);$('load').hidden=true
  $('blank').hidden=!r.blank.includes(k);$('blank').textContent='Khung gốc trong suốt'
  $('rf').textContent='Hình '+(k+1)+' / '+r.frames.length;$('sf').textContent='Hình '+(i+1)+' / '+c.frames.length
  $('rt').textContent=sec(r.frames[k][0])+' / '+sec(r.ms);$('st').textContent=sec(c.frames[i][0])+' / '+sec(c.ms)
  if(compare10){$('blank').hidden=true;$('rf').textContent=$('sf').textContent;$('rt').textContent=$('st').textContent} $('seek').value=idx
 }).catch(()=>{if(id===paint)stopError()})
 for(let j=1;j<=12;j++){let [,u,v]=rows[(idx+j)%rows.length];image(c,u).catch(()=>{});image(r,v).catch(()=>{})}
}
async function choose(a,run=true){
 let ticket=++version;history.replaceState(null,"","#"+a.key);$("compare09").href="ban09.html#"+a.key;paint++;ready=false;playing=run;c=a;r=refs[a.id];last=t=idx=0;controls()
 if(!visible.includes(a)){ $('cast').value=a.cast[0];options() }
 $('who').textContent=a.cast.length===1?names[a.cast[0]]:'Cả nhóm'
 $('scene').value=a.key;$('refName').textContent=r.title;$('sanName').textContent=a.title+' · '+a.ver
 for(let b of $('quick').children)b.setAttribute('aria-pressed',b.dataset.key===a.key)
 for(let id of ['rf','sf','rt','st'])$(id).textContent=''
 for(let id of ['ref','san'])$(id).getContext('2d').clearRect(0,0,1000,1000)
 $('blank').hidden=true;$('load').hidden=false;$('load').textContent='Đang tải hình cho lần xem đầu…';setup10();timeline()
 try{
  await Promise.all([fetchSet(a),fetchSet(r)])
  if(ticket!==version)return
  trim([c,r])
  ready=true;controls();label10();show()
 }catch(e){if(ticket===version)stopError()}
}
function seek(j,run=false){
 if(!ready)return
 idx=Math.min(rows.length-1,Math.max(0,j));t=rows[idx][0];playing=run;last=0;controls();show()
}
function step(d){
 if(!ready)return
 if(compare10||$('step').value==='all')return seek(idx+d)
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
  if(a.group!==2||picks10.includes(a.id)&&key!=='*'){let b=document.createElement('button');b.textContent=a.title;b.dataset.key=a.key;b.onclick=()=>choose(a);$('quick').append(b)}
 }
 visible=Array.from($('scene').options,o=>clips.find(a=>a.key===o.value))
 $('count').textContent=visible.length+' lựa chọn trong danh sách này'
}
$('cast').onchange=()=>{options();choose(visible.find(a=>a.group!==2&&a.cast[0]==='San'||a.group===2&&picks10.includes(a.id)&&a.id!==223)||visible[0])}
let initial=clips.find(a=>a.key===location.hash.slice(1).split("@")[0])||clips.find(a=>a.key==="v38-181")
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
openMark10(initial,location.hash.split("@")[1]);requestAnimationFrame(tick)
