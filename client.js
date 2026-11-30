window.__ModuleLoader__.load({
  id: 'dsh-wabug',
  factory: () => {
    const PACKAGE_NAME = 'dsh-wabug'
    const SERVICE_NAME = 'dshWabug'

    const codec = (tag, parse) => ({
      mode: 'strict',
      typeSymbol: `dsh-wabug#${tag}`,
      create: () => ({ parse }),
    })
    const jsonResult = codec('Result', (value) => value)

    const DESCRIPTORS = Object.freeze([
      {
        id: `${PACKAGE_NAME}#${SERVICE_NAME}/poll`,
        service: SERVICE_NAME,
        namespace: SERVICE_NAME,
        method: 'poll',
        invocation: { kind: 'direct' },
        result: jsonResult,
        parameters: [],
        cancellation: { parameter: 'signal' },
      },
    ])

    let audioCtx = null
    function getAudio() {
      if (audioCtx) return audioCtx
      const Ctx = window.AudioContext || window.webkitAudioContext
      if (!Ctx) return null
      try { audioCtx = new Ctx() } catch { return null }
      return audioCtx
    }

    // 100% 原创 Web Audio API 合成音效（无第三方版权音频）
    function playCoinDing() {
      const ctx = getAudio()
      if (!ctx) return
      const now = ctx.currentTime
      const playTone = (freq, start, dur, vol) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(freq, start)
        gain.gain.setValueAtTime(vol, start)
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(start)
        osc.stop(start + dur)
      }
      playTone(987.77, now, 0.12, 0.22)        // B5
      playTone(1318.51, now + 0.08, 0.36, 0.26) // E6 清脆叮铃
    }

    function playRampageChord() {
      const ctx = getAudio()
      if (!ctx) return
      const now = ctx.currentTime
      for (const freq of [220, 329.63, 440, 659.25]) {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sawtooth'
        osc.frequency.setValueAtTime(freq, now)
        gain.gain.setValueAtTime(0.08, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(now)
        osc.stop(now + 0.65)
      }
    }

    function playShutdownThud() {
      const ctx = getAudio()
      if (!ctx) return
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(160, now)
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.55)
      gain.gain.setValueAtTime(0.24, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.55)
    }

    function playBuybackChord() {
      const ctx = getAudio()
      if (!ctx) return
      const now = ctx.currentTime
      playCoinDing()
      for (const freq of [293.66, 440, 587.33]) {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(freq, now + 0.06)
        gain.gain.setValueAtTime(0.14, now + 0.06)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(now + 0.06)
        osc.stop(now + 0.55)
      }
    }

    function playDeniedBuzz() {
      const ctx = getAudio()
      if (!ctx) return
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.setValueAtTime(190, now)
      osc.frequency.setValueAtTime(140, now + 0.12)
      gain.gain.setValueAtTime(0.14, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.28)
    }

    // 原创系统 TTS 播报（零版权风险）
    function speakAnnouncer(text) {
      try {
        if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return
        window.speechSynthesis.cancel()
        const u = new SpeechSynthesisUtterance(text)
        u.lang = 'en-US'
        u.pitch = 0.72
        u.rate = 1.05
        u.volume = 0.92
        window.speechSynthesis.speak(u)
      } catch { /* ignore */ }
    }

    let banner = null
    let hideTimer = null
    let flashOverlay = null
    let flashTimer = null
    let flashRemoveTimer = null

    function clearUi() {
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null }
      if (flashTimer) { clearTimeout(flashTimer); flashTimer = null }
      if (flashRemoveTimer) { clearTimeout(flashRemoveTimer); flashRemoveTimer = null }
      if (banner) { banner.remove(); banner = null }
      if (flashOverlay) { flashOverlay.remove(); flashOverlay = null }
    }

    function triggerBloodFlash() {
      if (flashTimer) { clearTimeout(flashTimer); flashTimer = null }
      if (flashRemoveTimer) { clearTimeout(flashRemoveTimer); flashRemoveTimer = null }
      if (!flashOverlay) {
        flashOverlay = document.createElement('div')
        flashOverlay.dataset.dshWabugFlash = 'true'
        flashOverlay.style.cssText = [
          'position:fixed', 'inset:0', 'z-index:2147483644', 'pointer-events:none',
          'box-shadow:inset 0 0 70px 18px rgba(220,38,38,0.82)',
          'transition:opacity 0.45s ease-out', 'opacity:1',
        ].join(';')
        document.body.append(flashOverlay)
      } else {
        flashOverlay.style.opacity = '1'
      }
      flashTimer = setTimeout(() => {
        if (flashOverlay) flashOverlay.style.opacity = '0'
        flashRemoveTimer = setTimeout(() => {
          if (flashOverlay) { flashOverlay.remove(); flashOverlay = null }
          flashRemoveTimer = null
        }, 460)
      }, 1200)
    }

    function showKillBanner(ev) {
      if (ev.buyback) playBuybackChord()
      else if (ev.coinDing) playCoinDing()
      if (ev.rampage) {
        playRampageChord()
        triggerBloodFlash()
      }
      if (ev.type === 'shutdown') playShutdownThud()
      if (ev.type === 'denied') playDeniedBuzz()

      const speech = ev.spreeTitle ? `${ev.title} ${ev.spreeTitle}` : ev.title
      if (speech) speakAnnouncer(speech)

      // 每次新事件直接销毁旧横幅并重建，确保一个替换一个、干净不重叠
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null }
      if (banner) { banner.remove(); banner = null }

      banner = document.createElement('div')
      banner.setAttribute('role', 'status')
      document.body.append(banner)

      const isBad = ev.type === 'shutdown' || ev.type === 'denied'
      const borderColor = isBad
        ? 'rgba(148,163,184,0.6)'
        : ev.rampage
          ? 'rgba(239,68,68,0.95)'
          : 'rgba(251,191,36,0.9)'
      const titleColor = isBad ? '#cbd5e1' : ev.rampage ? '#f87171' : '#fde047'

      banner.style.cssText = [
        'position:fixed', 'top:88px', 'left:50%', 'transform:translateX(-50%)',
        'z-index:2147483646', 'pointer-events:none',
        'min-width:260px', 'max-width:440px', 'padding:12px 22px', 'border-radius:14px',
        'background:linear-gradient(135deg, rgba(15,23,42,0.96), rgba(30,27,36,0.96))',
        `border:2px solid ${borderColor}`,
        'box-shadow:0 16px 38px rgba(0,0,0,0.6)',
        'text-align:center',
        'font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif',
      ].join(';')

      const tag = ev.sessionLabel ? `[${ev.sessionLabel}] ` : ''
      const mainTitle = `${ev.title || ''}${ev.zhTitle ? ` · ${ev.zhTitle}` : ''}`
      const subText = ev.type === 'kill'
        ? (ev.spreeTitle
            ? `${tag}🔥 ${ev.spree} 连杀 · ${ev.spreeTitle}（${ev.spreeZh}）`
            : `${tag}⚔️ 当前连杀：${ev.spree}`)
        : `${tag}${ev.subtitle || ''}`

      banner.innerHTML = ''
      const h1 = document.createElement('div')
      h1.style.cssText = `font-size:20px;font-weight:900;letter-spacing:0.6px;color:${titleColor};text-shadow:0 2px 10px rgba(0,0,0,0.6)`
      h1.textContent = mainTitle
      const sub = document.createElement('div')
      sub.style.cssText = 'margin-top:4px;font-size:12.5px;font-weight:600;color:#e2e8f0'
      sub.textContent = subText
      banner.append(h1, sub)

      if (hideTimer) clearTimeout(hideTimer)
      hideTimer = setTimeout(() => {
        if (banner) { banner.remove(); banner = null }
      }, 4200)
    }

    return {
      name: PACKAGE_NAME,
      inject: ['remote'],
      async apply(ctx) {
        const remote = ctx.get('remote')
        if (!remote) return
        try {
          await remote.$mount({ package: PACKAGE_NAME, descriptors: DESCRIPTORS })
        } catch {
          return
        }
        const api = ctx.get(`remote.${SERVICE_NAME}`)
        if (!api) return

        const controller = new AbortController()
        let disposed = false
        ctx.effect(() => () => {
          disposed = true
          controller.abort()
          clearUi()
        })

        ;(async () => {
          while (!disposed) {
            try {
              const res = await api.poll(controller.signal)
              if (res && typeof res === 'object' && 'ok' in res && !res.ok) {
                if (!disposed) await new Promise((r) => setTimeout(r, 800))
                continue
              }
              const ev = res && typeof res === 'object' && 'ok' in res ? res.value : res
              if (!ev) {
                if (!disposed) await new Promise((r) => setTimeout(r, 150))
                continue
              }
              showKillBanner(ev)
            } catch {
              if (!disposed) await new Promise((r) => setTimeout(r, 800))
            }
          }
        })()
      },
    }
  },
})
