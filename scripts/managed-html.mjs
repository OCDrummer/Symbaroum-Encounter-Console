// Compare a generated HTML field without confusing equivalent HTML serialization
// with GM-authored changes. The DOM comparison never discards tags, attributes,
// links or non-whitespace text. Only normal HTML serialization is normalized.
const entities=s=>String(s??"").replace(/&(?:amp|lt|gt|quot|apos|nbsp|#\d+|#x[0-9a-f]+);/gi,m=>{
 const v=m.slice(1,-1).toLowerCase(),named={amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" "};
 if(v in named)return named[v];const n=v.startsWith("#x")?parseInt(v.slice(2),16):Number(v.slice(1));
 return Number.isInteger(n)&&n>=0&&n<=0x10ffff?String.fromCodePoint(n):m;
});
const whitespace=s=>String(s??"").replace(/[\t\r\n\f\u00a0 ]+/g," ");
const lexical=s=>String(s??"").replace(/&(?:quot|apos|#0*39|#0*34|#x0*27|#x0*22);/gi,m=>entities(m)).trim();
const block=new Set(["P","DIV","H1","H2","H3","H4","H5","H6","BLOCKQUOTE","UL","OL","LI","HR","TABLE"]);
function domTree(html){
 const body=new DOMParser().parseFromString(String(html??""),"text/html").body;
 // A native rich-text editor can wrap a bare description in an ordinary
 // paragraph. Normalize only nonblank direct text, not arbitrary markup.
 for(const child of [...body.childNodes])if(child.nodeType===3&&child.textContent.trim()){
  const p=body.ownerDocument.createElement("p");child.replaceWith(p);p.append(child);
 }
 function node(n){
  if(n.nodeType===3){const t=whitespace(n.textContent);return t===" "&&(block.has(n.previousSibling?.nodeName)||block.has(n.nextSibling?.nodeName)||!n.previousSibling||!n.nextSibling)?null:["text",t];}
  if(n.nodeType!==1)return [n.nodeType,n.textContent];
  const tag=({B:"STRONG",I:"EM"})[n.tagName]??n.tagName;
  const attrs=[...n.attributes].map(a=>[a.name,a.name==="style"?Array.from(n.style).sort().map(k=>[k,n.style.getPropertyValue(k).trim(),n.style.getPropertyPriority(k)]):a.value]).sort((a,b)=>a[0].localeCompare(b[0]));
  return [tag,attrs,[...n.childNodes].map(node).filter(x=>x!==null)];
 }
 return JSON.stringify([...body.childNodes].map(node).filter(x=>x!==null));
}
export function managedHtmlEqual(a,b){
 if(a===b)return true;
 if(typeof a!=="string"||typeof b!=="string")return false;
 // Foundry uses equivalent escaped apostrophes inside text, including links.
 // In a real browser, prefer the full parsed tree, not a text-only comparison.
 if(/<(?:head|html|body|script|style|title|meta|link)\b/i.test(a)||/<(?:head|html|body|script|style|title|meta|link)\b/i.test(b))return false;
 if(typeof DOMParser!=="undefined")try{return domTree(a)===domTree(b);}catch{return false;}
 return lexical(a)===lexical(b);
}
// A revision confined to generated paragraphs can be applied in place even
// when the rest of the page differs (e.g. older generated layout or GM notes).
// Require each changed paragraph to appear exactly once as old OR new, and
// never change surrounding HTML. A changed/missing/ambiguous paragraph is
// a conflict; no broad text search/replacement or destructive fallback.
const paragraphs=s=>[...String(s??"").matchAll(/<p(?:\s[^>]*)?>[\s\S]*?<\/p>/gi)];
const inner=m=>m[0].replace(/^<p(?:\s[^>]*)?>/i,"").replace(/<\/p>$/i,"");
const skeleton=s=>String(s).replace(/<p(?:\s[^>]*)?>[\s\S]*?<\/p>/gi,m=>m.replace(/^(<p(?:\s[^>]*)?>)[\s\S]*?(<\/p>)$/i,"$1$2"));
export function patchGeneratedParagraphs(actual,before,after){
 if(typeof actual!=="string"||skeleton(before)!==skeleton(after))return null;
 const a=paragraphs(before),b=paragraphs(after);if(a.length!==b.length)return null;
 const live=paragraphs(actual),replacements=[],used=new Set();
 for(let i=0;i<a.length;i++){
  if(a[i][0]===b[i][0])continue;
  const candidates=live.filter(m=>managedHtmlEqual(inner(m),inner(a[i]))||managedHtmlEqual(inner(m),inner(b[i])));
  if(candidates.length!==1||used.has(candidates[0].index))return null;
  const m=candidates[0];used.add(m.index);
  if(managedHtmlEqual(inner(m),inner(b[i])))continue;
  // Preserve the actual paragraph's opening tag and any attributes.
  const first=m[0].match(/^<p(?:\s[^>]*)?>/i)[0];const end=m.index+m[0].length;
  replacements.push({start:m.index,end,value:first+inner(b[i])+"</p>"});
 }
 return replacements.sort((x,y)=>y.start-x.start).reduce((s,r)=>s.slice(0,r.start)+r.value+s.slice(r.end),actual);
}
