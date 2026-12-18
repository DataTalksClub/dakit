/* dakit 0.2.0 f9efd32 */
/* dakit record detail (docs/record-detail.md): one record on a page, in a
   dialog body or in a split detail pane, always in the same order: the way
   back, what it is, where it stands, the one next step, the facts, then
   sections and history.

     dakitRecord.headMarkup({ back, context, title, status, facts, primary, secondary, more })
     dakitRecord.nextMarkup({ text, meta, action })          the next step, said once
     dakitRecord.factsMarkup([[term, value], ...])           .dk-dl key facts
     dakitRecord.sectionMarkup({ title, bodyHtml })          a titled section
     dakitRecord.disclosureMarkup({ title, meta, bodyHtml }) secondary material, closed
     dakitRecord.markup({ headHtml, nextHtml, asideHtml, mainHtml })
     dakitRecord.head(options) / next(options) / disclosure(options)   DOM twins

   The builder holds the action rules so a screen cannot drift from them:
   one filled primary, at most two secondary buttons, everything else (and
   every destructive action) in the More menu, danger items last. Building a
   More menu arms one delegated listener per document: the trigger toggles
   it, Escape and an outside press close it, arrow keys move between items.

   Text options are escaped. Options ending in `Html` take markup the app
   built. `attributes` takes application-authored attribute markup only.

   Classic script with an idempotent global guard, like collection.js. Pass
   `document` to build into another document (tests, iframes). */
(function () {
  "use strict";
  if (globalThis.dakitRecord) return;

  var BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
  var CHEVRON = '<svg class="dk-disclosure__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
  var DOTS = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>';
  var TONES = { success: 1, warning: 1, danger: 1, info: 1 };
  var MAX_SECONDARY = 2;
  var armed = typeof WeakSet === "function" ? new WeakSet() : null;

  function escape(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function docOf(options) { return (options && options.document) || globalThis.document; }
  function list(value) { return value == null ? [] : (Array.isArray(value) ? value : [value]).filter(Boolean); }
  function attrs(value) { return value ? " " + value : ""; }

  function closeMenu(trigger, focus) {
    var menu = trigger.parentNode && trigger.parentNode.querySelector(".dk-menu");
    if (menu) menu.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    if (focus) trigger.focus();
  }
  function openTriggers(doc) {
    return Array.prototype.slice.call(doc.querySelectorAll('[data-dk-record-more][aria-expanded="true"]'));
  }

  // One delegated listener per document runs every More menu on it.
  function installMenus(doc) {
    doc = doc || globalThis.document;
    if (!doc || typeof doc.addEventListener !== "function" || !armed || armed.has(doc)) return;
    armed.add(doc);
    doc.addEventListener("click", function (event) {
      var target = event.target;
      if (!target || typeof target.closest !== "function") return;
      var trigger = target.closest("[data-dk-record-more]");
      if (trigger) {
        var wasOpen = trigger.getAttribute("aria-expanded") === "true";
        openTriggers(doc).forEach(function (other) { closeMenu(other, false); });
        if (wasOpen || trigger.disabled) return;
        var menu = trigger.parentNode.querySelector(".dk-menu");
        if (!menu) return;
        menu.hidden = false;
        trigger.setAttribute("aria-expanded", "true");
        var first = menu.querySelector(".dk-menu__item:not([disabled])");
        if (first) first.focus();
        return;
      }
      // Choosing an item closes the menu; the item's own handler still runs.
      var item = target.closest(".dk-record__more .dk-menu__item");
      if (item) openTriggers(doc).forEach(function (other) { closeMenu(other, false); });
    });
    doc.addEventListener("pointerdown", function (event) {
      var target = event.target;
      openTriggers(doc).forEach(function (trigger) {
        if (!trigger.parentNode.contains(target)) closeMenu(trigger, false);
      });
    }, true);
    doc.addEventListener("keydown", function (event) {
      var open = openTriggers(doc)[0];
      if (!open) return;
      var menu = open.parentNode.querySelector(".dk-menu");
      if (event.key === "Escape") {
        // The menu closes first; a dialog around it stays open.
        event.preventDefault();
        event.stopPropagation();
        closeMenu(open, true);
        return;
      }
      if (event.key === "Tab") { closeMenu(open, false); return; }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "Home" && event.key !== "End") return;
      var items = Array.prototype.slice.call(menu.querySelectorAll(".dk-menu__item:not([disabled])"));
      if (!items.length) return;
      event.preventDefault();
      var at = items.indexOf(doc.activeElement);
      var next = event.key === "Home" ? 0
        : event.key === "End" ? items.length - 1
        : event.key === "ArrowDown" ? (at + 1) % items.length
        : (at <= 0 ? items.length - 1 : at - 1);
      items[next].focus();
    }, true);
  }

  // Sort actions into the three slots. A destructive action never sits in
  // the button row, and a third secondary button moves into the menu.
  function arrange(options) {
    var o = options || {};
    var secondary = [];
    var more = [];
    list(o.secondary).forEach(function (action) {
      if (action.danger || secondary.length >= MAX_SECONDARY) more.push(action);
      else secondary.push(action);
    });
    list(o.more).forEach(function (action) { more.push(action); });
    var calm = more.filter(function (action) { return !action.danger; });
    var danger = more.filter(function (action) { return action.danger; });
    return { primary: o.primary || null, secondary: secondary, more: calm.concat(danger) };
  }

  function buttonMarkup(action, variant) {
    var cls = "dk-button dk-button--" + variant + (action.className ? " " + escape(action.className) : "");
    if (action.href) return '<a class="' + cls + '" href="' + escape(action.href) + '"' + attrs(action.attributes) + ">" + escape(action.label) + "</a>";
    return '<button type="button" class="' + cls + '"' + (action.disabled ? " disabled" : "") + attrs(action.attributes) + ">" + escape(action.label) + "</button>";
  }
  function itemMarkup(action) {
    var cls = "dk-menu__item" + (action.danger ? " dk-menu__item--danger" : "");
    if (action.href) return '<a class="' + cls + '" role="menuitem" href="' + escape(action.href) + '"' + attrs(action.attributes) + ">" + escape(action.label) + "</a>";
    return '<button type="button" class="' + cls + '" role="menuitem"' + (action.disabled ? " disabled" : "") + attrs(action.attributes) + ">" + escape(action.label) + "</button>";
  }

  function actionsMarkup(options) {
    var o = options || {};
    var slots = arrange(o);
    if (!slots.primary && !slots.secondary.length && !slots.more.length) return "";
    if (slots.more.length) installMenus(docOf(o));
    return '<div class="dk-record__actions">' +
      (slots.primary ? buttonMarkup(slots.primary, "primary") : "") +
      slots.secondary.map(function (action) { return buttonMarkup(action, "secondary"); }).join("") +
      (slots.more.length
        ? '<div class="dk-record__more"><button type="button" class="dk-button dk-button--secondary dk-record__more-trigger" data-dk-record-more aria-haspopup="menu" aria-expanded="false" aria-label="' +
          escape(o.moreLabel || "More actions") + '" title="' + escape(o.moreLabel || "More actions") + '">' + DOTS +
          '</button><div class="dk-menu" role="menu" hidden>' + slots.more.map(itemMarkup).join("") + "</div></div>"
        : "") +
      "</div>";
  }

  function backMarkup(back) {
    if (!back) return "";
    var inner = BACK + "<span>" + escape(back.label) + "</span>";
    return back.href
      ? '<a class="dk-record__back" href="' + escape(back.href) + '"' + attrs(back.attributes) + ">" + inner + "</a>"
      : '<button type="button" class="dk-record__back"' + attrs(back.attributes) + ">" + inner + "</button>";
  }

  // status: the lifecycle state as one badge (a second only for an
  // exceptional state). facts: at most three plain values beside it.
  function stateMarkup(options) {
    var o = options || {};
    var parts = list(o.status).slice(0, 2).map(function (status) {
      var s = typeof status === "string" ? { label: status } : status;
      return '<span class="dk-badge' + (TONES[s.tone] ? " dk-badge--" + s.tone : "") + '"' + attrs(s.attributes) + ">" + escape(s.label) + "</span>";
    }).concat(list(o.facts).slice(0, 3).map(function (fact) {
      var f = typeof fact === "string" ? { text: fact } : fact;
      return '<span class="dk-record__fact' + (f.data ? " dk-record__fact--data" : "") + '"' + attrs(f.attributes) + ">" + escape(f.text) + "</span>";
    }));
    if (o.stateHtml) parts.push(o.stateHtml);
    return parts.length ? '<p class="dk-record__state">' + parts.join("") + "</p>" : "";
  }

  function headMarkup(options) {
    var o = options || {};
    var level = /^h[1-6]$/.test(o.level || "") ? o.level : "h1";
    var context = o.contextHtml || (o.context ? escape(o.context) : "");
    return '<header class="dk-record__head' + (o.className ? " " + escape(o.className) : "") + '">' +
      backMarkup(o.back) +
      '<div class="dk-record__bar"><div class="dk-record__identity">' +
      (context ? '<p class="dk-record__context">' + context + "</p>" : "") +
      "<" + level + ' class="dk-record__title"' + attrs(o.titleAttributes) + ">" + escape(o.title) + "</" + level + ">" +
      stateMarkup(o) + "</div>" + actionsMarkup(o) + "</div></header>";
  }

  function nextMarkup(options) {
    var o = options || {};
    var action = o.actionHtml || (o.action ? buttonMarkup(o.action, o.action.variant || "secondary") : "");
    return '<div role="group" class="dk-next' + (o.idle ? " dk-next--idle" : "") + '" aria-label="' + escape(o.label || "Next") + '"' + attrs(o.attributes) + ">" +
      '<div class="dk-next__body"><span class="dk-next__label">' + escape(o.label || "Next") + "</span>" +
      '<p class="dk-next__text">' + escape(o.text) + "</p>" +
      (o.meta ? '<p class="dk-next__meta">' + escape(o.meta) + "</p>" : "") + (o.detailHtml || "") + "</div>" +
      (action ? '<div class="dk-next__actions">' + action + "</div>" : "") + "</div>";
  }

  // rows: [term, value]; value is text, or { html } for markup, or
  // { text, data: true } for a machine value. Empty values are dropped: a
  // facts list never shows a blank cell.
  function factsMarkup(rows, options) {
    var o = options || {};
    var body = list(rows).map(function (row) {
      var value = row[1];
      if (value == null || value === "") return "";
      var html = typeof value === "object"
        ? (value.html != null ? value.html : (value.data ? '<span class="dk-mono">' + escape(value.text) + "</span>" : escape(value.text)))
        : escape(value);
      return html ? "<dt>" + escape(row[0]) + "</dt><dd>" + html + "</dd>" : "";
    }).join("");
    return body ? '<dl class="dk-dl' + (o.className ? " " + escape(o.className) : "") + '"' + attrs(o.attributes) + ">" + body + "</dl>" : "";
  }

  function sectionMarkup(options) {
    var o = options || {};
    var level = /^h[1-6]$/.test(o.level || "") ? o.level : "h2";
    var title = "<" + level + ' class="dk-record__section-title"' + (o.titleId ? ' id="' + escape(o.titleId) + '"' : "") + ">" + escape(o.title) + "</" + level + ">";
    var head = o.meta || o.actionsHtml
      ? '<div class="dk-record__section-head">' + title +
        (o.meta ? '<span class="dk-record__section-meta">' + escape(o.meta) + "</span>" : "") + (o.actionsHtml || "") + "</div>"
      : title;
    return '<section class="dk-record__section' + (o.className ? " " + escape(o.className) : "") + '" aria-label="' + escape(o.label || o.title) + '"' +
      attrs(o.attributes) + ">" + head + (o.bodyHtml || "") + "</section>";
  }

  function disclosureMarkup(options) {
    var o = options || {};
    return '<details class="dk-disclosure' + (o.className ? " " + escape(o.className) : "") + '"' + (o.open ? " open" : "") + attrs(o.attributes) + ">" +
      "<summary>" + CHEVRON + '<span class="dk-disclosure__title">' + escape(o.title) + "</span>" +
      (o.meta ? '<span class="dk-disclosure__meta">' + escape(o.meta) + "</span>" : "") + "</summary>" +
      '<div class="dk-disclosure__body">' + (o.bodyHtml || "") + "</div></details>";
  }

  function markup(options) {
    var o = options || {};
    var aside = Boolean(o.asideHtml);
    return '<article class="dk-record' + (aside ? " dk-record--aside" : "") + (o.className ? " " + escape(o.className) : "") + '"' + attrs(o.attributes) + ">" +
      (o.headHtml || "") + (o.nextHtml || "") +
      '<div class="dk-record__body">' + (aside ? '<aside class="dk-record__aside">' + o.asideHtml + "</aside>" : "") +
      '<div class="dk-record__main">' + (o.mainHtml || "") + "</div></div></article>";
  }

  // DOM twins: the same markup, parsed, with onClick handlers attached in
  // document order (primary, secondary, then menu items).
  function parse(doc, html) {
    var holder = doc.createElement("template");
    holder.innerHTML = html;
    return holder.content.firstElementChild;
  }
  function head(options) {
    var o = options || {};
    var doc = docOf(o);
    var el = parse(doc, headMarkup(o));
    var slots = arrange(o);
    var back = el.querySelector(".dk-record__back");
    if (back && o.back && o.back.onClick) back.addEventListener("click", o.back.onClick);
    var buttons = el.querySelectorAll(".dk-record__actions > .dk-button");
    var ordered = (slots.primary ? [slots.primary] : []).concat(slots.secondary);
    ordered.forEach(function (action, index) {
      if (action.onClick && buttons[index]) buttons[index].addEventListener("click", action.onClick);
    });
    var items = el.querySelectorAll(".dk-record__more .dk-menu__item");
    slots.more.forEach(function (action, index) {
      if (action.onClick && items[index]) items[index].addEventListener("click", action.onClick);
    });
    return el;
  }
  function next(options) {
    var o = options || {};
    var el = parse(docOf(o), nextMarkup(o));
    var button = el.querySelector(".dk-next__actions > .dk-button");
    if (button && o.action && o.action.onClick) button.addEventListener("click", o.action.onClick);
    return el;
  }
  // `body` is a node (or nodes) the app built; it lands in the disclosure body.
  function disclosure(options) {
    var o = options || {};
    var el = parse(docOf(o), disclosureMarkup(o));
    var body = el.querySelector(".dk-disclosure__body");
    list(o.body).forEach(function (node) { body.append(node); });
    if (o.onToggle) el.addEventListener("toggle", function () { o.onToggle(el.open); });
    return el;
  }

  globalThis.dakitRecord = {
    markup: markup,
    head: head,
    headMarkup: headMarkup,
    actionsMarkup: actionsMarkup,
    next: next,
    nextMarkup: nextMarkup,
    factsMarkup: factsMarkup,
    sectionMarkup: sectionMarkup,
    disclosure: disclosure,
    disclosureMarkup: disclosureMarkup,
    arrange: arrange,
    installMenus: installMenus,
  };
})();
