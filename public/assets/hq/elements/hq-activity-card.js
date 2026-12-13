import {
  StxElement2,
  defineComponent2
} from "./chunks/hq-activity-card-7nsexzr2.js";

// resources/functions/activity-images.ts
var ACTIVITY_IMAGE_REVISION = 5;
function activityImagePath(publicId, file) {
  return `/a/${encodeURIComponent(publicId)}/${file}${file.includes("?") ? "&" : "?"}render=${ACTIVITY_IMAGE_REVISION}`;
}

// resources/elements/.stx-library-hq-activity-card.ts
class ActivityCard extends StxElement2 {
  onConnect(...args) {
    return this._callScopeMethod("onConnect", args);
  }
  onDisconnect(...args) {
    return this._callScopeMethod("onDisconnect", args);
  }
  render(__helpers) {
    this._scopeRenderDepth = (this._scopeRenderDepth || 0) + 1;
    try {
      let onConnect = function() {
        this._theme = new MutationObserver(() => this.syncTheme());
        this._onMedia = () => this.syncTheme();
        this._media = typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null;
        this._media?.addEventListener?.("change", this._onMedia);
        this.syncTheme();
      }, onDisconnect = function() {
        this._theme?.disconnect();
        this._media?.removeEventListener?.("change", this._onMedia);
      };
      const { escape: __escape, raw: __raw, values: __values, entries: __entries, valueAt: __valueAt } = __helpers;
      const { activity, format, theme, units, backdrop, media, profile, api, href, target, alt, loading } = this._props();
      const origin = String(api || new URL("../..", import.meta.url).href).replace(/\/+$/, "");
      const normalizedFormat = format === "story" || format === "compact" || format === "map" ? format : "og";
      const dims = normalizedFormat === "story" ? [1080, 1920] : normalizedFormat === "compact" ? [640, 440] : normalizedFormat === "map" ? [640, 400] : [1200, 630];
      const width = dims[0];
      const height = dims[1];
      const ext = media === "svg" ? "svg" : "png";
      const resolveTheme = () => {
        if (theme === "light" || theme === "dark")
          return theme;
        if (theme === "class" && typeof document !== "undefined") {
          const root = document.documentElement;
          if (root?.getAttribute("data-theme") === "light")
            return "light";
          if (root?.classList.contains("dark") || root?.getAttribute("data-theme") === "dark")
            return "dark";
          return "light";
        }
        if (theme === "auto" && typeof window !== "undefined" && typeof window.matchMedia === "function") {
          return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        }
        return "dark";
      };
      this.syncTheme = () => {
        if (theme === "class" && typeof document !== "undefined") {
          this._theme?.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
        } else {
          this._theme?.disconnect();
        }
        const next = resolveTheme();
        const changed = this._resolvedTheme && this._resolvedTheme !== next;
        this._resolvedTheme = next;
        this.setAttribute("data-resolved-theme", next);
        if (changed)
          this.requestUpdate();
      };
      const activeTheme = resolveTheme();
      this._resolvedTheme = activeTheme;
      const params = new URLSearchParams;
      if (units === "metric" || units === "imperial")
        params.set("units", units);
      if (activeTheme === "light" || activeTheme === "dark")
        params.set("theme", activeTheme);
      if (backdrop && (normalizedFormat === "og" || normalizedFormat === "story") && ext === "png")
        params.set("bg", backdrop);
      if (normalizedFormat === "map" && (profile === "true" || profile === "1" || profile === ""))
        params.set("profile", "true");
      const fileStem = normalizedFormat === "og" && ext === "svg" ? "card" : normalizedFormat;
      const query = params.toString();
      const src = activity ? `${origin}/api${activityImagePath(activity, `${fileStem}.${ext}${query ? `?${query}` : ""}`)}` : "";
      const link = href || (activity ? `${origin}/a/${activity}` : "");
      const linkTarget = target || "_blank";
      const linkRel = linkTarget === "_blank" ? "noopener noreferrer" : "";
      const german = typeof document !== "undefined" && /^de\b/i.test(document.documentElement?.lang || "");
      const label = alt || (german ? "Streckenkarte und Zusammenfassung einer aufgezeichneten Aktivität" : "Route map and summary for a recorded activity");
      this._scopeMethods = { onConnect, onDisconnect };
      let out = "";
      out += '<a class="card" part="card" href="';
      out += __escape(link);
      out += '" target="';
      out += __escape(linkTarget);
      out += '" rel="';
      out += __escape(linkRel);
      out += `">
          <div class="media" part="media">
            <img class="shot" part="image" src="`;
      out += __escape(src);
      out += '" alt="';
      out += __escape(label);
      out += '" width="';
      out += __escape(width);
      out += '" height="';
      out += __escape(height);
      out += '" loading="';
      out += __escape(loading);
      out += `" decoding="async" />
          </div>
          <div class="body" part="body"><slot></slot></div>
        </a>`;
      return out;
    } finally {
      this._scopeRenderDepth--;
    }
  }
}
defineComponent2(ActivityCard, {
  tag: "hq-activity-card",
  template: `<a class="card" part="card" href="{{ link }}" target="{{ linkTarget }}" rel="{{ linkRel }}">
  <div class="media" part="media">
    <img class="shot" part="image" src="{{ src }}" alt="{{ label }}" width="{{ width }}" height="{{ height }}" loading="{{ loading }}" decoding="async" />
  </div>
  <div class="body" part="body"><slot></slot></div>
</a>`,
  styles: `:host {
    display: block;
    color: inherit;
  }
  :host([hidden]) { display: none; }
  .card {
    display: flex;
    flex-direction: column;
    height: 100%;
    border-radius: var(--hq-card-radius, 12px);
    border: var(--hq-card-border, 1px solid transparent);
    background: var(--hq-card-bg, transparent);
    overflow: hidden;
    text-decoration: none;
    color: inherit;
    transition: border-color 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
  }
  .card:hover {
    border-color: var(--hq-card-hover-border, var(--hq-card-border-color, transparent));
  }
  .card:focus-visible {
    outline: 1.5px solid currentColor;
    outline-offset: 2px;
  }
  .media {
    line-height: 0;
    background: var(--hq-card-placeholder, #0b1119);
  }
  :host([data-resolved-theme="light"]) .media {
    background: var(--hq-card-placeholder-light, #f6f7f9);
  }
  .shot {
    display: block;
    width: 100%;
    height: auto;
  }
  .body {
    display: block;
    padding: var(--hq-card-padding, 0);
  }`,
  shadowMode: "open",
  progressive: true,
  properties: {
    activity: {
      type: "string",
      default: "",
      reflect: true,
      description: "The activity's public id, from its share link."
    },
    format: {
      type: "string",
      default: "og",
      reflect: true,
      description: "og (1200x630 landscape, default), compact (640x440 map and stats card), map (640x400 route map), or story (1080x1920 vertical)."
    },
    theme: {
      type: "string",
      default: "dark",
      reflect: true,
      description: 'dark (default), light, auto (follows prefers-color-scheme), or class (follows a dark class or data-theme="dark" on <html>).'
    },
    units: {
      type: "string",
      default: "",
      reflect: true,
      description: "metric or imperial; otherwise the activity's own choice."
    },
    backdrop: {
      type: "string",
      default: "",
      reflect: true,
      description: "Optional backdrop preset (none, photo, coast, mountains, sunset, dusk, granite, summit, ember) for og and story PNG cards."
    },
    media: {
      type: "string",
      default: "png",
      reflect: true,
      description: "png (default, fast raster) or svg (vector)."
    },
    profile: {
      type: "string",
      default: "false",
      reflect: true,
      description: '"true" shows the elevation and temperature profile strip along the bottom of format="map".'
    },
    api: {
      type: "string",
      default: "",
      reflect: true,
      description: "Another HQ.training origin or first-party proxy path. Defaults to where this module was served from."
    },
    href: {
      type: "string",
      default: "",
      reflect: true,
      description: "Where the card links. Defaults to the activity page."
    },
    target: {
      type: "string",
      default: "_blank",
      reflect: true,
      description: "Link target (_blank default, or _self for same-site links)."
    },
    alt: {
      type: "string",
      default: "",
      reflect: true,
      description: "Alternative text, for a card whose activity the page already names."
    },
    loading: {
      type: "string",
      default: "eager",
      reflect: true,
      description: "eager (default) or lazy. A card is the content a page embedded, not a picture far down a feed, and a lazy image inside the element measurably did not load in the layout it was tested in."
    }
  },
  eventTypes: [],
  bindings: []
});
var __stx_library_hq_activity_card_default = ActivityCard;
export {
  ActivityCard,
  __stx_library_hq_activity_card_default as default
};
