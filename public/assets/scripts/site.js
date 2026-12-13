/*
 * Site chrome that must survive SPA navigation (the stx router swaps page
 * content but leaves the layout, masthead, footer, in place):
 *   1. Keep the active nav link in sync with the current path, masthead and
 *      footer both, since /uses lives down there. The server marks it on first
 *      render, but after a client-side nav the old link stays highlighted, so
 *      we re-derive it from location.pathname.
 *   2. Projects page: live filter by name/description + org.
 *   3. Warm every internal page so a tap swaps content with no round trip.
 *      The router prefetches on hover, which a phone never does, so there
 *      every navigation waited on the network.
 * Loaded once from the layout; re-runs on stx:load and whenever content is
 * swapped in (MutationObserver), and is idempotent.
 */
;(function () {
  if (window.__siteChrome) { window.__siteChromeInit && window.__siteChromeInit(); return }
  window.__siteChrome = true

  function updateNav() {
    var path = location.pathname
    var links = document.querySelectorAll('.masthead nav a, .site-footer a')
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href')
      var active = !!href && href.charAt(0) === '/' &&
        (path === href || (href !== '/' && path.indexOf(href + '/') === 0))
      if (active) links[i].setAttribute('aria-current', 'page')
      else links[i].removeAttribute('aria-current')
    }
  }

  function initAppsFilter() {
    var bar = document.querySelector('.apps-filter')
    if (!bar || bar.__wired) return
    bar.__wired = true

    var chips = Array.prototype.slice.call(bar.querySelectorAll('.apps-chip[data-category]'))
    var sections = Array.prototype.slice.call(document.querySelectorAll('.apps-section[data-category]'))
    var active = ''

    function syncUrl() {
      if (!window.URLSearchParams || !history.replaceState) return
      var params = new URLSearchParams(location.search)
      if (active) params.set('category', active)
      else params.delete('category')
      var qs = params.toString()
      var next = location.pathname + (qs ? '?' + qs : '') + location.hash
      if (next !== location.pathname + location.search + location.hash) {
        history.replaceState(history.state, '', next)
      }
    }

    function apply(category, updateUrl) {
      var valid = sections.some(function (s) { return s.getAttribute('data-category') === category })
      active = valid ? category : ''
      chips.forEach(function (chip) {
        var isMatch = (chip.getAttribute('data-category') || '') === active
        chip.classList.toggle('is-active', isMatch)
        chip.setAttribute('aria-pressed', isMatch ? 'true' : 'false')
      })
      sections.forEach(function (sec) {
        sec.hidden = active !== '' && sec.getAttribute('data-category') !== active
      })
      if (updateUrl !== false) syncUrl()
    }

    var initial = ''
    if (window.URLSearchParams) {
      initial = (new URLSearchParams(location.search).get('category') || '').toLowerCase()
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var next = chip.getAttribute('data-category') || ''
        apply(next && next === active ? '' : next, true)
      })
    })
    apply(initial, false)
  }

  function initBlogFilter() {
    var bar = document.querySelector('.blog-filter')
    var list = document.querySelector('.post-index')
    if (!bar || !list || bar.__wired) return
    bar.__wired = true

    var chips = Array.prototype.slice.call(bar.querySelectorAll('.blog-chip[data-tag]'))
    var items = Array.prototype.slice.call(list.querySelectorAll('li[data-tags]'))
    var rowTags = Array.prototype.slice.call(list.querySelectorAll('.post-tag[data-blog-tag]'))
    var status = bar.querySelector('.blog-status')
    var resetBtn = bar.querySelector('.blog-reset')
    var empty = document.querySelector('.blog-empty')
    var totalCount = items.length
    var activeTag = ''

    function normalize(value) {
      return String(value || '')
        .trim()
        .toLowerCase()
        .replace(/[\s_]+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '')
    }

    function syncUrl() {
      if (!window.URLSearchParams || !history.replaceState) return
      var params = new URLSearchParams(location.search)
      if (activeTag) params.set('tag', activeTag)
      else params.delete('tag')
      var qs = params.toString()
      var next = location.pathname + (qs ? '?' + qs : '') + location.hash
      if (next !== location.pathname + location.search + location.hash) {
        history.replaceState(history.state, '', next)
      }
    }

    function apply(tag, updateUrl) {
      activeTag = normalize(tag)
      var filtering = activeTag !== ''
      chips.forEach(function (chip) {
        var isMatch = (chip.getAttribute('data-tag') || '') === activeTag
        chip.classList.toggle('is-active', isMatch)
        chip.setAttribute('aria-pressed', isMatch ? 'true' : 'false')
      })
      rowTags.forEach(function (link) {
        link.classList.toggle('is-active', filtering && link.getAttribute('data-blog-tag') === activeTag)
      })
      var shown = 0
      items.forEach(function (li) {
        var tags = ' ' + (li.getAttribute('data-tags') || '') + ' '
        var ok = !filtering || tags.indexOf(' ' + activeTag + ' ') !== -1
        li.hidden = !ok
        if (ok) shown++
      })
      if (empty) empty.hidden = !filtering || shown !== 0
      if (status) {
        status.hidden = !filtering
        status.textContent = filtering
          ? shown + ' of ' + totalCount + (shown === 1 ? ' post' : ' posts') + ' tagged #' + activeTag
          : ''
      }
      if (resetBtn) resetBtn.hidden = !filtering
      if (updateUrl !== false) syncUrl()
    }

    var initialTag = ''
    if (window.URLSearchParams) {
      initialTag = normalize(new URLSearchParams(location.search).get('tag') || '')
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var next = chip.getAttribute('data-tag') || ''
        apply(next && next === activeTag ? '' : next, true)
      })
    })
    rowTags.forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        e.preventDefault()
        var next = link.getAttribute('data-blog-tag') || ''
        apply(next === activeTag ? '' : next, true)
      })
    })
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        apply('', true)
        if (chips[0]) chips[0].focus()
      })
    }
    apply(initialTag, false)
  }

  function initProjectFilter() {
    var bar = document.querySelector('.proj-filter')
    if (!bar || bar.__wired) return
    bar.__wired = true
    var search = bar.querySelector('.proj-search')
    var status = bar.querySelector('.proj-status')
    var resetBtn = bar.querySelector('.proj-reset')
    var items = Array.prototype.slice.call(document.querySelectorAll('.proj-group .entry-list li'))
    var groups = Array.prototype.slice.call(document.querySelectorAll('.proj-group'))
    var highlights = document.querySelector('.proj-highlights')
    var empty = document.querySelector('.proj-empty')
    var totalCount = items.length
    var activeOrg = ''
    var activeTag = ''

    function syncChips(attr, value) {
      var selector = attr === 'data-tag' ? '.proj-chip[data-tag]' : '.proj-chip[data-org]'
      var chips = Array.prototype.slice.call(bar.querySelectorAll(selector))
      var matched = false
      chips.forEach(function (c) {
        var isMatch = (c.getAttribute(attr) || '') === value
        if (isMatch) matched = true
        c.classList.toggle('is-active', isMatch)
        c.setAttribute('aria-pressed', isMatch ? 'true' : 'false')
      })
      if (!matched && chips[0]) {
        chips[0].classList.add('is-active')
        chips[0].setAttribute('aria-pressed', 'true')
        return ''
      }
      return value
    }

    function syncUrl(q) {
      if (!window.URLSearchParams || !history.replaceState) return
      var params = new URLSearchParams(location.search)
      if (q) params.set('q', q)
      else params.delete('q')
      if (activeTag) params.set('tag', activeTag)
      else params.delete('tag')
      if (activeOrg) params.set('org', activeOrg)
      else params.delete('org')
      var qs = params.toString()
      var next = location.pathname + (qs ? '?' + qs : '') + location.hash
      if (next !== location.pathname + location.search + location.hash) {
        history.replaceState(history.state, '', next)
      }
    }

    function apply(updateUrl) {
      var q = (search.value || '').trim().toLowerCase()
      var filtering = q !== '' || activeOrg !== '' || activeTag !== ''
      if (highlights) highlights.hidden = filtering
      var shown = 0
      items.forEach(function (li) {
        var okOrg = activeOrg === '' || li.getAttribute('data-org') === activeOrg
        var okTag = activeTag === '' || (' ' + (li.getAttribute('data-tags') || '') + ' ').indexOf(' ' + activeTag + ' ') !== -1
        var okText = q === '' || (li.getAttribute('data-text') || '').indexOf(q) !== -1
        var ok = okOrg && okTag && okText
        li.hidden = !ok
        if (ok) shown++
      })
      groups.forEach(function (g) {
        g.hidden = !g.querySelector('.entry-list li:not([hidden])')
      })
      if (empty) empty.hidden = !filtering || shown !== 0
      if (status) {
        status.hidden = !filtering
        status.textContent = filtering
          ? shown + ' of ' + totalCount + (shown === 1 ? ' repo' : ' repos')
          : ''
      }
      if (resetBtn) resetBtn.hidden = !filtering
      if (updateUrl !== false) syncUrl(q)
    }

    // Restore filter state from URL query params (?q=, ?tag=, ?org=).
    if (window.URLSearchParams) {
      var initial = new URLSearchParams(location.search)
      var iq = initial.get('q') || ''
      var itag = initial.get('tag') || ''
      var iorg = initial.get('org') || ''
      if (iq) search.value = iq
      if (itag) activeTag = syncChips('data-tag', itag)
      if (iorg) activeOrg = syncChips('data-org', iorg)
    }

    // Each chip group (tags, orgs) is single-select; clicking one clears its
    // own group's selection first, then applies across both facets + search.
    Array.prototype.slice.call(bar.querySelectorAll('.proj-chips')).forEach(function (group) {
      var chips = Array.prototype.slice.call(group.querySelectorAll('.proj-chip'))
      chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          chips.forEach(function (c) { c.classList.remove('is-active'); c.setAttribute('aria-pressed', 'false') })
          chip.classList.add('is-active')
          chip.setAttribute('aria-pressed', 'true')
          if (chip.hasAttribute('data-tag')) activeTag = chip.getAttribute('data-tag') || ''
          else activeOrg = chip.getAttribute('data-org') || ''
          apply(true)
        })
      })
    })
    search.addEventListener('input', function () { apply(true) })
    search.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && search.value) {
        e.preventDefault()
        search.value = ''
        apply(true)
      }
    })
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        search.value = ''
        activeTag = syncChips('data-tag', '')
        activeOrg = syncChips('data-org', '')
        apply(true)
        search.focus()
      })
    }
    apply(false)
  }

  // Pressing `/` on /projects focuses the search box unless typing elsewhere.
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return
    var tag = document.activeElement && document.activeElement.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (document.activeElement && document.activeElement.isContentEditable)) return
    var search = document.querySelector('.proj-search')
    if (!search) return
    e.preventDefault()
    search.focus()
  })

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text)
    }
    return new Promise(function (resolve, reject) {
      try {
        var area = document.createElement('textarea')
        area.value = text
        area.setAttribute('readonly', '')
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        document.execCommand('copy')
        document.body.removeChild(area)
        resolve()
      }
      catch (err) {
        reject(err)
      }
    })
  }

  function initCodeCopy() {
    var blocks = document.querySelectorAll('.snippet, .post-body pre')
    for (var i = 0; i < blocks.length; i++) {
      var pre = blocks[i]
      if (pre.getAttribute('data-copy-wired')) continue
      var code = pre.querySelector('code')
      if (!code) continue
      pre.setAttribute('data-copy-wired', '1')
      pre.classList.add('has-copy')
      var btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'code-copy'
      btn.textContent = 'Copy'
      btn.setAttribute('aria-label', 'Copy code to clipboard')
      ;(function (button, codeEl) {
        var timer = null
        button.addEventListener('click', function () {
          var text = codeEl.textContent || ''
          copyText(text).then(function () {
            button.textContent = 'Copied'
            button.setAttribute('aria-label', 'Copied to clipboard')
            clearTimeout(timer)
            timer = setTimeout(function () {
              button.textContent = 'Copy'
              button.setAttribute('aria-label', 'Copy code to clipboard')
            }, 1800)
          }).catch(function () {})
        })
      })(btn, code)
      pre.appendChild(btn)
    }
  }

  function initHeadingAnchors() {
    var headings = document.querySelectorAll('.post-body h2[id], .post-body h3[id]')
    for (var i = 0; i < headings.length; i++) {
      var heading = headings[i]
      if (heading.getAttribute('data-anchor-wired')) continue
      var id = heading.getAttribute('id')
      if (!id) continue
      heading.setAttribute('data-anchor-wired', '1')
      var link = document.createElement('a')
      link.className = 'heading-anchor'
      link.href = '#' + encodeURIComponent(id)
      link.textContent = '#'
      link.setAttribute('aria-label', 'Link to section: ' + (heading.textContent || '').trim())
      heading.appendChild(link)
    }
  }

  function initCommentForm() {
    var form = document.querySelector('.comment-form')
    if (!form || form.__commentWired) return
    form.__commentWired = true
    var submit = form.querySelector('button[type="submit"]')
    var submitLabel = submit ? submit.textContent : 'Post comment'
    var body = form.querySelector('textarea[name="body"]')
    var maxLen = body ? Number(body.getAttribute('maxlength')) || 3000 : 3000

    if (body) {
      var counter = document.createElement('span')
      counter.className = 'comment-count'
      counter.setAttribute('aria-live', 'polite')
      counter.hidden = true
      var actions = form.querySelector('.comment-actions')
      if (actions) actions.appendChild(counter)
      body.addEventListener('input', function () {
        var remaining = maxLen - body.value.length
        if (remaining <= 600) {
          counter.hidden = false
          counter.textContent = remaining + ' left'
        }
        else {
          counter.hidden = true
        }
      })
    }

    form.addEventListener('submit', function () {
      if (submit) {
        submit.disabled = true
        submit.textContent = 'Posting...'
      }
    })
    window.addEventListener('pageshow', function () {
      if (submit) {
        submit.disabled = false
        submit.textContent = submitLabel
      }
    })
  }

  // Pages already requested this visit (the router keeps the responses).
  var warmed = {}

  function warmLink(a) {
    var router = window.__stxRouter
    if (!router || typeof router.prefetch !== 'function' || !a) return
    // The router never navigates to these, so its copy would go unused.
    if (a.hasAttribute('data-no-router')) return
    var href = a.getAttribute('href')
    // Same-site pages only: not feeds, files, or the page already showing.
    if (!href || href.charAt(0) !== '/' || href.charAt(1) === '/') return
    if (/\.(xml|json|txt|jpe?g|png|webp|svg|pdf)$/i.test(href.split(/[?#]/)[0])) return
    if (href === location.pathname || warmed[href]) return
    warmed[href] = true
    router.prefetch(href)
  }

  function warmPages() {
    var conn = navigator.connection
    if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ''))) return
    var links = document.querySelectorAll('a[href^="/"]')
    for (var i = 0; i < links.length; i++) warmLink(links[i])
  }

  function scheduleWarm() {
    if (window.requestIdleCallback) requestIdleCallback(warmPages, { timeout: 2000 })
    else setTimeout(warmPages, 800)
  }

  // A finger on a link is a stronger signal than idle time: fetch it now, so
  // the ~100ms before the tap lands is already spent on the network.
  document.addEventListener('touchstart', function (e) {
    warmLink(e.target && e.target.closest && e.target.closest('a[href^="/"]'))
  }, { passive: true, capture: true })

  // <hq-activity-chart>, <hq-weight-chart>, and <hq-activity-card> are
  // HQ.training's web components. Each script loads from the element's `api`
  // origin only once a page actually contains that element, so it works across
  // SPA navigations without adding weight to other pages.
  function loadHqCharts() {
    ['hq-activity-chart', 'hq-weight-chart', 'hq-activity-card'].forEach(function (tag) {
      if (window.customElements && window.customElements.get(tag)) return
      var el = document.querySelector(tag)
      if (!el || document.querySelector('script[data-' + tag + ']')) return
      var script = document.createElement('script')
      script.src = (el.getAttribute('api') || 'https://hq.training').replace(/\/$/, '') + '/assets/scripts/' + tag + '.js'
      script.defer = true
      script.setAttribute('data-' + tag, '')
      document.head.appendChild(script)
    })
  }

  // The Apple Music player on /wip takes its theme from the URL, not from the
  // page, so its src is set here with the site's own: rendered without one,
  // it would follow the OS and clash with a visitor who flipped the toggle.
  // Changing it reloads the player, so only when the theme really changed.
  function syncPlayers() {
    var theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
    var players = document.querySelectorAll('iframe[data-src^="https://embed.music.apple.com/"]')
    for (var i = 0; i < players.length; i++) {
      var src = players[i].getAttribute('data-src') + '?theme=' + theme
      if (players[i].getAttribute('src') !== src) players[i].setAttribute('src', src)
    }
  }
  if (window.MutationObserver) {
    new MutationObserver(syncPlayers).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  }

  // A contribution graph wider than the column opens on its latest weeks,
  // as GitHub's does. Once per render, so a reader's own scroll is kept.
  function scrollGraphsToLatest() {
    var graphs = document.querySelectorAll('.gh-scroll:not([data-scrolled])')
    for (var i = 0; i < graphs.length; i++) {
      graphs[i].scrollLeft = graphs[i].scrollWidth
      graphs[i].setAttribute('data-scrolled', '')
    }
  }

  // The GitHub graph's year links switch it in place, as the HQ.training
  // chart does: the year's page is fetched (warmed on hover or touch, kept
  // for the visit) and only its graph is swapped in, with the address
  // following along. Replaced rather than pushed, because the router would
  // take a back to /wip?year= as its own navigation and drop the year. With
  // this script missing or a fetch failing, the link loads the page as usual.
  var yearPages = {}
  var yearRequest = 0

  function yearPage(href) {
    if (!yearPages[href]) {
      yearPages[href] = fetch(href, { credentials: 'same-origin' }).then(function (res) {
        if (!res.ok) throw new Error(String(res.status))
        return res.text()
      })
      yearPages[href].catch(function () { delete yearPages[href] })
    }
    return yearPages[href]
  }

  function yearLink(target) {
    return target && target.closest ? target.closest('.gh-years a[href]') : null
  }

  function warmYear(e) {
    var link = yearLink(e.target)
    if (link) yearPage(link.getAttribute('href')).catch(function () {})
  }
  document.addEventListener('mouseover', warmYear, { passive: true })
  document.addEventListener('touchstart', warmYear, { passive: true })
  document.addEventListener('focusin', warmYear)

  document.addEventListener('click', function (e) {
    var link = yearLink(e.target)
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    var graph = link.closest('.gh-contrib')
    if (!graph) return
    e.preventDefault()
    var href = link.getAttribute('href')
    // Pressed at once, and the graph dimmed until its year arrives.
    var links = graph.querySelectorAll('.gh-years a')
    for (var i = 0; i < links.length; i++) {
      if (links[i] === link) links[i].setAttribute('aria-current', 'true')
      else links[i].removeAttribute('aria-current')
    }
    graph.setAttribute('aria-busy', 'true')
    var request = ++yearRequest
    var wasFocused = document.activeElement === link
    yearPage(href).then(function (html) {
      if (request !== yearRequest) return
      var next = new DOMParser().parseFromString(html, 'text/html').querySelector('.gh-contrib')
      if (!next || !graph.isConnected) throw new Error('no graph')
      var adopted = document.adoptNode(next)
      graph.replaceWith(adopted)
      scrollGraphsToLatest()
      history.replaceState(history.state, '', href)
      if (wasFocused) {
        var current = adopted.querySelector('.gh-years a[aria-current="true"]')
        if (current) current.focus()
      }
    }).catch(function () {
      if (request === yearRequest) location.href = href
    })
  })

  var lastWarmedPath = ''

  function init() {
    updateNav()
    initAppsFilter()
    initBlogFilter()
    initProjectFilter()
    initCodeCopy()
    initHeadingAnchors()
    initCommentForm()
    loadHqCharts()
    syncPlayers()
    scrollGraphsToLatest()
    if (lastWarmedPath !== location.pathname) {
      lastWarmedPath = location.pathname
      scheduleWarm()
    }
  }
  window.__siteChromeInit = init

  function observeMain() {
    if (!window.MutationObserver) return
    var target = document.getElementById('main-content') || document.body
    if (!target) return
    var queued = false
    new MutationObserver(function () {
      if (queued) return
      queued = true
      setTimeout(function () { queued = false; init() }, 0)
    }).observe(target, { childList: true, subtree: true })
  }

  if (document.readyState !== 'loading') {
    init()
    observeMain()
  }
  else {
    document.addEventListener('DOMContentLoaded', function () {
      init()
      observeMain()
    })
  }
  window.addEventListener('stx:load', init)
})()
