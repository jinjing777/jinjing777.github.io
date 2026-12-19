const $ = selector => document.querySelector(selector)
const root = document.documentElement
const english = () => root.lang === 'en'
const navLinks = () => [...document.querySelectorAll('#nav a')]
function syncNav() {
  const links = navLinks()
  const positions = links.map(a => $(a.hash).getBoundingClientRect().top)
  let index = positions.reduce((current, y, i) => y <= 125 ? i : current, 0)
  if (window.scrollY + innerHeight >= root.scrollHeight - 2) {
    const target = links.findIndex(a => a.hash === location.hash)
    index = positions[target] >= 58 && positions[target] < innerHeight - 50 ? target : links.length - 1
  }
  links.forEach((a,i) => i === index ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'))
}
function menu(open) {
  $('#nav').classList.toggle('open', open)
  $('#toggle').setAttribute('aria-expanded', String(open))
  const label = english() ? (open ? 'Close navigation' : 'Open navigation') : (open ? '收起导航' : '展开导航')
  $('#toggle').setAttribute('aria-label',label)
}
function updateTheme() {
  const dark = root.dataset.theme === 'dark'
  $('#theme use').setAttribute('href', dark ? '#sun' : '#moon')
  const label = english() ? (dark ? 'Switch to light mode' : 'Switch to dark mode') : (dark ? '切换浅色模式' : '切换深色模式')
  $('#theme').setAttribute('aria-label',label)
}
function activatePage() {
  document.querySelectorAll('a[href^="https:"]').forEach(link => {
    link.target='_blank'
    link.rel='noopener noreferrer'
  })
  if (!$('#offline-alt') && location.protocol === 'file:') {
    $('.language').href = english() ? './index.html' : './en.html'
  }
  if (!$('.content .gate')) $('footer').before($('aside .gate').cloneNode())
  menu(false)
  syncNav()
  updateTheme()
}
// The standalone exports carry a second, inert language version. Reuse the embedded images.
function switchOffline(template,hash) {
  const details = [...document.querySelectorAll('details')].map(d=>d.open)
  const other = template.content
  const oldTitle = document.title, oldLanguage = root.lang
  const description = $('meta[name="description"]')
  const oldDescription = description.content
  const images = [...document.querySelectorAll('main img')]
  other.querySelectorAll('img[data-image]').forEach(img => {
    img.src=images[Number(img.dataset.image)].src
    img.removeAttribute('data-image')
  })
  for(const tag of ['header','main']) {
    const old = $(tag)
    old.replaceWith(other.querySelector(tag))
    other.append(old)
  }
  root.lang=template.dataset.lang
  document.title=template.dataset.title
  description.content=template.dataset.description
  Object.assign(template.dataset,{lang:oldLanguage,title:oldTitle,description:oldDescription})
  document.querySelectorAll('details').forEach((d,i)=>d.open=details[i])
  activatePage()
  $('.language').focus({preventScroll:true})
  const anchor = $(hash)
  anchor.scrollIntoView({block:'start',behavior:'instant'})
  requestAnimationFrame(()=>{anchor.scrollIntoView({block:'start',behavior:'instant'});syncNav()})
}
document.addEventListener('click',event=>{
  const link=event.target.closest('.language')
  if(link) {
    const explicit = navLinks().find(a=>a.hash===location.hash)
    const hash = explicit?.hash || $('#nav [aria-current]')?.hash || '#home'
    const template=$('#offline-alt')
    if(template) {
      event.preventDefault()
      switchOffline(template,hash)
    } else {
      link.hash=hash==='#home'?'':hash
      if(!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        event.preventDefault()
        location.assign(link.href)
      }
    }
    return
  }
  if(event.target.closest('#toggle')) return menu(!$('#nav').classList.contains('open'))
  if($('#nav').classList.contains('open')) menu(false)
  if(event.target.closest('#theme')) {
    root.dataset.theme=root.dataset.theme==='dark'?'light':'dark'
    try {localStorage.setItem('theme',root.dataset.theme)} catch {}
    updateTheme()
  }
})
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && $('#nav').classList.contains('open')){menu(false);$('#toggle').focus()}
})
document.addEventListener('focusin',event=>{if(!event.target.closest('header'))menu(false)})
window.addEventListener('scroll',syncNav,{passive:true})
window.addEventListener('resize',syncNav)
window.addEventListener('hashchange',syncNav)
document.addEventListener('toggle',syncNav,true)
activatePage()
