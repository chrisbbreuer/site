/*
 * Pre-paint theme resolution for the stx pages. Shares the `stacks-blog-theme`
 * localStorage key with the /blog pages so one choice follows the visitor
 * across the whole site. Falls back to prefers-color-scheme and follows live
 * OS changes until the visitor picks a mode explicitly.
 * Loaded WITHOUT defer so the theme lands before first paint.
 */
(() => {
  const STORAGE_KEY = 'stacks-blog-theme'
  const COLORS = { light: '#fafafa', dark: '#0a0a0a' }
  const ok = theme => theme === 'light' || theme === 'dark'

  const savedTheme = () => {
    try {
      const value = localStorage.getItem(STORAGE_KEY) || ''
      return ok(value) ? value : ''
    }
    catch {
      return ''
    }
  }

  const media = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null

  const preferred = () => {
    const saved = savedTheme()
    if (saved)
      return saved
    return media && media.matches ? 'dark' : 'light'
  }

  const syncControls = (theme) => {
    const isDark = theme === 'dark'
    const label = isDark ? 'Switch to light theme' : 'Switch to dark theme'
    const buttons = document.querySelectorAll('.theme-btn')
    for (let i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-label', label)
      buttons[i].setAttribute('title', label)
      buttons[i].setAttribute('aria-pressed', String(isDark))
    }
    const meta = document.querySelector('meta[name="theme-color"]:not([media])')
    if (meta) {
      meta.setAttribute('content', COLORS[theme])
    }
    else if (document.head) {
      const tag = document.createElement('meta')
      tag.name = 'theme-color'
      tag.content = COLORS[theme]
      document.head.appendChild(tag)
    }
  }

  const apply = (theme) => {
    document.documentElement.setAttribute('data-theme', theme)
    syncControls(theme)
  }

  apply(preferred())

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      syncControls(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light')
    })
  }
  window.addEventListener('stx:load', () => {
    syncControls(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light')
  })

  if (media && typeof media.addEventListener === 'function') {
    media.addEventListener('change', (event) => {
      if (!savedTheme())
        apply(event.matches ? 'dark' : 'light')
    })
  }

  window.siteTheme = () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem(STORAGE_KEY, next)
    }
    catch {}
    apply(next)
  }
})()
