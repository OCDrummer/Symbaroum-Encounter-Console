from pathlib import Path

def render(text):
 try:
  import markdown
  return markdown.markdown(text,extensions=["tables","sane_lists"])
 except ImportError:
  return subprocess.run(["pandoc","-f","gfm","-t","html"],input=text,text=True,capture_output=True,check=True).stdout
import subprocess,re
root=Path(__file__).resolve().parents[1];wiki=root/'docs/wiki'
pages=['Home','Installation','User-Guide','Library','Active-Encounter','Events-and-Mechanics','Encounter-Editor','History','GM-Tools','Integration','Item-Recovery-and-Distribution','Foundry-Documents','Bundled-Encounters','Encounter-Collection','Creator-Guide','Standard-Encounter-Format']
parts=[]
for page in pages:
 s=(wiki/(page+'.md')).read_text()
 s=re.sub(r'\]\(images/([^)]*)\)',r'](modules/symbaroum-encounter-console/docs/wiki/images/\1)',s)
 parts.append(render(s))
(root/'docs/user-manual.html').write_text('<div class="symbaroum-handbook"><h1>Encounter Console — GM Handbook</h1>'+ '<hr>'.join(parts)+'</div>')
