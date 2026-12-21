const KEY="toeic5_v2",$=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const norm=s=>[...s].map(c=>(c==="’"||c==="‘"?"'":c).normalize("NFD")[0].toLowerCase()).join("");
const ROLE={subject:"var(--subject)",verb:"var(--verb)",object:"var(--object)",adverb:"var(--adverb)",modifier:"var(--adverb)"};
const rc=r=>ROLE[r]||"var(--other)";
let extra=[],prog={},i=0,S={auto:false,audio:false};
const save=()=>{};
let QS=[];const all=()=>QS;

function load(){
  clearTimeout(S.timer);
  const list=all();i=Math.max(0,Math.min(i,list.length-1));const q=list[i],ex=q.explanation||{};
  const text=q.question,tokens=[],re=/(_{2,}|-{3,})|([\p{L}\p{M}\d]+(?:['’-][\p{L}\p{M}\d]+)*)|(\s+)|([^\s])/gu;let m;
  while(m=re.exec(text))tokens.push({s:m.index,e:m.index+m[0].length,t:m[1]?"blank":m[2]?"word":m[3]?"space":"punct"});
  const rng=(s,e)=>{const r=tokens.map((t,k)=>k).filter(k=>tokens[k].t!=="space"&&tokens[k].s<e&&tokens[k].e>s);return r.length?[r[0],r[r.length-1]]:null};
  const nt=norm(text),cw=(ex.answer_reasoning||{}).correct_word||q.options[q.answer],bi=tokens.findIndex(t=>t.t==="blank"),segs=[];
  ((ex.sentence_structure||{}).segments||[]).forEach(g=>{
    let r=null,blank=false;
    if(bi>=0&&norm(g.text)===norm(cw)){r=[bi,bi];blank=true}
    else{const k=nt.indexOf(norm(g.text));if(k>=0)r=rng(k,k+g.text.length)}
    if(r&&!segs.some(s=>r[0]<=s.b&&r[1]>=s.a&&!(blank&&s.a<=r[0]&&s.b>=r[1])&&!(s.blank&&r[0]<=s.a&&r[1]>=s.b)))segs.push({id:g.id,g,a:r[0],b:r[1],blank,role:g.role});
  });
  segs.sort((x,y)=>x.a-y.a||y.b-x.b);
  const voc=ex.vocabulary||[],vr=voc.map(v=>{const k=nt.indexOf(norm(v.word));return k<0?null:rng(k,k+v.word.length)});
  S={...S,akey:"",q,ex,tokens,segs,voc,vr,bi,cw,phase:"pick",steps:[],step:0,ok:false,tries:0,msg:"",rev:new Set(),seen:new Set(),bad:new Set(),filled:false,banner:false};
}
const rank=r=>{const k=["subject","verb","object"].indexOf(r);return k<0?9:k};
function buildSteps(){
  const {q,segs,voc,vr}=S,ow=Object.values(q.options).map(norm),st=[];
  voc.map((v,vi)=>({k:"vocab",v,vi,r:vr[vi]})).filter(x=>x.r&&!ow.includes(norm(x.v.word))).sort((a,b)=>a.r[0]-b.r[0]).forEach(x=>st.push(x));
  segs.filter(s=>!s.blank).sort((a,b)=>rank(a.role)-rank(b.role)).forEach(s=>st.push({k:"seg",seg:s}));
  {const ba=S.ex.blank_analysis||{};if(S.bi>=0&&((ba.checks&&ba.checks.length)||ba.required_type))st.push({k:"blank"})}
  st.push({k:"opts"},{k:"choose"},{k:"trans"});return st;
}
const cur=()=>S.steps[S.step];
const interactive=()=>{const c=cur();if(S.phase!=="lesson"||!c)return false;if(c.k==="blank")return !S.sOk;return(c.k==="seg"||c.k==="choose"||c.k==="opts")&&!S.ok};
function askText(s){
  const vb=S.segs.find(x=>x.role==="verb");
  if(s.role==="subject")return"Ai / cái gì thực hiện hành động?";
  if(s.role==="verb")return"Hành động là gì?";
  if(s.role==="object"&&vb)return`Đối tượng của hành động “${vb.g.meaning.toLowerCase()}” là gì?`;
  return s.g.label||s.role;
}
function pos(o){
  if(o&&o.pos)return o.pos;const w=(o&&o.word||"").toLowerCase();
  if(/ly$/.test(w))return"trạng từ (đuôi -ly)";
  const n=w.match(/(ness|tion|sion|ment|ity|ance|ence|ship)$/);if(n)return`danh từ (đuôi -${n[1]})`;
  const a=w.match(/(ful|ous|ive|able|ible|al|ic)$/);if(a)return`tính từ (đuôi -${a[1]})`;
  if(/ing$/.test(w))return"V-ing (đuôi -ing)";if(/ed$/.test(w))return"V-ed (đuôi -ed)";return"";
}
function paint(){
  const q=S.q,list=all(),n=Object.keys(prog).length;
  $("#score").textContent=`Đúng ngay lần đầu ${Object.values(prog).filter(x=>x.ok).length}/${n} câu`;
  const pv=$("#prev"),nx=$("#next");if(pv)pv.disabled=i===0;if(nx)nx.disabled=i===list.length-1;
  $("#meta").textContent=`Đề ${q.test_id} · Câu ${q.rawId} (${i+1}/${list.length})`+(asArr(q.type).length?" · "+asArr(q.type).map(t=>TYPE_VI[t]||t).join(", "):"");
  $("#auto").textContent="Tự chạy: "+(S.auto?"Bật":"Tắt");$("#auto").classList.toggle("on",S.auto);
  paintSent();paintVi();paintOpts();paintQ();paintFoot();paintBox();$("#back").hidden=!(S.phase==="lesson"&&S.step>0);audioAuto();
}
function paintSent(){
  const {tokens,segs,q}=S,c=cur(),L=S.phase==="lesson",h0={};let h="";
  const op={},cl={};segs.forEach(s=>{(op[s.a]=op[s.a]||[]).push(s);(cl[s.b]=cl[s.b]||[]).push(s)});
  const vr=c&&c.k==="vocab"?c.r:null,seenR=[...S.seen].map(vi=>S.vr[vi]).filter(Boolean);
  S.vn=false;const gl={},ge={};[...S.seen,...(c&&c.k==="vocab"?[c.vi]:[])].forEach(vi=>{const r=S.vr[vi];if(r&&!gl[r[0]]&&!ge[r[1]]){const g={v:S.voc[vi],cur:!!(c&&c.k==="vocab"&&c.vi===vi)};gl[r[0]]=g;ge[r[1]]=g}});
  tokens.forEach((t,k)=>{
    (op[k]||[]).forEach(s=>{const ask=L&&c.k==="seg"&&!S.ok&&c.seg.id!==undefined&&!s.blank;
      h+=`<span class="sg${S.rev.has(s.id)?" rev":""}${ask?" ask":""}" data-seg="${esc(s.id)}" style="--c:${rc(s.role)}">${s.id==="blank"?"":`<b class="lab">${esc(s.g.label||s.role)}</b>`}`});
    if(gl[k])h+=`<span class="vg${gl[k].cur?" cur":""}"><span class="vn">${esc(gl[k].v.meaning)}${gl[k].v.word_form?`<span class="wf"> · ${esc(gl[k].v.word_form)}</span>`:""}</span><i class="vbk"></i><span class="vb">`;
    const txt=esc(q.question.slice(t.s,t.e));
    if(t.t==="space"||t.t==="punct")h+=txt;
    else if(t.t==="blank"){const w=S.filled||S.phase==="right"?S.cw:"";
      h+=`<span class="tk blank${w?" ok":""}${L&&c.k==="blank"?" cur":""}">${w?esc(w):"&nbsp;"}</span>`}
    else{const cu=vr&&k>=vr[0]&&k<=vr[1],se=seenR.some(r=>k>=r[0]&&k<=r[1]);
      h+=`<span class="tk${cu?" cur":se?" seen":""}" data-t="${k}">${txt}</span>`}
    if(ge[k]){h+="</span></span>";if(ge[k].cur){h+='<button class="pri vnext">Next ▸</button>';S.vn=true}}
    (cl[k]||[]).forEach(()=>h+="</span>");
  });
  $("#sent").innerHTML=h;$("#sent").classList.toggle("kw",!(c&&c.k==="vocab"));
}
function paintVi(){
  const el=$("#vi"),c=cur(),show=S.phase==="lesson"&&c.k==="trans";el.hidden=!show;if(!show)return;
  const tr=(S.ex.sentence_translation||{}).full||"",nt=norm(tr),rs=[];
  S.segs.forEach(s=>{
    const m=s.g.meaning||"";if(!m)return;let k=nt.indexOf(norm(m)),len=m.length;
    if(k<0&&/-{3,}/.test(m)){ /* meaning của cụm chứa chỗ trống: đoạn "-------" khớp với từ đã điền trong bản dịch */
      const re=new RegExp(norm(m).split(/-{3,}/).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("[^.,;]{1,40}?"));
      const mm=re.exec(nt);if(mm){k=mm.index;len=mm[0].length}
    }
    if(k>=0&&!rs.some(r=>k<r.e&&k+len>r.s))rs.push({s:k,e:k+len,c:rc(s.role)});
  });
  rs.sort((a,b)=>a.s-b.s);let h="",p=0;
  rs.forEach(r=>{h+=esc(tr.slice(p,r.s))+`<span style="--c:${r.c}">${esc(tr.slice(r.s,r.e))}</span>`;p=r.e});
  el.innerHTML=h+esc(tr.slice(p));
}
function paintOpts(){
  const q=S.q,c=cur(),L=S.phase==="lesson",showD=L&&((c.k==="opts"&&S.ok)||c.k==="choose"||c.k==="trans");
  const can=S.phase==="pick"||(L&&c.k==="choose"&&!S.ok);
  $("#opts").innerHTML=Object.entries(q.options).map(([k,v])=>{
    const oa=(S.ex.option_analysis||[]).find(o=>o.option===k);let cl="opt";
    
    return `<button class="${cl}" data-opt="${k}" ${can?"":"disabled"}><span class="bub">${k}</span><span>${esc(v)}${showD&&oa?`<span class="d">${esc(oa.meaning)}${pos(oa.word?oa:{word:v})?" · "+esc(pos({word:v,pos:oa.pos})):""}</span>`:""}</span></button>`}).join("");
}
function paintBox(){
  const c=cur(),L=S.phase==="lesson",N=S.steps.length;let h="",ctl="";
  if(S.phase==="pick")h=i>0?"":`<div class="big"><b>Đọc câu bên dưới và chọn đáp án đúng cho chỗ trống.</b></div><div class="mute">Nếu chọn sai, bạn sẽ được hướng dẫn phân tích từng bước.</div>`;
  else if(S.phase==="right")h=`<div class="big"><b>Bạn có cần giải thích không?</b></div><div class="row" style="margin-top:8px"><button class="pri" id="yes">Có, giải thích</button><button id="no">Không, câu tiếp</button></div>`;
  else{
    h+=stagesHTML();
    if(c.k==="vocab"){const vs=S.steps.filter(x=>x.k==="vocab");h+=`<div class="big">Từ vựng ${vs.indexOf(c)+1}/${vs.length}: nghĩa hiện ngay phía trên từ đang tô vàng trong câu.</div>`}
    else if(c.k==="seg")h+=`<div class="big"><b>${esc(askText(c.seg))}</b></div>`+(S.ok?`<div style="margin-top:6px"><b>${esc(c.seg.g.text)}</b> = ${esc(c.seg.g.meaning)}. ${esc(c.seg.g.description||"")}</div>`:`<div class="mute">Bấm vào phần trả lời trong câu ở bên dưới.${S.tries>=2?" Gợi ý: "+esc(c.seg.g.description||""):""}</div>${S.msg?`<div>${esc(S.msg)}</div>`:""}`);
    else if(c.k==="blank"){h+=""}else if(c.k==="x"){const b=S.segs.find(s=>s.blank).g,ba=S.ex.blank_analysis||{};
      h+=`<div class="big">Chỗ trống trả lời câu hỏi: <b>“${esc(b.label||"")}”</b></div><div>${esc(b.description||"")}</div>${(ba.reasoning||[]).length?`<ul>${ba.reasoning.map(r=>`<li>${esc(r)}</li>`).join("")}</ul>`:""}${ba.required_type?`<div style="margin-top:6px">Vậy cần một <b>${esc(ba.required_type_vi||ba.required_type)}</b>. ${esc(ba.required_type_explanation||"")}</div>`:""}`}
    else if(c.k==="opts")h+=`<div class="big">So sánh nghĩa và từ loại (đoán theo đuôi từ) của 4 lựa chọn bên dưới.</div>`;
    else if(c.k==="choose")h+=`<div class="big"><b>Theo bạn nên chọn đáp án nào?</b></div>${S.ok?`<div class="good">Đúng rồi!</div>`:`<div class="mute">Bấm một đáp án.</div>`}${S.msg?`<div>${esc(S.msg)}</div>`:""}`;
    else h+="";
    if(c.k!=="trans")ctl=`<div class="row" style="margin-top:10px"><span class="mute">Bước ${S.step+1}/${N}</span><button class="pri" id="nx">${interactive()?"Xem đáp án":"Next"}</button></div>`;
  }
  $("#box").innerHTML=h+ctl;$("#box").hidden=!!((S.phase==="lesson"&&(S.vn||S.qshow||c.k==="trans"))||(S.phase==="pick"&&i>0));
}
const TIPS={noun:"Danh từ là tên của người, vật, sự việc (manager, résumé…). Chỗ trống này không phải tên gọi của ai hay cái gì.",verb:"Động từ chỉ hành động. Câu đã có động từ chính rồi, thêm một động từ nữa sẽ thừa.",adjective:"Tính từ dùng để mô tả người hoặc vật. Ở đây từ cần điền mô tả hành động, không mô tả người hay vật.",adverb:"Trạng từ nói hành động được làm như thế nào (nhiều từ có đuôi -ly)."};
const ROLEVI={subject:"Chủ ngữ",verb:"Động từ",object:"Tân ngữ"};
const BLANKQ="Cần chọn loại từ nào để điền vào chỗ trống màu vàng?";
function blankStages(){const r=blankStagesRaw(),ba=S.ex.blank_analysis||{};if(ba.checks&&ba.checks.length){const fm=(r.find(x=>x.fm)||{}).fm;return[{...r[0],fm,last:true}]}return[{...r[r.length-1]}]}
function blankStagesRaw(){
  const ba=S.ex.blank_analysis||{};
  if(ba.checks&&ba.checks.length)return ba.checks.map((c,n,ar)=>({q:c.q,ch:c.choices,a:c.answer,why:c.why,tips:c.hints,fm:c.formula,last:c.last||n===ar.length-1,tv:ba.required_type_vi||ba.required_type}));
  const bs=(S.segs.find(s=>s.blank)||{g:{}}).g,rt=(ba.required_type||"").toLowerCase();
  const labs=[...new Set(S.segs.map(s=>s.g.label||s.role))],ty=[["noun","Danh từ"],["verb","Động từ"],["adjective","Tính từ"],["adverb","Trạng từ"]];
  if(!ty.some(x=>x[0]===rt))ty.push([rt,ba.required_type_vi||rt]);
  const need=["noun","verb"].includes(rt);
  return[
   {q:"Thử bỏ chỗ trống đi. Câu còn đủ người làm, việc làm và đối tượng chưa?",ch:["Đã đủ","Còn thiếu"],a:need?1:0,why:need?"Câu còn thiếu một phần chính, nên từ cần điền phải là phần chính đó.":"Câu đã đủ ý rồi. Vậy từ cần điền chỉ là từ thêm vào để nói rõ hơn."},
   {q:"Từ cần điền sẽ trả lời câu hỏi nào?",ch:labs,a:labs.indexOf(bs.label||bs.role),why:bs.description||""},
   {q:bs.label?`Từ trả lời “${bs.label}” thuộc loại từ nào?`:"Chỗ trống cần loại từ nào?",ch:ty.map(x=>x[1]),a:ty.findIndex(x=>x[0]===rt),why:ba.required_type_explanation||"",tips:ty.map(x=>TIPS[x[0]]||""),last:true,tv:ba.required_type_vi||rt}
  ];
}
function stageOk(){S.sOk=true;S.sm="";const st=blankStages()[S.bs];const bsg=S.segs.find(s=>s.blank);if(st.last&&bsg)S.rev.add(bsg.id)}
function pickStage(k){
  const st=blankStages()[S.bs];if(S.sOk)return;
  if(k===st.a)stageOk();else S.sm=st.tips&&st.tips[k]?"Chưa đúng. "+st.tips[k]:"Chưa đúng, đọc lại câu hỏi rồi thử lại.";
  paint();sched();
}
function fmla(st){const B=S.segs.find(s=>s.blank);if(st.fm)return esc(st.fm);return S.segs.filter(s=>s.blank||!(s.a<=B.a&&s.b>=B.b)).map(s=>s.blank?`<b>[${esc(st.tv||"?")}]</b>`:esc(ROLEVI[s.role]||s.g.label||s.role)).join(" + ")}
function adv(){const c=cur();if(c.k==="blank"&&S.bs<blankStages().length-1){S.bs++;S.sOk=false;S.sm="";paint();sched()}else go(S.step+1)}
function blankHTML(){
  const all_=blankStages(),st=all_[S.bs],mt=S.ex.memory_tip;
  let h=`<div class="mute">Tìm loại từ cho chỗ trống · câu hỏi ${S.bs+1}/${all_.length}</div><div class="big"><b>${esc(st.q)}</b></div><div class="row" style="margin:8px 0">${st.ch.map((c,k)=>`<button data-bc="${k}"${S.sOk?" disabled":""}${S.sOk&&k===st.a?' class="on"':""}>${esc(c)}</button>`).join("")}</div>`;
  if(S.sOk){h+=`<div class="good">Đúng rồi!</div><div>${esc(st.why)}</div>`;
    if(st.last)h+=`<div style="margin-top:6px">Công thức của câu: ${fmla(st)}</div>${mt&&mt.example?`<div class="mute">Ví dụ: ${esc(mt.example)}</div>`:""}`}
  else if(S.sm)h+=`<div>${esc(S.sm)}</div>`;
  return h;
}
function startLesson(){S.phase="lesson";S.step=-1;S.steps=buildSteps();S.rev=new Set();S.seen=new Set();S.filled=false;go(0)}
function go(n,back){
  clearTimeout(S.timer);
  S.step=n;S.ok=false;S.tries=0;S.msg="";S.bs=0;S.sOk=false;S.sm="";
  S.seen=new Set(S.steps.slice(0,n).filter(x=>x.k==="vocab").map(x=>x.vi));const c=cur();if(c.k==="trans")S.filled=true;if(back){S.ok=true;S.sOk=true;S.filled=c.k==="choose"||c.k==="trans"}
  paint();sched();
}
function reveal(){const c=cur();if(c.k==="blank")stageOk();else S.ok=true;if(c.k==="seg")S.rev.add(c.seg.id);if(c.k==="choose")S.filled=true;paint();sched()}
function sched(){
  clearTimeout(S.timer);if(!S.auto||S.phase!=="lesson"||cur().k==="trans")return;
  S.timer=setTimeout(()=>waitSpeech(()=>interactive()?reveal():adv()),interactive()?5000:3200);
}
$("#sent").onclick=e=>{
  if(e.target.closest(".vnext")){go(S.step+1);return}
  const tk=e.target.closest(".tk"),c=cur();if(!tk||tk.classList.contains("blank")||S.phase!=="lesson"||c.k!=="seg"||S.ok)return;
  const sg=tk.closest(".sg");if(!sg)return;
  if(sg.dataset.seg===c.seg.id){S.ok=true;S.rev.add(c.seg.id);paint();sched()}
  else{S.tries++;S.msg="Chưa đúng, thử phần khác nhé.";paint()}
};
$("#opts").onclick=e=>{
  const b=e.target.closest("[data-opt]");if(!b)return;const k=b.dataset.opt,q=S.q;
  if(S.phase==="pick"){
    prog[q.id]={ok:k===q.answer};save();
    if(k===q.answer){S.phase="right";S.ok=true;S.locked=true;paint();showCongrats()}else{S.bad.add(k);S.locked=true;paint();showBoom()}
  }else if(cur().k==="choose"){
    if(k===q.answer)reveal();
    else{S.bad.add(k);const oa=(S.ex.option_analysis||[]).find(o=>o.option===k);S.msg="Chưa đúng. "+(oa?oa.reason:"Hãy xem lại loại từ cần điền.");paint()}
  }
};
$("#box").onclick=e=>{
  const bc=e.target.closest("[data-bc]");if(bc){pickStage(+bc.dataset.bc);return}const id=e.target.id;if(!id)return;
  if(id==="yes"){S.bad=new Set();S.ok=false;startLesson()}
  else if(id==="no"||id==="nq"){if(i<all().length-1){i++;load();paint();scrollTo(0,0)}else{finish()}}
  else if(id==="again"){S.bad=new Set();S.banner=false;startLesson()}
  else if(id==="nx")interactive()?reveal():adv();
};
$("#auto").onclick=()=>{S.auto=!S.auto;paint();sched()};
const nav=d=>{i+=d;load();paint();scrollTo(0,0)};
if($("#prev"))$("#prev").onclick=()=>nav(-1);if($("#next"))$("#next").onclick=()=>nav(1);
$("#reset").onclick=()=>{const b=$("#reset");if(!b.dataset.c){b.dataset.c=1;b.textContent="Bấm lần nữa để xác nhận";setTimeout(()=>{delete b.dataset.c;b.textContent="Làm lại từ đầu"},3000);return}
  prog={};i=0;save();delete b.dataset.c;b.textContent="Làm lại từ đầu";load();paint()};
const ST={vocab:"Từ vựng",seg:"Tách câu",blank:"Chỗ trống",opts:"So sánh",choose:"Chọn lại",trans:"Dịch"};
function stagesHTML(){
  const order=[],c=cur();S.steps.forEach(s=>{if(!order.includes(s.k))order.push(s.k)});
  return `<div class="stages">${order.map((k,n)=>`<span class="stg${k===c.k?" on":""}">${n+1}. ${ST[k]}</span>`).join("")}</div>`;
}
const SEGTITLE={subject:"Xác định chủ ngữ",verb:"Xác định động từ chính",object:"Xác định tân ngữ"};
function paintQ(){
  const el=$("#qbox"),c=cur(),on=S.phase==="lesson"&&!!c&&(c.k==="seg"||c.k==="blank"||c.k==="opts"||c.k==="choose");
  S.qshow=on;el.hidden=!on;if(!on)return;
  if(c.k==="blank"){el.innerHTML=blankQ();return}
  if(c.k==="opts"){el.innerHTML=optsQ();return}
  if(c.k==="choose"){el.innerHTML=chooseQ();return}
  const s=c.seg;
  let h=S.ok?"":`<div class="qt">${esc(SEGTITLE[s.role]||"Xác định thành phần khác trong câu")}</div><div class="qq">Chọn trong câu phần thể hiện “${esc(askText(s))}”</div>`;
  if(S.ok)h+=`<div class="qa"><b>${esc(s.g.text)}</b> = ${esc(s.g.meaning)}. ${esc(s.g.description||"")}</div><button class="pri" id="qnext">Next ▸</button>`;
  else{
    if(S.msg)h+=`<div class="qa">${esc(S.msg)}</div>`;
    if(S.tries>=2)h+=`<div class="qa">Gợi ý: ${esc(s.g.description||"")}</div>`;
  }
  el.innerHTML=h;
}
function chooseQ(){
  if(S.ok)return `<div class="qa good">Đúng rồi!</div><div class="qa">Đáp án là <b>${esc(S.q.answer)} – ${esc(S.q.options[S.q.answer])}</b>.</div><button class="pri" id="qnext">Next ▸</button>`;
  return `<div class="qt">Chọn lại</div><div class="qq">Theo bạn, nên chọn đáp án nào?</div>${S.msg?`<div class="qa">${esc(S.msg)}</div>`:""}`;
}
function paintFoot(){
  const c=cur(),L=S.phase==="lesson"&&!!c,el=$("#foot");let h="";
  if(L&&c.k==="trans")h='<div class="row"><button class="pri" id="nq">Câu tiếp</button><button id="again">Xem lại giải thích</button></div>';
  else if(L&&c.k==="opts")h=S.ok?'<button class="pri" id="qnext">Next ▸</button>':'<div class="foot-q">Bạn đã xác định xong phần này chưa?</div><button class="pri" id="qreveal">Cùng xem kết quả nhé!</button>';
  el.hidden=!h;el.innerHTML=h;
}
function optsQ(){
  if(!S.ok)return `<div class="qt">So sánh các lựa chọn</div><div class="qq">Hãy so sánh nghĩa và từ loại của 4 phương án bên dưới.</div>`;
  return `<div class="qa">Nghĩa và từ loại đã hiện ngay dưới mỗi đáp án.</div>`;
}
function blankQ(){
  const st=blankStages()[0];
  let h=`<div class="qt">Phân tích chỗ trống</div><div class="qq">${esc(st.q)}</div><div class="row" style="margin-top:10px">${st.ch.map((c,k)=>`<button data-bc="${k}"${S.sOk?" disabled":""}${S.sOk&&k===st.a?' class="on"':""}>${esc(c)}</button>`).join("")}</div>`;
  if(S.sOk){
    h+=`<div class="qa good">Đúng rồi!</div><div class="qa">${esc(st.why||"")}</div>`;
    if(st.fm)h+=`<div class="qa">Công thức của câu: <b>${esc(st.fm)}</b></div>`;
    h+=`<button class="pri" id="qnext">Next ▸</button>`;
  }else if(S.sm)h+=`<div class="qa">${esc(S.sm)}</div>`;
  return h;
}
$("#qbox").onclick=e=>{const bc=e.target.closest("[data-bc]");if(bc){pickStage(+bc.dataset.bc);return}if(e.target.id==="qreveal"){S.ok=true;paint();sched();return}if(e.target.id==="qnext")go(S.step+1)};
/* ===== Âm thanh (TTS) ===== */
const clean=t=>String(t||"").replace(/-{3,}|_{2,}/g," blank ").replace(/[\[\]*→+=]/g," ").replace(/\s+/g," ").trim();
function splitLang(t){ /* văn bản tiếng Việt, đoạn tiếng Anh nằm trong “ ” sẽ đọc bằng giọng Anh */
  const out=[],re=/[“"]([^“”"]+)[”"]/g;let p=0,m;
  while(m=re.exec(t)){
    const en=/^[\x20-\x7E’‘]+$/.test(m[1])&&/[A-Za-z]/.test(m[1])&&!/\?/.test(m[1]);
    if(m.index>p)out.push({t:t.slice(p,m.index),l:"vi"});
    out.push({t:m[1],l:en?"en":"vi"});p=m.index+m[0].length;
  }
  if(p<t.length)out.push({t:t.slice(p),l:"vi"});return out;
}
const VI=t=>splitLang(clean(String(t||"").replace(/-{3,}|_{2,}/g," chỗ trống "))),EN=t=>[{t:clean(t),l:"en"}];
function sayParts(parts){
  TTS.speak(parts);
  const n=$("#anote");if(n){const miss=TTS.supported&&!TTS.hasVi();n.hidden=!(S.audio&&(miss||!TTS.supported));
    n.textContent=!TTS.supported?"Trình duyệt này không hỗ trợ đọc văn bản.":"Thiết bị chưa có giọng tiếng Việt, chỉ đọc phần tiếng Anh. Hãy cài giọng Vietnamese trong cài đặt hệ thống."}
}
function buildSpeech(){
  const q=S.q,c=cur(),p=[];
  if(S.phase==="pick"){
    if(i===0)p.push(...VI("Đọc câu và chọn đáp án đúng cho chỗ trống. Nếu chọn sai, bạn sẽ được hướng dẫn từng bước."));
    p.push(...EN(q.question));Object.entries(q.options).forEach(([k,v])=>p.push(...EN(k+". "+v)));return p;
  }
  if(S.phase!=="lesson"||!c)return p;
  if(c.k==="vocab")p.push(...EN(c.v.word),...VI(c.v.meaning+(c.v.word_form?". "+c.v.word_form:"")));
  else if(c.k==="seg"){
    if(S.ok)p.push(...EN(c.seg.g.text),...VI(c.seg.g.meaning+". "+(c.seg.g.description||"")));
    else if(S.tries>0)p.push(...VI((S.msg||"")+" "+(S.tries>=2?"Gợi ý: "+(c.seg.g.description||""):"")));
    else p.push(...VI((SEGTITLE[c.seg.role]||"Xác định thành phần khác trong câu")+". Chọn trong câu phần thể hiện: "+askText(c.seg)));
  }else if(c.k==="blank"){const st=blankStages()[0];
    p.push(...VI(S.sOk?"Đúng rồi! "+(st.why||""):S.sm||st.q));
  }else if(c.k==="opts"){
    if(!S.ok)p.push(...VI("Hãy so sánh nghĩa và từ loại của 4 phương án."));
    else Object.entries(q.options).forEach(([k,v])=>{const oa=(S.ex.option_analysis||[]).find(o=>o.option===k);
      p.push(...EN(v),...VI(oa?oa.meaning+". "+pos({word:v,pos:oa.pos}):""))});
  }else if(c.k==="choose"){
    if(S.ok)p.push(...VI("Đúng rồi! Đáp án là"),...EN(q.answer+". "+q.options[q.answer]));
    else p.push(...VI(S.msg||"Theo bạn, nên chọn đáp án nào?"));
  }else if(c.k==="trans")p.push(...VI((S.ex.sentence_translation||{}).full||""));
  return p;
}
function audioAuto(){
  if(!S.audio)return;
  const k=[S.q.id,S.phase,S.step,S.ok,S.sOk,S.tries,S.msg,S.sm].join("|");
  if(k===S.akey)return;S.akey=k;sayParts(buildSpeech());
}
function waitSpeech(fn){if(S.audio&&TTS.busy())S.timer=setTimeout(()=>waitSpeech(fn),400);else fn()}
$("#back").onclick=()=>{if(S.phase==="lesson"&&S.step>0)go(S.step-1,true)};
$("#audio").onclick=()=>{
  S.audio=!S.audio;const b=$("#audio");b.textContent="Âm thanh: "+(S.audio?"Bật":"Tắt");b.classList.toggle("on",S.audio);
  if(S.audio){SFX.preload([DIALOG_AUDIO.wrong,DIALOG_AUDIO.correct]);S.akey="";audioAuto()}else{TTS.stop();$("#anote").hidden=true}
};
/* File âm thanh cho 2 hộp thoại. Đặt DIALOG_SPEAK_TOO=true nếu muốn đọc thêm lời bằng giọng trình duyệt sau khi file phát xong. */
const DIALOG_AUDIO={wrong:"audio/wrong3.wav",correct:"audio/correct.wav"},DIALOG_SPEAK_TOO=false;
function playDialog(kind,parts){
  const a=SFX.get(DIALOG_AUDIO[kind]);
  SFX.play(DIALOG_AUDIO[kind]).then(()=>{if(DIALOG_SPEAK_TOO)a.onended=()=>sayParts(parts)}).catch(()=>sayParts(parts));
}
function showCongrats(){
  let d=$("#congrats");
  if(!d){
    d=document.createElement("dialog");d.id="congrats";
    d.innerHTML='<div class="confetti" aria-hidden="true"></div><div class="boom-fx" aria-hidden="true">🎉</div><h2>Chúc mừng bạn! Đúng ngay lần đầu luôn.</h2><p>Nhưng lỡ tay đoán mò thì coi như chưa qua — học lại ngay!</p><div class="row" style="justify-content:center"><button class="pri" id="own">Câu này tôi TỰ LÀM!</button><button id="guess">Tôi đoán mò :((</button></div>';
    document.body.appendChild(d);
    d.addEventListener("cancel",e=>e.preventDefault());
    d.querySelector("#own").onclick=()=>{SFX.stop();d.close();S.locked=false;if(i<all().length-1){i++;load();paint();scrollTo(0,0)}else{finish()}};
    d.querySelector("#guess").onclick=()=>{SFX.stop();d.close();prog[S.q.id]={ok:false};save();S.locked=false;S.bad=new Set();S.ok=false;startLesson()};
  }
  const c=d.querySelector(".confetti"),cols=["#ffd84d","#ff6b6b","#4cc9f0","#6bd48a","#b983ff","#ff9f43"];c.innerHTML="";
  for(let n=0;n<48;n++){const s=document.createElement("i");
    s.style.cssText=`left:${Math.random()*100}%;background:${cols[n%cols.length]};animation-delay:${(Math.random()*.8).toFixed(2)}s;animation-duration:${(1.6+Math.random()*1.4).toFixed(2)}s;transform:rotate(${Math.floor(Math.random()*360)}deg)`;c.appendChild(s)}
  d.showModal();d.querySelector("#own").focus();
  if(S.audio)playDialog("correct",[
    {t:"Chúc mừng bạn!",l:"vi",rate:1.15,pitch:1.9},
    {t:"Đúng ngay lần đầu luôn!",l:"vi",rate:1.3,pitch:2},
    {t:"Nhưng lỡ tay đoán mò thì coi như chưa qua.",l:"vi",rate:.9,pitch:.7},
    {t:"Học lại ngay!",l:"vi",rate:1.25,pitch:1.5}
  ]);
}
function showBoom(){
  let d=$("#boom");
  if(!d){
    d=document.createElement("dialog");d.id="boom";
    d.innerHTML='<div class="boom-fx" aria-hidden="true">💥</div><h2>Sai rồi, hãy lấy giấy bút ra học bài này ngay!</h2><p><b>Bạn sẵn sàng chưa?</b></p><button class="pri" id="ready">Sẵn sàng</button>';
    document.body.appendChild(d);
    d.addEventListener("cancel",e=>e.preventDefault());
    d.querySelector("#ready").onclick=()=>{SFX.stop();d.close();S.locked=false;startLesson()};
  }
  d.showModal();d.querySelector("#ready").focus();
  if(S.audio)playDialog("wrong",[
    {t:"Sai rồi!",l:"vi",rate:.7,pitch:.3},
    {t:"Hãy lấy giấy bút ra học bài này ngay!",l:"vi",rate:1.3,pitch:1.6},
    {t:"Bạn sẵn sàng chưa?",l:"vi",rate:.75,pitch:.4}
  ]);
}
function finish(){
  clearTimeout(S.timer);
  const ok=Object.values(prog).filter(x=>x.ok).length,n=all().length,pct=n?Math.round(ok/n*100):0;
  document.querySelector(".sheet").innerHTML=`<h2 style="margin-top:0">Hoàn thành!</h2><p>Đúng ngay lần đầu <b>${ok}/${n}</b> câu (${pct}%).</p><div class="row"><a class="btn pri" href="index.html">Chọn bài khác</a><button onclick="location.reload()">Làm lại phiên này</button></div>`;
}
async function boot(){
  const p=getParams(),cfg=PARTS[p.part];
  if(!cfg||!cfg.ready){$("#box").textContent="Part này chưa có dữ liệu.";return}
  try{QS=selectQuestions(await loadPartData(cfg),p)}
  catch(e){console.error(e);$("#box").textContent=e.message;return}
  if(!QS.length){$("#box").innerHTML='Không có câu hỏi phù hợp. <a href="index.html">Chọn lại</a>';return}
  load();paint();
}
const boxH=$("#box").onclick;
$("#foot").onclick=e=>{const id=e.target.id;if(id==="qreveal"){S.ok=true;paint();sched();return}if(id==="qnext"){go(S.step+1);return}boxH(e)};
boot();
