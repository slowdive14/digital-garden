// Runs the small interactive drawings notes carry as ```dataviewjs blocks.
// Obsidian runs those through the Dataview plugin; here the sync leaves the code
// in <div class="note-widget" data-code> and this gives it the few parts of `dv`
// that a drawing needs. Code that asks the vault for notes (dv.pages, app.*) cannot
// work on the site and is left out by the sync.
// The code comes only from the garden's own notes, never from visitors.
// NOTE: Quartz's inline loader strips the first occurrence of the e-x-p-o-r-t
// keyword from this file, so that word must not appear anywhere in it.

type ElOptions = string | { text?: string; cls?: string | string[]; attr?: Record<string, string> }

function createEl(parent: HTMLElement, tag: string, o?: ElOptions) {
  const el = document.createElement(tag) as HTMLElement
  const opts = typeof o === "string" ? { cls: o } : (o ?? {})
  if (opts.text) el.textContent = opts.text
  if (opts.cls) el.className = [opts.cls].flat().join(" ")
  for (const [k, v] of Object.entries(opts.attr ?? {})) el.setAttribute(k, v)
  // Obsidian adds these helpers to every element.
  Object.assign(el, helpers(el))
  parent.append(el)
  return el
}
const helpers = (el: HTMLElement) => ({
  createEl: (tag: string, o?: ElOptions) => createEl(el, tag, o),
  createDiv: (o?: ElOptions) => createEl(el, "div", o),
  createSpan: (o?: ElOptions) => createEl(el, "span", o),
})

function runWidgets() {
  for (const box of document.querySelectorAll<HTMLElement>("article .note-widget[data-code]")) {
    box.replaceChildren()
    Object.assign(box, helpers(box))
    const el = (tag: string, text: unknown) => createEl(box, tag, { text: String(text) })
    const dv = {
      container: box,
      el,
      paragraph: (t: unknown) => el("p", t),
      span: (t: unknown) => el("span", t),
      header: (level: number, t: unknown) => el(`h${level}`, t),
    }
    try {
      new Function("dv", box.dataset.code!)(dv)
    } catch (err) {
      console.error("note widget:", err)
      box.replaceChildren()
      el("p", "이 그림은 웹에서 실행하지 못했습니다.")
    }
  }
}

const widgetWin = window as unknown as { __noteWidgetReady?: boolean }
if (!widgetWin.__noteWidgetReady) {
  widgetWin.__noteWidgetReady = true
  document.addEventListener("nav", runWidgets)
}
