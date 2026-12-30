"""Exercise native Chromium's HTML parser and capture actual import summary renderer."""
import os, re, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
summary=subprocess.check_output(["node","--input-type=module","-e",'''import {importSummaryHTML} from "./scripts/content-updates.mjs";const results=Array.from({length:42},(_,i)=>({status:"Updated",name:i===0?"The Valve Beneath the Steps":"Encounter "+(i+1)}));results.push({status:"Conflict",name:"The Barge of Reed Names",reason:"Active or suspended encounter"});console.log(importSummaryHTML(results,43));'''],cwd=root,text=True)
source=(root/"scripts/managed-html.mjs").read_text().replace("export function ","function ")
with sync_playwright() as p:
 browser=p.chromium.launch(args=["--no-sandbox"],executable_path=os.environ.get("CHROMIUM_PATH"))
 page=browser.new_page(viewport={"width":380,"height":720},device_scale_factor=1.5)
 page.add_script_tag(content=source)
 page.evaluate('''()=>{
 const assert=(condition,why)=>{if(!condition)throw Error(why)};
 assert(managedHtmlEqual("A farmer&#39;s tool.<p><strong>Estimated Value (thaler):</strong> [[/roll 1d100+100]] [[1d100+100]]</p>","<p>A farmer's tool.</p><p><b>Estimated Value (thaler):</b> [[/roll 1d100+100]] [[1d100+100]]</p>"),"native description serialization");
 assert(managedHtmlEqual('<div style="margin:6px 0;display:flow-root"><p>One &amp; Two</p></div>','<div style="display: flow-root; margin: 6px 0;"><p>One &amp; Two</p></div>'),"CSS serialization");
 assert(!managedHtmlEqual('<p><a href="https://example.com/a">Reward</a></p>','<p><a href="https://example.com/b">Reward</a></p>'),"different link protected");
 assert(!managedHtmlEqual('<p>Reward</p>','<p>Reward</p><p>GM Note</p>'),"notes protected");
 const old='<h1>Aftermath</h1><p>Reward &#39;x&#39;.</p>',next='<h1>Aftermath</h1><p>Reward &#39;x&#39;. Value 100.</p>';
 const live=`<h1>Existing layout</h1><p class="reward">Reward 'x'.</p><p>GM note</p>`;
 assert(patchGeneratedParagraphs(live,old,next)==='<h1>Existing layout</h1><p class="reward">Reward &#39;x&#39;. Value 100.</p><p>GM note</p>',"localized native DOM patch");
 assert(patchGeneratedParagraphs('<p>Edited reward</p>',old,next)===null,"changed paragraph protected");
 }''')
 page.set_content('<style>body{font:13px Arial;margin:10px;background:#ece9de;color:#332e25}#card{border:1px solid #776f5e;border-radius:4px;padding:8px;background:#f1eee2}summary{padding:3px}</style><section id="card">'+summary+'</section>')
 assert page.locator("details[open]").count()==0
 page.locator("summary",has_text="Conflict (1)").click()
 assert page.get_by_text("Active or suspended encounter",exact=True).is_visible()
 page.locator("#card").screenshot(path=str(root/"docs/wiki/images/v114-import-summary.png"))
 browser.close()
 print("Browser HTML normalization, GM-edit guards and compact summary verified.")
