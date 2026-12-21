(() => {
  const key = 'yk-switch'
  const root = document.documentElement
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  document.addEventListener('click', e => {
    const link = e.target.closest('.static-link,.switch')
    if (!link || !motion.matches || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const box = link.getBoundingClientRect()
    const x = e.detail ? e.clientX : box.x + box.width / 2
    const y = e.detail ? e.clientY : box.y + box.height / 2
    try { sessionStorage.setItem(key, JSON.stringify({x,y,url:link.href,time:Date.now()})) } catch {}
  })
  try {
    const origin = JSON.parse(sessionStorage.getItem(key))
    sessionStorage.removeItem(key)
    if (!origin || origin.url !== location.href || Date.now()-origin.time > 10000 || !motion.matches) return
    root.style.setProperty('--vx', origin.x+'px')
    root.style.setProperty('--vy', origin.y+'px')
    root.dataset.reveal = 'fallback'
    addEventListener('pagereveal', event => {
      if (event.viewTransition) root.dataset.reveal = 'native'
    }, {once:true})
    addEventListener('pagehide', () => { delete root.dataset.reveal })
  } catch {}
})()
