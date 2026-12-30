import {esc} from "./content.mjs";
import {packageMode} from "./content-updates.mjs";
const options=[
 ["replace","Overwrite All (Recommended)","Replace selected encounter content without keeping complete archives. Existing GM edits to managed documents may be lost. Matching world documents retain their IDs. Back up the world first.","warning"],
 ["revision","Overwrite All and Archive","Previous adventure documents are retained. Repeated imports may clutter Foundry directories, increase world storage and affect performance.","warning"],
 ["overwrite","Update in Place","Keep existing document UUIDs and protect customized fields. Conflicting or incompatible changes are not overwritten.",""],
 ["ask","Ask for Each Encounter","Choose how to handle each existing encounter individually.",""],
 ["skip","Skip Existing","Import new encounter IDs only.",""],
 ["copy","Import as Copies","Create independent encounters with new IDs and documents.",""]
];
export function importChoiceHTML(count,{existing=null,incoming=null,index=0}={}){
 const per=!!existing,available=per?options.filter(x=>x[0]!=="ask"):options;
 const intro=per?`<p><strong>${esc(incoming.title)}</strong></p><p>Installed: ${esc(existing.version)} · Incoming: ${esc(incoming.version)} · ${index} of ${count}</p>`:`<p><strong>${count} package${count===1?"":"s"} selected</strong></p><p>When an encounter already exists:</p>`;
 return `<div class="sec-import-choice">${intro}<div class="sec-import-options">${available.map(([key,label,help])=>`<label title="${esc(help)}" data-tooltip="${esc(help)}"><input type="radio" name="duplicates" value="${key}" ${key===(per?"skip":"replace")?"checked":""}><span>${esc(per?label.replace("Overwrite All (Recommended)","Overwrite").replace("Overwrite All and Archive","Overwrite and Archive").replace("Skip Existing","Skip").replace("Import as Copies","Import as Copy"):label)}</span></label>`).join("")}</div>${available.map(([key,,help,tone])=>`<p data-import-hint="${key}" class="sec-import-hint ${tone}">${tone==="warning"?'<strong><i class="fa-solid fa-triangle-exclamation"></i> '+(key==="revision"?"Archive Warning":"Overwrite Warning")+'</strong><br>':""}${esc(help)}</p>`).join("")}<p class="sec-import-note">Active and suspended encounters are skipped when updating. Identical packages are skipped.</p>${per?'<label class="sec-import-all"><input type="checkbox" name="remaining"> Apply to remaining packages</label>':""}</div>`;
}
export const importChoiceOptions=(title,content,per=false)=>({window:{title},position:{width:460},content,buttons:[{action:"start",label:per?"Continue":"Start Import",default:true,callback:(_e,b)=>({mode:packageMode(b.form.elements.duplicates.value),remaining:!!b.form.elements.remaining?.checked})},{action:"cancel",label:per?"Cancel Import":"Cancel",callback:()=>null}],rejectClose:false});
