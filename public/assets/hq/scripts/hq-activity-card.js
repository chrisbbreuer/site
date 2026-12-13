/**
 * <hq-activity-card> - an HQ.training activity map or share card for any web page.
 *
 *   <script src="https://hq.training/assets/scripts/hq-activity-card.js" defer></script>
 *   <hq-activity-card activity="YOUR_PUBLIC_ID" format="compact" theme="auto"></hq-activity-card>
 *
 * Attributes
 *   activity  required - the activity's public id from its share link
 *   format    og (1200x630, default) | compact (640x440) | map (640x400) | story (1080x1920)
 *   theme     dark (default) | light | auto (follows OS) | class (follows <html class="dark"> / data-theme)
 *   units     metric | imperial (omit for the activity's own units)
 *   backdrop  none | photo | coast | mountains | sunset | dusk | granite | summit | ember (og/story PNG)
 *   media     png | svg (defaults to svg for compact/map, png for og/story)
 *   profile   "true" overlays the elevation profile on format="map"
 *   api       another HQ.training origin or proxy path
 *   href      custom link target (defaults to the activity page)
 *   target    _blank (default) | _self
 *   alt       custom alternative text
 *   loading   eager (default) | lazy
 *
 * ## This file is a loader
 *
 * The element itself is resources/elements/activity-card.stx, compiled to a
 * custom element by scripts/build-elements.ts. Keep this a pure loader.
 */
(() => {
  if (typeof window === 'undefined' || !window.customElements || window.customElements.get('hq-activity-card'))
    return

  const here = document.currentScript && document.currentScript.src
  const module = new URL('../elements/hq-activity-card.js', here || window.location.href).href

  import(module).catch((cause) => {
    console.error('[hq-activity-card] could not load', module, cause)
  })
})()
