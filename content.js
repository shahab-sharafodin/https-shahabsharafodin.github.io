(async()=>{
const keys=['profile','research','publications','projects','blog','perspectives','gallery','cv']
const data=Object.fromEntries(await Promise.all(keys.map(async key=>{
 const res=await fetch('data/'+key+'.json',{cache:'no-cache'})
 if(!res.ok)throw Error(key)
 return [key,await res.json()]
})))
function el(tag,text,cls){
 const node=document.createElement(tag)
 node.textContent=text||''
 if(cls)node.className=cls
 return node
}
function url(value){
 if(!value)return ''
 if(/^https:\/\//i.test(value))return value
 const path=value.replace(/^\//,'')
 return /^(uploads\/|Shahab-Sharafodin-CV\.pdf$)/.test(path)?'./'+path:''
}
function link(box,href,title,cls){
 if(!href)return
 const a=el('a',title,cls)
 a.href=href
 box.append(a)
}
function photo(box,path,title){
 if(!url(path))return
 const img=el('img')
 img.src=url(path)
 img.alt=title||''
 box.append(img)
}
const p=data.profile
const name=p.name||'Shahab Sharafodin'
document.title=[name,p.discipline].filter(Boolean).join(' | ')
$('.brand').lastChild.textContent=name
$('.brand span').textContent=name.split(/\s+/).map(w=>w[0]).join('').slice(0,2)
const parts=name.split(' ')
$('h1').textContent=parts.shift()+' '
$('h1').append(el('i',parts.join(' ')))
$('small').textContent=p.discipline||''
$('#about p').textContent=p.bio||''
if(/^#[a-f0-9]{6}$/i.test(p.accent)){
 const style=el('style',':root:not(.dark){--sea:'+p.accent+'}')
 document.head.append(style)
}
if(url(p.portrait)){
 $('figure').classList.add('portrait')
 photo($('figure'),p.portrait,name)
 $('figure img').onerror=()=>{ $('figure img').remove(); $('figure').classList.remove('portrait') }
}
const cv=url(p.resume)
if(cv)$('header .btn').href=cv
else $('header .btn').remove()
for(const box of [$('#about .links'),$('#contact .links')]){
 box.replaceChildren()
 const home=box.closest('#about')
 if(home&&data.publications?.entries?.length)link(box,'#publications','View publications ↓','btn')
 if(p.email)link(box,'mailto:'+p.email,home?'Email ↗':p.email+' ↗')
 link(box,url(p.linkedin),'LinkedIn ↗')
 link(box,url(p.scholar),'Google Scholar ↗')
 if(!home)link(box,'#about','Back to top ↑')
}
for(const key of keys.slice(1)){
 let section=$('#'+key)
 const entries=data[key]?.entries||[]
 if(!entries.length){
  section?.remove()
  $('nav a[href="#'+key+'"]')?.remove()
  continue
 }
 if(!section){
  section=el('section')
  section.id=key
  $('#cv').before(section)
  const title=key[0].toUpperCase()+key.slice(1)
  section.append(el('h2',title))
  const a=el('a',title)
  a.href='#'+key
  $('nav a[href="#cv"]').before(a)
 }
 const grid=['projects','research','gallery'].includes(key)
 const wrap=grid?el('div','','grid'):section
 section.replaceChildren(section.querySelector('h2'))
 if(grid)section.append(wrap)
 for(const row of entries){
  const post=['blog','perspectives'].includes(key)
  const item=el(post?'details':'article')
  const box=el('div')
  if(post)item.append(el('summary',row.title))
  else item.append(el('time',key==='cv'?row.title:row.label))
  photo(box,row.image,row.title)
  if(!post&&key!=='cv')box.append(el('h3',row.title))
  if(row.body)box.append(el('p',row.body))
  link(box,url(row.link), (row.button||'Read more')+' ↗')
  link(box,url(row.pdf),'PDF ↗')
  item.append(box)
  wrap.append(item)
 }
 if(key==='cv'){
  if(cv)link(section,cv,'Download CV ↓','btn')
  const printButton=el('button','Print','btn')
  printButton.onclick=()=>window.print()
  section.append(printButton)
 }
}
mark()
if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
})().catch(console.error)
