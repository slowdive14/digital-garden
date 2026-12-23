// The garden map's 3D view, drawn on an ordinary 2D canvas.
//
// It used to be three.js. Chrome turns WebGL off for the rest of a session after
// its GPU process crashes, so the 3D button did nothing for some readers however
// their settings looked. About 450 dots and 1,000 lines need no GPU: this projects
// them itself, works in every browser and downloads nothing.

export type V3 = { x: number; y: number; z: number }
export type Node3 = V3 & { id: string }
export type Link3<N> = { source: N; target: N }

// ---------------------------------------------------------------------------
// Layout: the force model of d3-force, in three dimensions.

type LayoutOptions<N> = {
  charge: (n: N) => number // negative pushes apart
  distance: (l: Link3<N>) => number
  gravity: number // pull towards the middle
  ticks: number
}

/** Places the nodes (in x, y, z) and returns the settled layout at once. */
export function settle<N extends Node3>(nodes: N[], links: Link3<N>[], o: LayoutOptions<N>) {
  const n = nodes.length
  const index = new Map(nodes.map((d, i) => [d, i]))
  const p = new Float64Array(n * 3)
  const v = new Float64Array(n * 3)
  // Start on a spiral through a ball, so the result is the same every time.
  for (let i = 0; i < n; i++) {
    const r = 10 * Math.cbrt(0.5 + i)
    const roll = (i * Math.PI * (3 - Math.sqrt(5))) % (2 * Math.PI)
    const yaw = (i * Math.PI * 20) / (9 + Math.sqrt(221))
    p[i * 3] = r * Math.sin(roll) * Math.cos(yaw)
    p[i * 3 + 1] = r * Math.cos(roll)
    p[i * 3 + 2] = r * Math.sin(roll) * Math.sin(yaw)
  }
  const degree = new Float64Array(n)
  const edges = links.map((l) => {
    const s = index.get(l.source)!
    const t = index.get(l.target)!
    degree[s]++
    degree[t]++
    return { s, t, len: o.distance(l) }
  })
  const push = Float64Array.from(nodes, (d) => o.charge(d))
  const far2 = 420 * 420
  let alpha = 1
  for (let step = 0; step < o.ticks; step++) {
    alpha *= 1 - 0.0228
    for (const { s, t, len } of edges) {
      const a = s * 3
      const b = t * 3
      const dx = p[b] + v[b] - p[a] - v[a] || 1e-6
      const dy = p[b + 1] + v[b + 1] - p[a + 1] - v[a + 1] || 1e-6
      const dz = p[b + 2] + v[b + 2] - p[a + 2] - v[a + 2] || 1e-6
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz)
      const k = (((d - len) / d) * alpha) / Math.min(degree[s], degree[t])
      const bias = degree[s] / (degree[s] + degree[t])
      v[b] -= dx * k * bias
      v[b + 1] -= dy * k * bias
      v[b + 2] -= dz * k * bias
      v[a] += dx * k * (1 - bias)
      v[a + 1] += dy * k * (1 - bias)
      v[a + 2] += dz * k * (1 - bias)
    }
    for (let i = 0; i < n; i++) {
      const a = i * 3
      for (let j = i + 1; j < n; j++) {
        const b = j * 3
        const dx = p[b] - p[a]
        const dy = p[b + 1] - p[a + 1]
        const dz = p[b + 2] - p[a + 2]
        const d2 = Math.max(dx * dx + dy * dy + dz * dz, 1)
        if (d2 > far2) continue
        const ki = (push[j] * alpha) / d2
        const kj = (push[i] * alpha) / d2
        v[a] += dx * ki
        v[a + 1] += dy * ki
        v[a + 2] += dz * ki
        v[b] -= dx * kj
        v[b + 1] -= dy * kj
        v[b + 2] -= dz * kj
      }
    }
    for (let k = 0; k < n * 3; k++) {
      v[k] = (v[k] - p[k] * o.gravity * alpha) * 0.6
      p[k] += v[k]
    }
  }
  nodes.forEach((d, i) => {
    d.x = p[i * 3]
    d.y = p[i * 3 + 1]
    d.z = p[i * 3 + 2]
  })
}

// ---------------------------------------------------------------------------
// View: a camera that turns around a point, and the drawing.

export const FOV = (50 * Math.PI) / 180

// On screen a dot grows as the camera nears it, but never into a big disc.
export const dotRadius = (r: number, k: number) => Math.min(Math.max(r * k, 0.8), 15)

type ViewOptions<N> = {
  nodes: N[]
  links: Link3<N>[]
  /** Radius in layout units, colour, and whether to draw a square. */
  node: (n: N) => { r: number; color: string; square: boolean }
  /** Colour and strength of a link; undefined leaves it out. */
  link: (l: Link3<N>) => { color: string; alpha: number } | undefined
  surface: () => string
  onHover: (n: N | undefined) => void
  onClick: (n: N | undefined) => void
  onDraw: () => void
}

const sub = (a: V3, b: V3): V3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z })
const len = (a: V3) => Math.hypot(a.x, a.y, a.z)
const mix = (a: V3, b: V3, t: number): V3 => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  z: a.z + (b.z - a.z) * t,
})

export function view3d<N extends Node3>(box: HTMLElement, o: ViewOptions<N>) {
  const canvas = document.createElement("canvas")
  box.append(canvas)
  const ctx = canvas.getContext("2d")!
  let w = 1
  let h = 1
  let eye: V3 = { x: 0, y: 0, z: 1000 }
  let target: V3 = { x: 0, y: 0, z: 0 }

  // How far most notes lie from the middle: sets the haze and the zoom limits.
  const reach = o.nodes.map(len).sort((a, b) => a - b)
  const spread = reach[Math.floor(reach.length * 0.94)] || 200

  // Camera axes: right, up, forward.
  let right: V3
  let up: V3
  let fwd: V3
  const aim = () => {
    const f = sub(target, eye)
    const fl = len(f) || 1
    fwd = { x: f.x / fl, y: f.y / fl, z: f.z / fl }
    const rl = Math.hypot(fwd.x, fwd.z) || 1e-6
    right = { x: -fwd.z / rl, y: 0, z: fwd.x / rl }
    up = {
      x: right.y * fwd.z - right.z * fwd.y,
      y: right.z * fwd.x - right.x * fwd.z,
      z: right.x * fwd.y - right.y * fwd.x,
    }
  }
  aim()

  /** Position in the frame, distance in front of the camera (≤ 0: behind it). */
  const project = (p: V3) => {
    const d = sub(p, eye)
    const depth = d.x * fwd.x + d.y * fwd.y + d.z * fwd.z
    const k = h / 2 / Math.tan(FOV / 2) / Math.max(depth, 1e-3)
    return {
      x: w / 2 + (d.x * right.x + d.y * right.y + d.z * right.z) * k,
      y: h / 2 - (d.x * up.x + d.y * up.y + d.z * up.z) * k,
      depth,
      k,
    }
  }

  // ---- Drawing: only when something changed.
  const rgbCache = new Map<string, number[]>()
  const rgb = (c: string) => {
    let v = rgbCache.get(c)
    if (!v) {
      ctx.fillStyle = "#000"
      ctx.fillStyle = c // the canvas turns any CSS colour into #rrggbb
      const s = String(ctx.fillStyle)
      v = [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) || 0)
      rgbCache.set(c, v)
    }
    return v
  }
  let spots: { n: N; x: number; y: number; r: number; depth: number }[] = []

  function draw() {
    aim()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    const surface = o.surface()
    const base = rgb(surface)
    // Haze: what is farther away fades towards the background, which is what
    // makes near and far readable in a still picture.
    const centre = len(eye)
    const near = Math.max(1, centre - spread * 0.5)
    const far = centre + spread * 2.1
    const clear = (depth: number) => 1 - Math.min(Math.max((depth - near) / (far - near), 0), 0.92)
    const faded = (c: string, depth: number) => {
      const t = clear(depth)
      const v = rgb(c)
      return `rgb(${v.map((x, i) => Math.round(base[i] + (x - base[i]) * t)).join(",")})`
    }

    const at = new Map(o.nodes.map((n) => [n, project(n)]))
    const items: { depth: number; paint: () => void }[] = []
    ctx.lineWidth = 1
    for (const l of o.links) {
      const s = o.link(l)
      if (!s) continue
      const a = at.get(l.source)!
      const b = at.get(l.target)!
      if (a.depth <= 1 || b.depth <= 1) continue
      const depth = (a.depth + b.depth) / 2
      // Behind both of its dots, so no line runs across the face of one.
      items.push({
        depth: Math.max(a.depth, b.depth) + 0.01,
        paint: () => {
          ctx.globalAlpha = s.alpha * clear(depth)
          ctx.strokeStyle = s.color
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()
        },
      })
    }
    spots = []
    for (const n of o.nodes) {
      const p = at.get(n)!
      if (p.depth <= 1) continue
      const s = o.node(n)
      const r = dotRadius(s.r, p.k)
      if (p.x < -r || p.y < -r || p.x > w + r || p.y > h + r) continue
      spots.push({ n, x: p.x, y: p.y, r, depth: p.depth })
      items.push({
        depth: p.depth,
        paint: () => {
          ctx.globalAlpha = 1
          ctx.fillStyle = faded(s.color, p.depth)
          ctx.beginPath()
          if (s.square) ctx.rect(p.x - r * 0.9, p.y - r * 0.9, r * 1.8, r * 1.8)
          else ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
          ctx.fill()
          // A thin ring in the background colour separates overlapping dots.
          ctx.strokeStyle = surface
          ctx.stroke()
        },
      })
    }
    items.sort((a, b) => b.depth - a.depth)
    for (const i of items) i.paint()
    ctx.globalAlpha = 1
    o.onDraw()
  }
  let queued = 0
  const redraw = () => {
    if (queued) return
    queued = requestAnimationFrame(() => {
      queued = 0
      draw()
    })
  }

  // ---- Camera moves
  let flight = 0
  function moveTo(nextEye: V3, nextTarget: V3, ms: number) {
    cancelAnimationFrame(flight)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) ms = 0
    if (!ms) {
      eye = nextEye
      target = nextTarget
      draw()
      return
    }
    const e0 = eye
    const t0 = target
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min(Math.max((now - start) / ms, 0), 1)
      const e = 1 - (1 - t) ** 3
      eye = mix(e0, nextEye, e)
      target = mix(t0, nextTarget, e)
      draw()
      if (t < 1) flight = requestAnimationFrame(step)
    }
    flight = requestAnimationFrame(step)
  }
  const turn = (dx: number, dy: number) => {
    const d = sub(eye, target)
    const r = len(d) || 1
    const theta = Math.atan2(d.x, d.z) - (2 * Math.PI * dx) / h
    const phi = Math.min(Math.max(Math.acos(d.y / r) - (2 * Math.PI * dy) / h, 0.05), Math.PI - 0.05)
    eye = {
      x: target.x + r * Math.sin(phi) * Math.sin(theta),
      y: target.y + r * Math.cos(phi),
      z: target.z + r * Math.sin(phi) * Math.cos(theta),
    }
    redraw()
  }
  const zoom = (factor: number) => {
    const d = sub(eye, target)
    const r = len(d) || 1
    const k = Math.min(Math.max(r * factor, 25), spread * 8) / r
    eye = { x: target.x + d.x * k, y: target.y + d.y * k, z: target.z + d.z * k }
    redraw()
  }
  const slide = (dx: number, dy: number) => {
    const k = (len(sub(eye, target)) * 2 * Math.tan(FOV / 2)) / h
    const by = {
      x: (-right.x * dx + up.x * dy) * k,
      y: (-right.y * dx + up.y * dy) * k,
      z: (-right.z * dx + up.z * dy) * k,
    }
    eye = { x: eye.x + by.x, y: eye.y + by.y, z: eye.z + by.z }
    target = { x: target.x + by.x, y: target.y + by.y, z: target.z + by.z }
    redraw()
  }

  // ---- Pointer: drag turns, wheel or pinch zooms, right button or two fingers slide.
  const place = (e: PointerEvent | WheelEvent) => {
    const r = box.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  // The dot under the pointer; of several, the one nearest the camera.
  const pick = (x: number, y: number, slop: number) => {
    let best: (typeof spots)[number] | undefined
    let score = Infinity
    for (const s of spots) {
      const d = Math.hypot(s.x - x, s.y - y)
      if (d > s.r + slop) continue
      const v = Math.max(d - s.r, 0) * 1e6 + s.depth
      if (v < score) {
        best = s
        score = v
      }
    }
    return best?.n
  }
  const down = new Map<number, { x: number; y: number }>()
  let travelled = 0
  let fingers = 0
  let over: N | undefined
  const hover = (n: N | undefined) => {
    if (n === over) return
    over = n
    o.onHover(n)
  }
  const onDown = (e: PointerEvent) => {
    cancelAnimationFrame(flight)
    if (!down.size) travelled = fingers = 0
    down.set(e.pointerId, place(e))
    fingers = Math.max(fingers, down.size)
    canvas.setPointerCapture(e.pointerId)
  }
  const onMove = (e: PointerEvent) => {
    const p = place(e)
    const last = down.get(e.pointerId)
    if (!last) {
      if (e.pointerType === "mouse") hover(pick(p.x, p.y, 4))
      return
    }
    const dx = p.x - last.x
    const dy = p.y - last.y
    travelled += Math.hypot(dx, dy)
    if (down.size === 2) {
      const other = [...down].find(([id]) => id !== e.pointerId)![1]
      const before = Math.hypot(last.x - other.x, last.y - other.y) || 1
      const after = Math.hypot(p.x - other.x, p.y - other.y) || 1
      zoom(before / after)
      slide(dx / 2, dy / 2)
    } else if (travelled > 4) {
      if (e.buttons === 2 || e.shiftKey) slide(dx, dy)
      else turn(dx, dy)
    }
    down.set(e.pointerId, p)
  }
  const onUp = (e: PointerEvent) => {
    if (!down.delete(e.pointerId) || down.size || e.type === "pointercancel") return
    const mouse = e.pointerType === "mouse"
    if (fingers > 1 || travelled > (mouse ? 4 : 10) || e.button === 2) return
    const p = place(e)
    o.onClick(pick(p.x, p.y, mouse ? 4 : 16))
  }
  const onLeave = () => {
    if (!down.size) hover(undefined)
  }
  const onWheel = (e: WheelEvent) => {
    e.preventDefault()
    cancelAnimationFrame(flight)
    zoom(Math.exp(Math.min(Math.max(e.deltaY, -120), 120) * 0.0012))
  }
  const onMenu = (e: Event) => e.preventDefault()
  canvas.addEventListener("pointerdown", onDown)
  canvas.addEventListener("pointermove", onMove)
  canvas.addEventListener("pointerup", onUp)
  canvas.addEventListener("pointercancel", onUp)
  canvas.addEventListener("pointerleave", onLeave)
  canvas.addEventListener("wheel", onWheel, { passive: false })
  canvas.addEventListener("contextmenu", onMenu)

  return {
    spread,
    eye: () => eye,
    project,
    moveTo,
    redraw,
    resize(width: number, height: number) {
      w = Math.max(width, 1)
      h = Math.max(height, 1)
      draw()
    },
    destroy() {
      cancelAnimationFrame(flight)
      cancelAnimationFrame(queued)
      canvas.remove() // its listeners go with it
    },
  }
}
