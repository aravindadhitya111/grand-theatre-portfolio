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
tick()
setInterval(tick,10000)

const strip = document.querySelector('.strip')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
document.querySelectorAll('.controls button').forEach((button,index) => {
  button.onclick = () => {
    const max = strip.scrollWidth - strip.clientWidth
    const step = strip.children[1].offsetLeft - strip.children[0].offsetLeft
    let left = strip.scrollLeft + (index ? step : -step)
    if(index && strip.scrollLeft >= max-2) left=0
    if(!index && strip.scrollLeft <= 2) left=max
    strip.scrollTo({left, behavior:reduced.matches?'instant':'smooth'})
  }
})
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
