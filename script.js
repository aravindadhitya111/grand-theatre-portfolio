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

// Simulate lens changes around the subject.
const cover = document.querySelector('.hero')
const lenses = [...document.querySelectorAll('.lens button')]
lenses.forEach((button,index) => {
  button.onclick = () => {
    lenses.forEach(el => el.setAttribute('aria-pressed',el===button))
    cover.style.animation = 'none'
    cover.style.setProperty('--zoom',[1,1.42,2.38][index])
  }
})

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
document.querySelector('#backstage a[href="#buckets"]').addEventListener('click', () => {
  requestAnimationFrame(() => moveToFilm(films.indexOf(document.getElementById('buckets'))))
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
  for(const link of document.querySelectorAll('.play, .art a')){
    const parts = new URL(link.href).pathname.split('/')
    if(parts[1] !== 'file' || parts[2] !== 'd' || !parts[3]) continue
    link.setAttribute('aria-haspopup','dialog')
    link.addEventListener('click', event => {
      if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      opener = link
      title.textContent = link.closest('article')?.querySelector('h3').textContent || 'Showreel'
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
