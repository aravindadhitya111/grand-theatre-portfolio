if(location.hash === "#marketing" && !document.querySelector("#marketing")) location.replace("marketing.html")
const menu = document.querySelector('nav')
const toggle = document.querySelector('#toggle')
function setMenu(open) {
  toggle.setAttribute('aria-expanded', open)
  toggle.textContent = open ? 'Close' : 'Menu'
  menu.classList.toggle('open', open)
}
document.addEventListener('click', event => {
  setMenu(event.target === toggle && !menu.classList.contains('open'))
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false)
    toggle.focus()
  }
})
const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'})
function tick(){ document.querySelector('time').textContent = clock.format(new Date()) }
if(document.querySelector('time')){ tick(); setInterval(tick,10000) }

const strip = document.querySelector('.strip')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
document.querySelectorAll('.art').forEach(art => {
  const link = art.querySelector('a')
  if(link) art.onclick = event => { if(!event.target.closest('a')) link.click() }
})
document.querySelectorAll('img[loading]').forEach(img => {
  img.onerror = () => img.remove()
  if(img.complete && !img.naturalWidth) img.remove()
})
const observer = new IntersectionObserver(entries => {
  for(const entry of entries) if(entry.isIntersecting){
    if(!reduced.matches) entry.target.style.animation='rise .65s both'
    observer.unobserve(entry.target)
  }
})
document.querySelectorAll('h2, #marketing article, .paper').forEach(el => observer.observe(el))

const cover = document.querySelector('.hero')
if (cover) {
  const entrance = cover.parentElement
  const frames = [...cover.querySelectorAll('img')]
  const lenses = [...document.querySelectorAll('#focal button')]
  const grades = [...document.querySelectorAll('#grades button')]
  const finder = document.querySelector('#finder')
  const panel = document.querySelector('#camera')
  const exposure = panel.querySelector('input')
  const grid = panel.querySelector('#thirds')
  const save = panel.querySelector('#still')
  const status = document.querySelector('.lens [role=status]')
  let selected = 0, request = 0
  function select(buttons, index) {
    buttons.forEach((b,i) => b.setAttribute('aria-pressed', i === index))
  }
  async function changeLens(index) {
    const id = ++request
    status.textContent = ''
    save.disabled = true
    try {
      await frames[index].decode()
      if (id !== request) return
      selected = index
      select(lenses,index)
      // Keep the wide frame behind the dissolves so the background never flashes.
      frames.forEach((frame,i) => frame.style.opacity = i === 0 || i === index ? 1 : 0)
    } catch {
      if (id === request) status.textContent = 'Frame unavailable. Try again.'
    } finally {
      if (id === request) save.disabled = false
    }
  }
  lenses.forEach((b,i) => b.onclick = () => changeLens(i))
  function view(open) {
    entrance.classList.toggle('finding',open)
    panel.hidden = !open
    finder.setAttribute('aria-expanded', open)
    finder.querySelector('span').textContent = open ? 'Exit' : 'Viewfinder'
    if (open) entrance.scrollIntoView({block:'start'})
  }
  finder.onclick = () => view(panel.hidden)
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden && !document.querySelector('dialog[open]')) {
      const active = entrance.contains(document.activeElement)
      view(false)
      if (active) finder.focus()
    }
  })
  const looks = ['', 'grayscale(.4) hue-rotate(190deg) saturate(.72)', 'grayscale(1) contrast(1.16)']
  let grade = 0
  function develop(index) {
    grade = index
    select(grades,index)
    const ev = Number(exposure.value)
    panel.querySelector('output').value = (ev > 0 ? '+' : '') + ev.toFixed(1) + ' EV'
    cover.style.filter = !index && !ev ? 'none' : (looks[index] + ' brightness(' + 2 ** ev + ')').trim()
  }
  grades.forEach((b,i) => b.onclick = () => develop(i))
  exposure.oninput = () => develop(grade)
  grid.onclick = () => grid.setAttribute('aria-pressed', entrance.querySelector('.guides').classList.toggle('on'))
  panel.querySelector('#restore').onclick = () => {
    exposure.value = 0
    develop(0)
    changeLens(0)
    if (grid.getAttribute('aria-pressed') === 'true') grid.click()
  }
  save.onclick = () => {
    const frame = frames[selected]
    const canvas = document.createElement('canvas')
    canvas.width = frame.naturalWidth
    canvas.height = frame.naturalHeight
    const ctx = canvas.getContext('2d')
    try {
      if (!canvas.width || !ctx) throw Error()
      // Use native CSS filter rendering on the full frame without the interface.
      if (!('filter' in ctx) && cover.style.filter && cover.style.filter !== 'none') throw Error()
      ctx.filter = cover.style.filter || 'none'
      ctx.drawImage(frame,0,0)
      const link = document.createElement('a')
      link.download = 'Aravind-Adhitya-' + lenses[selected].textContent + '.jpg'
      link.href = canvas.toDataURL('image/jpeg',.95)
      link.click()
      status.textContent = ''
    } catch {
      status.textContent = 'Try saving this still in Chrome.'
    }
  }
}

const cursor = document.querySelector('.focus')
const finePointer = matchMedia('(hover:hover) and (pointer:fine)')
window.addEventListener('pointermove',event => {
  if(!finePointer.matches || reduced.matches) return
  cursor.style.opacity = 1
  cursor.style.transform = 'translate3d('+event.clientX+'px,'+event.clientY+'px,0)'
  cursor.classList.toggle('lock',!!event.target.closest('button,a,.art:has(a)'))
})
document.documentElement.onpointerleave = () => cursor.style.opacity = 0
window.addEventListener('pointerdown',()=>cursor.classList.add('snap'))
window.addEventListener('pointerup',()=>cursor.classList.remove('snap'))

if(strip){
const track = document.querySelector('.timeline')
const films = [...strip.children]
let current = -1
const thumbnails = films.map((film,index) => {
  const button = document.createElement('button')
  button.setAttribute('aria-label','Select '+film.querySelector('h3').textContent)
  button.textContent = String(index+1).padStart(2,'0')
  const still = film.querySelector('img')?.cloneNode()
  if(still){
    still.alt = ''
    still.onerror = () => still.remove()
    button.append(still)
  }
  button.onclick = () => moveToFilm(index)
  track.append(button)
  return button
})
function moveToFilm(index){
  const target = films[(index+films.length)%films.length]
  strip.scrollTo({left:target.offsetLeft-films[0].offsetLeft,behavior:reduced.matches?'instant':'smooth'})
}
function updateFilm(){
  const stride = films[1].offsetLeft - films[0].offsetLeft
  const next = Math.max(0,Math.min(films.length-1,Math.round(strip.scrollLeft/stride)))
  if(current === next) return
  current = next
  thumbnails.forEach((button,i) => {
    button.setAttribute('aria-pressed',i===current)
    films[i].classList.toggle('selected',i===current)
  })
}
document.querySelectorAll('.controls button').forEach((el,i) => {
  el.onclick = () => moveToFilm(current+(i?1:-1))
})
strip.addEventListener('scroll',updateFilm,{passive:true})
window.addEventListener('resize',updateFilm)
updateFilm()
}

const progress = document.querySelector('.progress')
function onScroll(){
  progress.style.transform = 'scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')'
  if(!cover) return
  if(!reduced.matches && scrollY <= innerHeight)
    cover.style.translate = '0 '+Math.max(scrollY,0)*.12+'px'
  else cover.style.translate = ''
}
window.addEventListener('scroll',onScroll,{passive:true})
onScroll()

const reveal = new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
    const el = entry.target
    if(!reduced.matches) el.style.animation='reveal .8s cubic-bezier(.2,.7,.2,1) both'
    reveal.unobserve(el)
  }
},{threshold:.15})
document.querySelectorAll('#monsoon,.stats,.timeline,#backstage img,.end').forEach(el=>reveal.observe(el))

// Keep the original Drive links usable without JavaScript or with a modifier key.
const player = document.querySelector('#player')
if(player && typeof player.showModal === 'function'){
  const screen = player.querySelector('.screen')
  const title = player.querySelector('#movie')
  const direct = player.querySelector('.external')
  let opener
  for(const link of document.querySelectorAll('.play, .art a, a[data-film]')){
    const parts = new URL(link.href).pathname.split('/')
    if(parts[1] !== 'file' || parts[2] !== 'd' || !parts[3]) continue
    link.setAttribute('aria-haspopup','dialog')
    link.addEventListener('click', event => {
      if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      opener = link
      title.textContent = link.dataset.film || link.closest('article')?.querySelector('h3').textContent || 'Showreel'
      direct.href = link.href
      const frame = document.createElement('iframe')
      frame.title = title.textContent
      frame.allow = 'fullscreen; picture-in-picture'
      frame.allowFullscreen = true
      frame.src = 'https://drive.google.com/file/d/'+parts[3]+'/preview'
      screen.replaceChildren(frame)
      cursor.style.opacity = 0
      player.showModal()
    })
  }
  player.querySelector('button').onclick = () => player.close()
  player.addEventListener('click', event => {
    if(event.target !== player) return
    const box = player.getBoundingClientRect()
    if(event.clientX < box.left || event.clientX > box.right ||
       event.clientY < box.top || event.clientY > box.bottom) player.close()
  })
  player.addEventListener('close', () => {
    screen.replaceChildren()
    opener?.focus({preventScroll:true})
  })
}

// A single passing shower over the film introduction.
const monsoon=document.getElementById('monsoon')
if(monsoon && !reduced.matches){
  const ns='http://www.w3.org/2000/svg'
  const rain=document.createElementNS(ns,'svg')
  rain.setAttribute('class','rain')
  rain.setAttribute('aria-hidden','true')
  rain.setAttribute('viewBox','0 0 1200 650')
  rain.setAttribute('preserveAspectRatio','none')
  rain.style.overflow='visible'
  for(let i=0;i<115;i++){
    const drop=document.createElementNS(ns,'path')
    drop.setAttribute('d','M'+Math.random()*1200+' '+(Math.random()*950-150)+'l-2 17')
    drop.setAttribute('stroke','#cde9d9')
    drop.setAttribute('opacity',Math.random()*.55)
    rain.append(drop)
  }
  monsoon.prepend(rain)
  const weather=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting)){
      monsoon.classList.add('wet')
      weather.disconnect()
    }
  },{threshold:.12})
  weather.observe(monsoon)
}
const river=document.querySelector('.valley blockquote')
if(river) observer.observe(river)
