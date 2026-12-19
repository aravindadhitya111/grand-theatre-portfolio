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
  const frames = [...cover.querySelectorAll('img')]
  const lenses = [...document.querySelectorAll('#focal button')]
  const status = document.querySelector('.lens [role=status]')
  let request = 0
  function select(buttons, index) {
    buttons.forEach((b,i) => b.setAttribute('aria-pressed', i === index))
  }
  async function changeLens(index) {
    const id = ++request
    status.textContent = ''
    try {
      await frames[index].decode()
      if (id !== request) return
      select(lenses,index)
      // Keep the wide frame behind the dissolves so the background never flashes.
      frames.forEach((frame,i) => frame.style.opacity = i === 0 || i === index ? 1 : 0)
    } catch {
      if (id === request) status.textContent = 'Frame unavailable. Try again.'

    }
  }
  lenses.forEach((b,i) => b.onclick = () => changeLens(i))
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
const slate = document.querySelector('#slate')
if(slate){
  const playable = [...strip.querySelectorAll('.art a')].map(a=>a.closest('article'))
  slate.hidden = false
  slate.onclick = () => {
    const choices = playable.filter(f=>f!==films[current])
    const pick = choices[Math.floor(Math.random()*choices.length)]
    const index = films.indexOf(pick)
    if(!reduced.matches) slate.querySelector('g').animate(
      [{transform:'rotate(-13deg)'},{transform:'rotate(0)',offset:.32},{transform:'rotate(-4deg)',offset:.44},{transform:'rotate(0)',offset:.58},{transform:'rotate(-13deg)'}],
      {duration:550})
    document.querySelector('#take').textContent = pick.querySelector('h3').textContent
    moveToFilm(index)
    slate.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})
  }
}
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

const ticket = document.querySelector('#ticket')
if(ticket){
  const favourites = [...document.querySelectorAll('.notes ol li')].map(li=>li.textContent)
  let remaining = []
  const title = ticket.querySelector('strong')
  ticket.hidden = false
  ticket.onclick = () => {
    if(!remaining.length) remaining = [...favourites]
    const options = remaining.filter(name=>name!==title.textContent)
    const pick = options[Math.floor(Math.random()*options.length)]
    remaining.splice(remaining.indexOf(pick),1)
    title.textContent = pick
    ticket.setAttribute('aria-label',pick + '. Pick another film')
    if(!reduced.matches) {
      title.animate([{opacity:0,transform:'translateY(-12px)'},{opacity:1,transform:'translateY(0)'}],{duration:380})
      ticket.querySelector('b').animate([{transform:'rotate(-180deg)'},{transform:'rotate(0deg)'}],{duration:450})
    }
  }
}
