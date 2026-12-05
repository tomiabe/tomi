from html.parser import HTMLParser
from pathlib import Path
import json,re

class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.in_main=False; self.hidden=0; self.parts=[]; self.title=''; self.description=''; self.in_title=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='title': self.in_title=True
        if tag=='meta' and a.get('name')=='description': self.description=a.get('content','')
        if tag=='main': self.in_main=True
        if self.in_main and tag in ('script','style','svg'): self.hidden+=1
    def handle_endtag(self,tag):
        if tag=='title': self.in_title=False
        if self.in_main and tag in ('script','style','svg') and self.hidden: self.hidden-=1
        if tag=='main': self.in_main=False
    def handle_data(self,text):
        if self.in_title:self.title+=text
        if self.in_main and not self.hidden:self.parts.append(text)

root=Path(__file__).resolve().parent.parent
files=[root/'index.html']
for directory in ('me','career','work','studio','journal','photos','logo','connect','ask'):
    files.extend((root/directory).rglob('*.html'))
rows=[]
for path in sorted(files):
    page=Page();page.feed(path.read_text());relative=path.relative_to(root)
    url='/' if relative.as_posix()=='index.html' else '/'+relative.parent.as_posix()+'/'
    text=re.sub(r'\s+',' ',' '.join(page.parts)).strip()
    if not page.title or not text:continue
    category='Home' if url=='/' else url.strip('/').split('/')[0].title()
    rows.append({'title':page.title.replace(' | Tomi Abe','').strip(),'url':url,'category':category,'description':page.description,'text':text[:12000]})
(root/'content/search-index.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
print(f'Indexed {len(rows)} pages')
