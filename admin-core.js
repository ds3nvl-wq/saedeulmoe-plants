/* GitHub 저장소 읽기/쓰기 도우미 (토큰은 메모리에만 둔다) */
const GH={owner:"ds3nvl-wq",repo:"saedeulmoe-plants",branch:"main"};
function b64enc(str){const b=new TextEncoder().encode(str);let s="";b.forEach(c=>s+=String.fromCharCode(c));return btoa(s)}
function b64dec(b64){const s=atob(b64.replace(/\s/g,""));const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new TextDecoder().decode(u)}
function ghUrl(path){return `https://api.github.com/repos/${GH.owner}/${GH.repo}/contents/${path.split("/").map(encodeURIComponent).join("/")}`}
async function ghReq(token,url,opt={}){
  const r=await fetch(url,{...opt,headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+token,"Content-Type":"application/json"}});
  if(r.status===401)throw new Error("토큰이 올바르지 않거나 만료되었습니다.");
  if(r.status===403||r.status===404&&opt.method&&opt.method!=="GET")throw new Error("이 저장소에 쓸 권한이 없습니다. 토큰의 Contents 권한을 '읽기·쓰기'로 확인하세요.");
  return r}
async function ghGet(token,path){
  const r=await ghReq(token,ghUrl(path)+"?ref="+GH.branch);
  if(r.status===404)return null;
  if(!r.ok)throw new Error("불러오기 실패("+r.status+")");
  return r.json()}
async function ghPut(token,path,contentB64,message){
  const cur=await ghGet(token,path);
  const body={message,content:contentB64,branch:GH.branch};if(cur&&cur.sha)body.sha=cur.sha;
  const r=await ghReq(token,ghUrl(path),{method:"PUT",body:JSON.stringify(body)});
  if(!r.ok)throw new Error("저장 실패("+r.status+"): "+path);
  return r.json()}
async function ghDel(token,path,message){
  const cur=await ghGet(token,path);if(!cur)return false;
  const r=await ghReq(token,ghUrl(path),{method:"DELETE",body:JSON.stringify({message,sha:cur.sha,branch:GH.branch})});
  if(!r.ok)throw new Error("삭제 실패("+r.status+"): "+path);
  return true}
function validatePlant(p,others){
  const e=[];
  if(!/^[a-z0-9][a-z0-9-]*$/.test(p.id||""))e.push("ID는 영문 소문자·숫자·하이픈만 쓸 수 있습니다.");
  if(others.some(o=>o.id===p.id))e.push("이미 있는 ID입니다.");
  if(!(p.name||"").trim())e.push("식물 이름을 입력하세요.");
  if(!(p.sci||"").trim())e.push("학명을 입력하세요.");
  if(!(p.seasons||[]).length)e.push("볼 수 있는 계절을 하나 이상 고르세요.");
  if(!p.photo)e.push("사진이 없는 식물은 올릴 수 없습니다. 사진을 선택하세요.");
  return e}
if(typeof module!=="undefined")module.exports={GH,b64enc,b64dec,ghGet,ghPut,ghDel,validatePlant};
