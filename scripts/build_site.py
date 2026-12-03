#!/usr/bin/env python3
"""Build the static pages with Python's standard library; no runtime framework."""
from pathlib import Path
from html import escape
import json,re
ROOT=Path(__file__).resolve().parents[1]

from event_review import event_review

def participation_cards():
 forms=json.loads((ROOT/'content/forms.json').read_text(encoding='utf-8'))
 routes=json.loads((ROOT/'content/participation.json').read_text(encoding='utf-8'))
 cards=[]
 for r in routes:
  actions=''.join('<a class="btn'+(' secondary' if i else '')+'" data-form="'+a['form']+'" href="'+escape(forms[a['form']]['url'],quote=True)+'">'+escape(a['label'])+' <span aria-hidden="true">↗</span></a><small>'+escape(a['time'])+'</small>' for i,a in enumerate(r['actions']))
  cards.append('<article class="participation-card" data-audience="'+r['id']+'"><img src="assets/illustrations/'+r['image']+'.svg" alt="" width="320" height="180" loading="lazy"><div class="participation-copy"><span class="label">'+escape(r['label'])+'</span><h3>'+escape(r['title'])+'</h3><p>'+escape(r['description'])+'</p><p class="participation-benefit">'+escape(r['benefit'])+'</p><div class="participation-actions">'+actions+'</div></div></article>')
 return '<div class="participation-grid">'+''.join(cards)+'</div>'

def build():
 pages=json.loads((ROOT/'content/pages.json').read_text(encoding="utf-8"))
 content={p['slug']: (event_review() if p['slug']=='precedents' else (ROOT/f"content/pages/{p['slug']}.html").read_text(encoding="utf-8")) for p in pages}
 cards=participation_cards()
 forms=json.loads((ROOT/'content/forms.json').read_text(encoding='utf-8'))
 for key,body in content.items():
  body=body.replace('{{AUDIENCE_CARDS}}',cards)
  for form,settings in forms.items():body=body.replace('{{FORM_'+form+'}}',escape(settings['url'],quote=True))
  content[key]=body
 # Keep catalogue filter counts derived from the actual brief list.
 cat=content['challenges']
 total=len(re.findall(r'<article class="ch"',cat))
 cat=re.sub(r'>All \d+</button>', '>All '+str(total)+'</button>',cat,count=1)
 for tier in ['open','mixed','partner']:
  count=cat.count('data-ready="'+tier+'"')
  pattern=r'(<button[^>]*data-v="'+tier+r'"[^>]*>[^<]*?)\(\d+\)(</button>)'
  cat=re.sub(pattern,lambda m:m.group(1)+'('+str(count)+')'+m.group(2),cat)
 content['challenges']=cat
 # Preserve old single-page fragment URLs and turn internal links into cross-page links.
 routes={}
 for p in pages:
  for id in re.findall(r'\bid="([^"]+)"',content[p['slug']]):routes.setdefault(id,p['slug']+'.html')
 routes['data-protection']='resources.html'
 (ROOT/'research/legacy-routes.json').write_text(json.dumps(routes,ensure_ascii=False,indent=2)+'\n',encoding="utf-8",newline='\n')
 template=(ROOT/'content/layout.html').read_text(encoding="utf-8")
 for p in pages:
  slug=p['slug'];body=content[slug];own_ids=set(re.findall(r'\bid="([^"]+)"',body))
  def link(m):
   tag=m.group(0);hm=re.search(r'href="#([^"]+)"',tag)
   if not hm:return tag
   id=hm.group(1)
   if id=='main' or id in own_ids:return tag
   if id not in routes:raise ValueError(f'Unknown anchor {id} in {slug}')
   target=routes[id]
   role=re.search(r'data-role="(team|infrastructure)"',tag)
   if role and target=='propose.html':target+='?role='+role.group(1)
   return tag.replace('href="#'+id+'"','href="'+target+'#'+id+'"')
  body=re.sub(r'<a\b[^>]*>',link,body)
  nav=[]
  for target,label in [('index','Overview'),('programme','Programme'),('challenges','Challenges'),('resources','Data & partners'),('precedents','Related initiatives'),('propose','Take part')]:
   active=target==slug
   extra=' aria-current="page"' if active else (' class="section-current"' if target=='challenges' and slug in ('vaccines','quantum') else '')
   nav.append('<a href="'+target+'.html"'+extra+'>'+escape(label)+'</a>')
  intro=''
  if slug!='index':
   extra='<a href="challenges.html">Challenges</a><span aria-hidden="true">/</span>' if slug in ('vaccines','quantum') else ''
   intro='<section class="page-intro"><div class="wrap"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="index.html">Overview</a><span aria-hidden="true">/</span>'+extra+'<span aria-current="page">'+escape(p['label'])+'</span></nav><p class="label">Cancer AI Challenges</p><h1>'+escape(p['title'])+'</h1><p>'+escape(p['description'])+'</p></div></section>'
  replacements={'TITLE':p['label'],'DESCRIPTION':p['description'],'SLUG':slug,'NAV':''.join(nav),'INTRO':intro,'BODY':body}
  result=template
  for key,value in replacements.items():result=result.replace('{{'+key+'}}',escape(value,quote=True) if key in ['TITLE','DESCRIPTION'] else value)
  if '{{' in result:raise ValueError('Unfilled template token')
  (ROOT/(slug+'.html')).write_text(result,encoding="utf-8",newline="\n")
 # The manifest is injected as data into the shared script; no runtime JSON request needed.
 js=(ROOT/'site.js').read_text(encoding="utf-8")
 marker='// LEGACY_SINGLE_PAGE_ROUTES'
 if marker in js:js=js[:js.index(marker)]
 js=js.rstrip()+'\n'
 js+='\n'+marker+'\nconst LEGACY_ROUTES = '+json.dumps(routes,ensure_ascii=False)+';\n'
 js+='''if (document.body.dataset.page === 'index.html' && location.hash) {
  const id = location.hash.slice(1); const page = LEGACY_ROUTES[id];
  if (page && page !== 'index.html' && !document.getElementById(id)) location.replace(page + location.hash);
}
'''
 (ROOT/'site.js').write_text(js,encoding="utf-8",newline="\n")
 print('Built '+str(len(pages))+' pages; '+str(len(routes))+' legacy anchors mapped.')

if __name__=='__main__':build()
