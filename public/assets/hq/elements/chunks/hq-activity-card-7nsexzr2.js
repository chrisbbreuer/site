// resources/elements/.stx-library-runtime.ts
var HTMLElementBase = globalThis.HTMLElement || class {
};
var escapeHTML = (value) => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
var valueAt = (host, path) => {
  const parts = path.trim().split(".");
  if (parts[0] === "this")
    parts.shift();
  if (!parts.length)
    return host;
  const first = parts.shift();
  let value = host._values && Object.prototype.hasOwnProperty.call(host._values, first) ? host._values[first] : host[first];
  for (const part of parts)
    value = value?.[part];
  return typeof value === "function" ? value.call(host) : value;
};
var deserialize = (value, type, fallback) => {
  if (value === null)
    return type === "boolean" ? false : fallback;
  if (type === "boolean")
    return value !== "false" && value !== "0";
  if (type === "number")
    return Number(value);
  if (type === "object" || type === "array") {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }
  return value;
};
var serialize = (value, type) => {
  if (value == null || value === false)
    return null;
  if (type === "boolean")
    return "";
  if (type === "object" || type === "array")
    return JSON.stringify(value);
  return String(value);
};
var cloneDefault = (value, type) => {
  if (value == null || type !== "object" && type !== "array")
    return value;
  if (typeof structuredClone === "function")
    return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
};
var defaultFor = (property) => cloneDefault(property.default ?? { string: "", number: 0, boolean: false, object: {}, array: [] }[property.type], property.type);

class StxElement2 extends HTMLElementBase {
  static definition = {};
  static get observedAttributes() {
    return this.definition.observedAttributes || [];
  }
  constructor() {
    super();
    this._values = Object.create(null);
    this._reflecting = false;
    this._connected = false;
    this._hasConnected = false;
    this._initializing = false;
    this._updatePending = false;
    this._listeners = new Map;
    this._scopeStates = [];
    this._scopeDerived = [];
    this._scopeEffects = [];
    this._scopeSubscriptions = [];
    this._scopeMounts = [];
    this._scopeDestroys = [];
    this._scopeConnectionDestroys = [];
    this._scopeMountCleanups = [];
    const definition = this.constructor.definition;
    for (const [name, property] of Object.entries(definition.properties || {})) {
      this._values[name] = defaultFor(property);
    }
    if (definition.shadowMode && this.attachShadow && !this.shadowRoot) {
      this._closedRoot = this.attachShadow({ mode: definition.shadowMode });
    }
  }
  get updateComplete() {
    return this._updateComplete || Promise.resolve();
  }
  get renderRoot() {
    return this._closedRoot || this.shadowRoot || this;
  }
  connectedCallback() {
    if (this._connected)
      return;
    this._connected = true;
    this._initializing = true;
    const definition = this.constructor.definition;
    for (const [name, property] of Object.entries(definition.properties || {})) {
      const attribute = property.attribute === false ? null : property.attribute || name.replace(/[A-Z]/g, (letter) => "-" + letter.toLowerCase());
      if (attribute && this.hasAttribute?.(attribute))
        this._values[name] = deserialize(this.getAttribute(attribute), property.type, defaultFor(property));
    }
    for (const name of Object.keys(definition.properties || {}))
      this._upgradeProperty(name);
    this._initializing = false;
    const root = this.renderRoot;
    const hasMarkup = [...root.childNodes || []].some((node) => node.nodeType !== 3 || node.textContent.trim());
    const firstConnection = !this._hasConnected;
    if (!(firstConnection && definition.progressive && hasMarkup))
      this._render();
    else {
      if (typeof this.render === "function")
        this.render(RENDER_HELPERS);
      this._upgradeDeclarativeEvents();
    }
    this._bindEvents();
    if (firstConnection) {
      this._hasConnected = true;
      this.setAttribute?.("hydrated", "");
      this.dispatchEvent?.(new CustomEvent("stx:hydrated", { bubbles: true, composed: true }));
    }
    this._runScopeMounts();
    try {
      this.onConnect?.();
    } catch (error) {
      console.error("[stx] onConnect failed", error);
    }
  }
  disconnectedCallback() {
    this._connected = false;
    try {
      this.onDisconnect?.();
    } catch (error) {
      console.error("[stx] onDisconnect failed", error);
    } finally {
      this._disposeScopeEffects();
      for (const dispose of this._scopeSubscriptions.splice(0)) {
        try {
          dispose?.();
        } catch (error) {
          console.error("[stx] scope subscription cleanup failed", error);
        }
      }
      for (const cleanup of [...this._scopeDestroys.splice(0), ...this._scopeConnectionDestroys.splice(0), ...this._scopeMountCleanups.splice(0)]) {
        try {
          cleanup();
        } catch (error) {
          console.error("[stx] scope cleanup failed", error);
        }
      }
      for (const [event, entry] of this._listeners) {
        if (typeof entry === "function")
          this.renderRoot.removeEventListener(event, entry);
        else
          this.renderRoot.removeEventListener(event, entry.listener, entry.capture);
      }
      this._listeners.clear();
    }
  }
  attributeChangedCallback(attribute, oldValue, newValue) {
    if (oldValue === newValue || this._reflecting)
      return;
    const definition = this.constructor.definition;
    const name = definition.attributeToProperty?.[attribute];
    if (!name)
      return;
    const property = definition.properties[name];
    const value = deserialize(newValue, property.type, defaultFor(property));
    if (!Object.is(this._values[name], value)) {
      this._values[name] = value;
      this.requestUpdate();
    }
  }
  _props() {
    return this._values;
  }
  requestUpdate() {
    if (!this._connected || this._initializing || this._updatePending)
      return this.updateComplete;
    this._updatePending = true;
    this._updateComplete = new Promise((resolve) => {
      queueMicrotask(() => {
        this._updatePending = false;
        if (this._connected)
          this._render();
        resolve();
      });
    });
    return this._updateComplete;
  }
  emit(name, detail, options = {}) {
    return this.dispatchEvent(new CustomEvent(name, {
      detail,
      bubbles: true,
      composed: true,
      ...options
    }));
  }
  _disposeScopeEffects() {
    for (const dispose of this._scopeEffects.splice(0)) {
      try {
        dispose();
      } catch (error) {
        console.error("[stx] effect cleanup failed", error);
      }
    }
  }
  _runScopeMounts() {
    for (const mount of this._scopeMounts) {
      try {
        const cleanup = mount();
        if (typeof cleanup === "function")
          this._scopeMountCleanups.push(cleanup);
      } catch (error) {
        console.error("[stx] onMount failed", error);
      }
    }
  }
  _emitScope(name, ...args) {
    return this.emit(name, args.length === 1 ? args[0] : args, { cancelable: true });
  }
  _callScopeMethod(name, args) {
    if (!this._scopeRenderDepth && (!this._scopeMethods || this._updatePending))
      this.render(RENDER_HELPERS);
    return this._scopeMethods[name].apply(this, args);
  }
  _upgradeProperty(name) {
    if (!Object.prototype.hasOwnProperty.call(this, name))
      return;
    const value = this[name];
    delete this[name];
    this[name] = value;
  }
  _upgradeDeclarativeEvents() {
    for (const element of this.renderRoot.querySelectorAll?.("*") || []) {
      const names = element.getAttributeNames?.() || [...element.attributes || []].filter(Boolean).map((attribute) => attribute.name);
      for (const attributeName of names) {
        if (!attributeName?.startsWith("@"))
          continue;
        const [event, ...modifiers] = attributeName.slice(1).split(".");
        element.setAttribute("data-stx-on-" + event, element.getAttribute(attributeName));
        if (modifiers.length)
          element.setAttribute("data-stx-mod-" + event, modifiers.join(" "));
        element.removeAttribute(attributeName);
      }
    }
  }
  _bindEvents() {
    const nonBubbling = new Set(["focus", "blur", "mouseenter", "mouseleave", "scroll", "load", "error"]);
    for (const event of this.constructor.definition.eventTypes || []) {
      if (this._listeners.has(event))
        continue;
      const capture = nonBubbling.has(event);
      const listener = ($event) => {
        const selector = "[data-stx-on-" + event + "]";
        const target = $event.target?.closest?.(selector);
        if (!target || !this.renderRoot.contains(target))
          return;
        const modifiers = (target.getAttribute("data-stx-mod-" + event) || "").split(" ");
        if (modifiers.includes("self") && target !== $event.target)
          return;
        if (modifiers.includes("prevent"))
          $event.preventDefault();
        if (modifiers.includes("stop"))
          $event.stopPropagation();
        const method = target.getAttribute("data-stx-on-" + event);
        if (this._handlers?.[method])
          this._handlers[method]($event);
        else if (typeof this[method] === "function")
          this[method]($event);
      };
      this.renderRoot.addEventListener(event, listener, capture);
      this._listeners.set(event, { listener, capture });
    }
  }
  _render() {
    const definition = this.constructor.definition;
    const root = this.renderRoot;
    const active = root.activeElement || (root.contains?.(globalThis.document?.activeElement) ? globalThis.document.activeElement : null);
    const focusAttribute = active?.getAttribute?.("data-key") ? "data-key" : active?.id ? "id" : "name";
    const focusKey = active?.getAttribute?.(focusAttribute);
    const focusValue = focusAttribute === "name" && active?.type === "radio" ? active.value : null;
    const selectionStart = active?.selectionStart, selectionEnd = active?.selectionEnd;
    const selection = Number.isInteger(selectionStart) && Number.isInteger(selectionEnd) ? [selectionStart, selectionEnd, active.selectionDirection] : null;
    let html = typeof this.render === "function" ? this.render(RENDER_HELPERS) : definition.template.replace(new RegExp("\\{!!\\s*([\\w$.]+)\\s*!!\\}", "g"), (_match, expression) => String(valueAt(this, expression) ?? "")).replace(new RegExp("\\{\\{\\s*([\\w$.]+)\\s*\\}\\}", "g"), (_match, expression) => escapeHTML(valueAt(this, expression)));
    if (definition.shadowMode && definition.styles)
      html = "<style>" + definition.styles + "</style>" + html;
    root.innerHTML = html;
    this._applyBindings();
    this._bindEvents();
    if (focusKey) {
      const escaped = globalThis.CSS?.escape ? globalThis.CSS.escape(focusKey) : focusKey.replace(/["\\]/g, "$&");
      const selector = "[" + focusAttribute + '="' + escaped + '"]';
      const next = focusValue === null ? root.querySelector(selector) : [...root.querySelectorAll(selector)].find((element) => element.type === "radio" && element.value === focusValue);
      next?.focus?.();
      if (selection && Number.isInteger(next?.selectionStart) && Number.isInteger(next?.selectionEnd) && typeof next?.setSelectionRange === "function")
        next.setSelectionRange(selection[0], selection[1], selection[2] || "none");
    }
    this.dispatchEvent?.(new CustomEvent("stx:updated", { bubbles: false }));
  }
  _applyBindingValue(element, name, value) {
    if (name === "class")
      element.className = value || "";
    else if (name === "style" && value !== null && typeof value === "object") {
      Object.assign(element.style, value);
    } else if (typeof value === "boolean") {
      element.toggleAttribute(name, value);
      if (name in element)
        element[name] = value;
    } else if (value == null || value === false)
      element.removeAttribute(name);
    else
      element.setAttribute(name, String(value));
  }
  _applyBindings() {
    if (Array.isArray(this._bindings)) {
      for (let i = 0;i < this._bindings.length; i++) {
        const [id, name, value] = this._bindings[i];
        const element = this.renderRoot.querySelector("[data-stx-bind-" + id + '="' + i + '"]');
        if (!element)
          continue;
        this._applyBindingValue(element, name, value);
      }
      return;
    }
    for (const binding of this.constructor.definition.bindings || []) {
      const element = this.renderRoot.querySelector("[data-stx-bind-" + binding.id + "]");
      if (!element)
        continue;
      this._applyBindingValue(element, binding.name, valueAt(this, binding.expression));
    }
  }
}
var RENDER_HELPERS = {
  escape: escapeHTML,
  raw: (value) => String(value ?? ""),
  values: (value) => value == null ? [] : value[Symbol.iterator] ? value : Object.values(value),
  entries: (value) => value == null ? [] : Array.isArray(value) ? value.entries() : Object.entries(value),
  valueAt
};
function defineComponent2(Component, definition) {
  const properties = definition.properties || {};
  const attributeToProperty = {};
  const observedAttributes = [];
  for (const [name, property] of Object.entries(properties)) {
    const attribute = property.attribute === false ? null : property.attribute || name.replace(/[A-Z]/g, (letter) => "-" + letter.toLowerCase());
    if (attribute) {
      attributeToProperty[attribute] = name;
      observedAttributes.push(attribute);
    }
    if (name in HTMLElementBase.prototype) {
      if (!attribute)
        throw new TypeError('STX prop "' + name + '" overlaps the native DOM API and needs an attribute binding');
      continue;
    }
    Object.defineProperty(Component.prototype, name, {
      configurable: true,
      enumerable: true,
      get() {
        return this._values[name];
      },
      set(value) {
        const oldValue = this._values[name];
        if (Object.is(oldValue, value))
          return;
        this._values[name] = value;
        if (property.reflect && attribute && !this._reflecting) {
          const serialized = serialize(value, property.type);
          this._reflecting = true;
          if (serialized === null)
            this.removeAttribute(attribute);
          else
            this.setAttribute(attribute, serialized);
          this._reflecting = false;
        }
        this.requestUpdate();
        this.dispatchEvent?.(new CustomEvent(name + "-changed", {
          detail: { value, oldValue },
          bubbles: true,
          composed: true
        }));
      }
    });
  }
  Component.definition = { ...definition, attributeToProperty, observedAttributes };
  const registry = globalThis.customElements || globalThis.window?.customElements;
  if (registry && !registry.get(definition.tag)) {
    registry.define(definition.tag, Component);
  }
  return Component;
}

export { StxElement2, defineComponent2 };
