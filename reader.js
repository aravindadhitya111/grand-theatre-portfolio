;(() => {
  const reader = document.querySelector('#reader')
  if(!reader?.showModal) return
  const get = id => document.getElementById(id)
  const links = [...document.querySelectorAll('.paper')]
  const pages = get('pages')
  const book = get('book')
  let current = 0
  let size = innerWidth < 650 ? 19 : 21
  let origin
  const offsets = []
  const repeat = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('')
  const reel = '<g class="wheel"><circle cx="450" cy="106" r="95" fill="#252222"/>'+repeat(6,i=>'<circle cx="450" cy="48" r="23" transform="rotate('+60*i+' 450 106)" fill="#f3d9ae"/>')+'<circle cx="450" cy="106" r="9" fill="#d84f26"/></g>'
  const train = '<g class="train" fill="#21231f"><rect y="117" width="370" height="48" rx="8"/>'+repeat(17,i=>'<rect x="'+(10+i*21)+'" y="126" width="13" height="14" fill="#ffdc8c"/>')+'</g>'
  const hills = '<path fill="#131b23" opacity=".55" d="M0 154L100 50 240 126 345 68 510 148 670 40 780 90 900 34V220H0Z"/><path fill="#192426" d="M0 90Q280 215 510 135T900 148V220H0Z"/>'
  const scenes = [
    ['#df613b','<path fill="#ffd797" d="M0 100L900 0V220L0 120Z"/>'+reel],
    ['#f7dda4',repeat(8,i=>'<path stroke="#b48b68" d="M0 '+i*30+'h900"/>')+'<path stroke="#c55039" d="M245 0v220"/><path class="draw" pathLength="1" d="M200 119q90 -8 112 -6l60 -68 75 54v70H304v-70l68 -54 83 63 -55 -8 -33 19v51q78 -15 134 -80t95 3q42 54 88 17" stroke="#283742" stroke-width="4" fill="none"/>'],
    ['#e7b75d','<circle class="sun" cx="530" cy="110" r="76" fill="#ffe1a0"/>'+hills+repeat(7,i=>'<path stroke="#b9ae64" stroke-width="4" fill="none" d="M'+(i*170-60)+' 230L510 147"/>')],
    ['#dd7454','<circle class="sun" cx="465" cy="116" r="89" fill="#ffd287"/>'+hills+'<path d="M0 184H900V220H0Z" fill="#141621"/><g fill="#242029"><rect x="302" y="94" width="161" height="73" rx="12"/><path d="M425 80v99h8V80"/><circle cx="331" cy="168" r="13"/><circle cx="436" cy="168" r="13"/></g>'+repeat(6,i=>'<rect x="'+(313+24*i)+'" y="105" width="18" height="23" fill="#f6bf7c"/>')],
    ['#9caeae','<circle class="sun" cx="515" cy="85" r="58" fill="#ffba76"/>'+hills+'<g class="drift" fill="#fffbed"><ellipse cx="320" cy="110" rx="365" ry="38"/><ellipse cx="650" cy="149" rx="403" ry="35"/></g>'],
    ['#b2c7bd','<circle class="sun" cx="360" cy="105" r="74" fill="#fff2bc"/>'+hills+'<path stroke="#0f1618" stroke-width="9" d="M0 169H900"/>'+train]
  ]
  function update(){
    const total = pages.scrollHeight-pages.clientHeight
    get('meter').style.transform='scaleX('+(total>0?pages.scrollTop/total:1)+')'
  }
  function illustration(index){
    const [sky,art]=scenes[index]
    return '<svg aria-hidden="true" viewBox="0 0 900 220" preserveAspectRatio="xMidYMid slice"><rect width="900" height="220" fill="'+sky+'"/>'+art+'</svg>'
  }
  links.forEach((link,index)=>{
    const preview=document.createElement('div')
    preview.className='jacket'
    preview.innerHTML=illustration(index)
    link.prepend(preview)
  })
  function show(index){
    current=index
    const content=get('piece'+(index+1)).content.cloneNode(true)
    content.querySelector('.plate').innerHTML=illustration(index)
    book.replaceChildren(content)
    get('source').href=links[index].href
    get('nextbook').textContent='Read next · '+links[(index+1)%links.length].querySelector('span').textContent+' →'
    if(!reader.open) reader.showModal()
    pages.scrollTop=offsets[index]||0
    pages.focus({preventScroll:true})
    update()
  }
  function bind(link,index){
    link.setAttribute('aria-haspopup','dialog')
    link.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return
      e.preventDefault()
      origin=link
      show(index)
    })
  }
  links.forEach(bind)
  const pad = get('notepad')
  if(pad){
    const fiction = [4,5,6]
    const read = get('read-line')
    const line = pad.querySelector('blockquote')
    let page = 0
    function turn(){
      const number = fiction[page]
      const text = get('piece'+number).content.querySelector('.print p').textContent
      line.textContent = '“' + text.slice(0,text.indexOf('.')+1) + '”'
      get('folio').textContent = '0'+(page+1)+' / 03'
      read.href = links[number-1].href
      read.textContent = 'Read '+links[number-1].querySelector('span').textContent+' →'
    }
    read.onclick = event => {
      if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      origin = read
      show(fiction[page]-1)
    }
    get('turn').onclick = () => {
      page = (page+1)%fiction.length
      turn()
      if(matchMedia('(prefers-reduced-motion: reduce)').matches) return
      pad.querySelector('.leaf').animate([{opacity:0,transform:'perspective(800px) rotateY(-12deg)'},{opacity:1,transform:'none'}],{duration:480})
      pad.querySelector('svg g').animate([{transform:'translateX(-37px)'},{transform:'translateX(0)'}],{duration:480})
      pad.querySelector('svg>path').animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:480})
    }
    turn()
    pad.hidden = false
  }
  get('nextbook').onclick=()=>{offsets[current]=0;show((current+1)%links.length)}
  function resize(delta){
    const percent=pages.scrollTop/Math.max(1,pages.scrollHeight-pages.clientHeight)
    size+=delta
    reader.style.setProperty('--size',size+'px')
    get('smaller').disabled=size<=15
    get('larger').disabled=size>=29
    pages.scrollTop=percent*(pages.scrollHeight-pages.clientHeight)
    update()
  }
  resize(0)
  get('larger').onclick=()=>resize(2)
  get('smaller').onclick=()=>resize(-2)
  get('night').onclick=()=>get('night').setAttribute('aria-pressed',reader.classList.toggle('dark'))
  get('dismiss').onclick=()=>reader.close()
  reader.onclick=e=>{if(e.target===reader) reader.close()}
  reader.onclose=()=>{origin?.focus({preventScroll:true})}
  pages.addEventListener('scroll',()=>{if(reader.open) offsets[current]=pages.scrollTop;update()},{passive:true})
  window.addEventListener('resize',update)
})()
