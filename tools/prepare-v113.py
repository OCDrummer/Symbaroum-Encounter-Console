from pathlib import Path

def render(text):
 try:
  import markdown
  return markdown.markdown(text,extensions=["tables","sane_lists"])
 except ImportError:
  return subprocess.run(["pandoc","-f","gfm","-t","html"],input=text,text=True,capture_output=True,check=True).stdout
import subprocess,re
root=Path(__file__).resolve().parents[1];wiki=root/'docs/wiki'
pages=['Home','Installation','User-Guide','Library','Active-Encounter','Events-and-Mechanics','Encounter-Editor','History','GM-Tools','Pending-Actions','Currency','Content-Maintenance','GM-Guides','Integration','Item-Recovery-and-Distribution','Party-Discovery-and-Ownership','Foundry-Documents','Bundled-Encounters','Encounter-Collection','Creator-Guide','Standard-Encounter-Format']
parts=[]
for page in pages:
 s=(wiki/(page+'.md')).read_text()
 s=re.sub(r'\]\(images/([^)]*)\)',r'](modules/symbaroum-encounter-console/docs/wiki/images/\1)',s)
 s=re.sub(r"\]\(([A-Za-z][A-Za-z-]+)\.md(#[^)]*)?\)",lambda m:"](https://github.com/OCDrummer/Symbaroum-Encounter-Console/wiki/"+m.group(1)+(m.group(2) or "")+")",s)
 parts.append(render(s))
(root/'docs/user-manual.html').write_text('<div class="symbaroum-handbook"><h1>Encounter Console — GM Handbook</h1>'+ '<hr>'.join(parts)+'</div>')

(root/'docs/pending-actions.html').write_text(render((wiki/'Pending-Actions.md').read_text()))
