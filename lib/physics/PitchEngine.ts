/**
 * PitchEngine: hero'daki futbol topu fiziği (framework bağımsız).
 *
 * - Yerçekimi, sönümlü zıplama, hava sürtünmesi, zeminde yuvarlanma
 * - Duvarlar, tavan, kale üst direkleri ve isteğe bağlı "katı" DOM harfleri
 * - Yay-kütle ağ simülasyonu (kale ağı dalgalanması)
 * - Gol algılama + konfeti parçacıkları
 * - İşaretçi ile vuruş, "pas" ve sürükleyerek vuruş
 *
 * Çizim tek bir <canvas> üzerinde yapılır; React tarafı lib dışından
 * (components/hero/usePitchEngine.ts) yalnızca yaşam döngüsünü yönetir.
 */

export type Side = "left" | "right";

export type EngineOptions = {
  goals?: boolean;
  solidLetters?: boolean;
  autoPlay?: boolean;
  /** Mobil / düşük güç: daha az parçacık, daha düşük çözünürlük */
  lowPower?: boolean;
  /** Zeminin tuvalin altından uzaklığı (px) */
  groundInset?: number;
  onGoal?: (side: Side) => void;
};

type Ball = { x: number; y: number; vx: number; vy: number; r: number; angle: number; spin: number };

type Letter = {
  el: HTMLElement;
  x: number;
  y: number;
  w: number;
  h: number;
  ox: number;
  oy: number;
  rot: number;
  scale: number;
  vx: number;
  vy: number;
  vr: number;
  vs: number;
  last: number;
  active: boolean;
};

type Particle = { x: number; y: number; vx: number; vy: number; rot: number; vr: number; w: number; h: number; color: string; life: number; max: number };

type Net = { dx: Float32Array; dy: Float32Array; vx: Float32Array; vy: Float32Array };

const NET_COLS = 6;
const NET_ROWS = 9;
const FIXED_DT = 1 / 120;
const CONFETTI_COLORS = ["#FFDA6A", "#DBA348", "#F0F4EC", "#2E8C4A", "#16542A", "#ffffff"];

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export class PitchEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private opts: Required<Omit<EngineOptions, "onGoal">> & Pick<EngineOptions, "onGoal">;

  private W = 0;
  private H = 0;
  private dpr = 1;
  private groundY = 0;
  private g = 1800;

  private goalDepth = 80;
  private goalH = 180;
  private goalTop = 0;
  private goalBottom = 0;
  private readonly barT = 7;

  private ball: Ball = { x: 0, y: 0, vx: 0, vy: 0, r: 24, angle: 0, spin: 0 };
  private trail: Array<{ x: number; y: number }> = [];
  private sprite: HTMLCanvasElement | null = null;
  private shade: HTMLCanvasElement | null = null;

  private nets: Record<Side, Net> = { left: this.makeNet(), right: this.makeNet() };
  private particles: Particle[] = [];
  private letters: Letter[] = [];

  private time = 0;
  private acc = 0;
  private lastInteraction = -10;
  private restTime = 0;
  private goalLock = 0;
  private lastSwipe = 0;
  private initialized = false;

  constructor(canvas: HTMLCanvasElement, options: EngineOptions = {}) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D desteklenmiyor");
    this.ctx = ctx;
    this.opts = {
      goals: true,
      solidLetters: true,
      autoPlay: true,
      lowPower: false,
      groundInset: 24,
      ...options,
    };
  }

  setOptions(options: Partial<EngineOptions>) {
    Object.assign(this.opts, options);
  }

  /* ------------------------------------------------------------------ */
  /*  Boyut / ölçüm                                                       */
  /* ------------------------------------------------------------------ */

  resize(width: number, height: number) {
    const maxDpr = this.opts.lowPower ? 1 : 2;
    this.dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    this.W = width;
    this.H = height;
    this.canvas.width = Math.round(width * this.dpr);
    this.canvas.height = Math.round(height * this.dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;

    this.groundY = height - this.opts.groundInset;
    this.g = clamp(height * 2.3, 1300, 2400);
    this.goalDepth = this.opts.lowPower ? clamp(width * 0.055, 24, 52) : clamp(width * 0.065, 44, 110);
    this.goalH = this.opts.lowPower ? clamp(height * 0.21, 90, 175) : clamp(height * 0.28, 115, 240);
    this.goalTop = Math.round((height - this.goalH) * 0.5);
    this.goalBottom = this.goalTop + this.goalH;

    const r = clamp(width * 0.022, 17, 30);
    if (r !== this.ball.r || !this.sprite) {
      this.ball.r = r;
      this.buildSprites();
    }

    if (!this.initialized) {
      this.resetBall(true);
      this.initialized = true;
    } else {
      // Topu yeni sınırlar içinde tut
      this.ball.x = clamp(this.ball.x, this.ball.r, width - this.ball.r);
      this.ball.y = clamp(this.ball.y, this.ball.r, this.groundY - this.ball.r);
    }
  }

  /** DOM harflerini (başlık) tuvale göre ölçer. Harfler katı engel ve tepki veren nesne olur. */
  setLetters(elements: HTMLElement[], container: DOMRect) {
    const old = new Map(this.letters.map((l) => [l.el, l]));
    this.letters = elements.map((el) => {
      // Transform'u geçici kaldırıp doğal konumu ölç
      const prev = el.style.transform;
      el.style.transform = "";
      const r = el.getBoundingClientRect();
      el.style.transform = prev;
      // Glif kutusu harften geniştir: biraz içeri al
      const insetX = r.width * 0.08;
      const insetTop = r.height * 0.12;
      const insetBottom = r.height * 0.08;
      const existing = old.get(el);
      return {
        el,
        x: r.left - container.left + insetX,
        y: r.top - container.top + insetTop,
        w: Math.max(4, r.width - insetX * 2),
        h: Math.max(4, r.height - insetTop - insetBottom),
        ox: existing?.ox ?? 0,
        oy: existing?.oy ?? 0,
        rot: existing?.rot ?? 0,
        scale: existing?.scale ?? 1,
        vx: 0,
        vy: 0,
        vr: 0,
        vs: 0,
        last: 0,
        active: existing?.active ?? false,
      };
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Etkileşim                                                           */
  /* ------------------------------------------------------------------ */

  /** İşaretçi basıldı: Top yakınsa vurur, uzaksa oraya pas atar. */
  pointerDown(px: number, py: number) {
    const b = this.ball;
    this.lastInteraction = this.time;
    const dx = b.x - px;
    const dy = b.y - py;
    const d = Math.hypot(dx, dy);
    const reach = b.r * (this.opts.lowPower ? 4 : 3.2);

    if (d < reach) {
      let nx = d > 1 ? dx / d : rand(-0.3, 0.3);
      let ny = d > 1 ? dy / d : -1;
      ny = Math.min(ny, -0.45);
      const n = Math.hypot(nx, ny);
      nx /= n;
      ny /= n;
      const power = this.H * (1.7 + (1 - d / reach) * 0.9);
      b.vx = nx * power + b.vx * 0.15;
      b.vy = ny * power;
      b.spin += nx * 18;
    } else {
      this.launchTo(px, py, clamp(Math.hypot(px - b.x, py - b.y) / (this.W * 0.9), 0.45, 1.05));
    }
    this.restTime = 0;
  }

  /** Fare topun üzerinden hızla geçerse topa çarpar (dokunmatikte basılıyken). */
  pointerMove(px: number, py: number, pvx: number, pvy: number) {
    const b = this.ball;
    if (this.time - this.lastSwipe < 0.18) return;
    const speed = Math.hypot(pvx, pvy);
    if (speed < 450) return;
    if (Math.hypot(b.x - px, b.y - py) > b.r * 1.4) return;
    this.lastSwipe = this.time;
    this.lastInteraction = this.time;
    const k = 0.75;
    b.vx = clamp(b.vx * 0.3 + pvx * k, -this.H * 3, this.H * 3);
    b.vy = clamp(b.vy * 0.3 + Math.min(pvy * k, -this.H * 0.6), -this.H * 3, this.H * 3);
    b.spin += pvx * 0.01;
    this.restTime = 0;
  }

  /** Klavye / buton ile şut: rastgele bir kaleye. */
  shoot() {
    this.lastInteraction = this.time;
    this.autoKick(true);
  }

  /* ------------------------------------------------------------------ */
  /*  Simülasyon                                                          */
  /* ------------------------------------------------------------------ */

  /** Bir kare ilerlet (saniye cinsinden geçen süre) ve çiz. */
  frame(elapsed: number) {
    const stepDt = this.opts.lowPower ? 1 / 60 : FIXED_DT;
    const maxSteps = this.opts.lowPower ? 2 : 6;
    this.acc += Math.min(elapsed, 1 / 20);
    let steps = 0;
    while (this.acc >= stepDt && steps < maxSteps) {
      this.step(stepDt);
      this.acc -= stepDt;
      steps++;
    }
    this.updateLetters(Math.min(elapsed, 1 / 20));
    this.render();
  }

  /** Hareket azaltma modunda tek statik kare. */
  renderStatic() {
    const b = this.ball;
    b.x = this.W * 0.72;
    b.y = this.groundY - b.r;
    b.vx = b.vy = 0;
    this.trail = [];
    this.render();
  }

  private step(dt: number) {
    this.time += dt;
    const b = this.ball;

    // Kuvvetler
    b.vy += this.g * dt;
    const drag = 1 - 0.12 * dt;
    b.vx *= drag;
    b.vy *= drag;

    b.x += b.vx * dt;
    b.y += b.vy * dt;

    // Tavan
    if (b.y - b.r < 0) {
      b.y = b.r;
      if (b.vy < 0) b.vy = -b.vy * 0.6;
    }

    // Zemin
    let grounded = false;
    if (b.y + b.r >= this.groundY) {
      b.y = this.groundY - b.r;
      if (b.vy > 0) {
        b.vy = Math.abs(b.vy) < 90 ? 0 : -b.vy * 0.68;
      }
      grounded = true;
    }

    // Kaleler ve yan duvarlar
    if (this.opts.goals) {
      this.collideSide("left");
      this.collideSide("right");
    } else {
      if (b.x - b.r < 0) {
        b.x = b.r;
        b.vx = Math.abs(b.vx) * 0.75;
      } else if (b.x + b.r > this.W) {
        b.x = this.W - b.r;
        b.vx = -Math.abs(b.vx) * 0.75;
      }
    }

    // Harfler
    let resting = grounded;
    if (this.opts.solidLetters) {
      for (const l of this.letters) {
        const hit = this.collideRect(l.x, l.y, l.w, l.h, 0.55);
        if (!hit) continue;
        if (hit.ny < -0.7 && Math.abs(b.vy) < 120) resting = true;
        if (hit.impact > 70 && this.time - l.last > 0.12) {
          l.last = this.time;
          const k = clamp(hit.impact, 0, 1600) * 0.22;
          l.vx += -hit.nx * k * 0.6;
          l.vy += -hit.ny * k;
          l.vr += clamp(b.vx * 0.06, -40, 40) + rand(-12, 12);
          l.vs += clamp(hit.impact * 0.004, 0, 3);
          l.active = true;
        }
      }
    }

    // Yuvarlanma ve sürtünme
    if (grounded || resting) {
      b.vx *= Math.pow(0.45, dt);
      if (Math.abs(b.vx) < 4) b.vx = 0;
      b.spin = b.vx / b.r;
    } else {
      b.spin *= Math.pow(0.7, dt);
    }
    b.angle += b.spin * dt;

    // Ağlar
    if (this.opts.goals) {
      this.updateNet("left", dt);
      this.updateNet("right", dt);
    }

    // Parçacıklar
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0 || p.y > this.H + 40) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += this.g * 0.45 * dt;
      p.vx *= 1 - 1.4 * dt;
      p.vy *= 1 - 1.1 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
    }

    // Gol sonrası topu santraya al
    if (this.goalLock > 0) {
      this.goalLock -= dt;
      if (this.goalLock <= 0) this.resetBall(false);
    }

    // Otomatik oyun: kullanıcı bir süre dokunmazsa top kendi kendine şut çeker
    const speed = Math.hypot(b.vx, b.vy);
    this.restTime = speed < 45 ? this.restTime + dt : 0;
    if (this.opts.autoPlay && this.goalLock <= 0 && this.restTime > 1.4 && this.time - this.lastInteraction > 5) {
      this.autoKick(false);
    }

    // İz
    this.trail.push({ x: b.x, y: b.y });
    if (this.trail.length > 10) this.trail.shift();
  }

  /** Bir yandaki duvar + kale (yerel koordinatlarda; sağ kale aynalanır). */
  private collideSide(side: Side) {
    const b = this.ball;
    const s = side === "left" ? 1 : -1;
    const toLocal = () => {
      if (side === "right") {
        b.x = this.W - b.x;
        b.vx = -b.vx;
        b.spin = -b.spin;
      }
    };
    // Yalnızca bu tarafa yakınsa hesapla
    const lx = side === "left" ? b.x : this.W - b.x;
    if (lx > this.goalDepth + b.r * 2) return;

    toLocal();
    // Üst direk / ağ çatısı
    const hitTop = this.collideRect(-b.r * 2, this.goalTop - this.barT / 2, this.goalDepth + b.r * 2, this.barT, 0.62);
    if (hitTop && hitTop.impact > 60) {
      this.pokeNet(side, this.goalDepth * 0.8, this.goalTop + 6, 0, hitTop.impact * 0.004);
    }
    // Alt direk / taban
    const hitBot = this.collideRect(-b.r * 2, this.goalBottom - this.barT / 2, this.goalDepth + b.r * 2, this.barT, 0.62);
    if (hitBot && hitBot.impact > 60) {
      this.pokeNet(side, this.goalDepth * 0.8, this.goalBottom - 6, 0, -hitBot.impact * 0.004);
    }

    // Arka duvar
    if (b.x - b.r < 0) {
      b.x = b.r;
      const inside = b.y > this.goalTop && b.y < this.goalBottom;
      if (b.vx < 0) {
        if (inside) {
          this.pokeNet(side, 0, b.y, b.vx * 0.012, b.vy * 0.004);
          b.vx = -b.vx * 0.12;
        } else {
          b.vx = -b.vx * 0.75;
        }
      }
    }

    // Kale içi: ağ topu yavaşlatır
    const inGoal = b.x < this.goalDepth && b.y > this.goalTop && b.y < this.goalBottom;
    if (inGoal) {
      b.vx *= 0.985;
      if (this.goalLock <= 0 && b.x < this.goalDepth * 0.72 && b.y - b.r * 0.3 > this.goalTop && b.y + b.r * 0.3 < this.goalBottom) {
        this.scoreGoal(side);
      }
    }
    toLocal(); // geri dönüşüm (aynalama kendi tersidir)
    void s;
  }

  /** Daire-dikdörtgen çarpışması; topu dışarı iter ve hızı yansıtır. */
  private collideRect(rx: number, ry: number, rw: number, rh: number, rest: number) {
    const b = this.ball;
    const cx = clamp(b.x, rx, rx + rw);
    const cy = clamp(b.y, ry, ry + rh);
    const dx = b.x - cx;
    const dy = b.y - cy;
    const d2 = dx * dx + dy * dy;
    if (d2 > b.r * b.r) return null;

    let nx: number;
    let ny: number;
    let pen: number;
    if (d2 > 1e-6) {
      const d = Math.sqrt(d2);
      nx = dx / d;
      ny = dy / d;
      pen = b.r - d;
    } else {
      // Merkez dikdörtgenin içinde: en kısa eksenden dışarı it
      const left = b.x - rx;
      const right = rx + rw - b.x;
      const top = b.y - ry;
      const bottom = ry + rh - b.y;
      const m = Math.min(left, right, top, bottom);
      if (m === top) [nx, ny] = [0, -1];
      else if (m === bottom) [nx, ny] = [0, 1];
      else if (m === left) [nx, ny] = [-1, 0];
      else [nx, ny] = [1, 0];
      pen = b.r + m;
    }
    b.x += nx * pen;
    b.y += ny * pen;
    const vn = b.vx * nx + b.vy * ny;
    let impact = 0;
    if (vn < 0) {
      impact = -vn;
      b.vx -= (1 + rest) * vn * nx;
      b.vy -= (1 + rest) * vn * ny;
      // Teğetsel sürtünme → dönüş
      const tx = -ny;
      const ty = nx;
      const vt = b.vx * tx + b.vy * ty;
      b.spin = vt / b.r;
      if (Math.abs(b.vy) < 80 && ny < -0.7) b.vy = 0;
    }
    return { nx, ny, impact };
  }

  private scoreGoal(side: Side) {
    this.goalLock = 1.7;
    this.spawnConfetti(side);
    this.opts.onGoal?.(side);
  }

  private resetBall(initial: boolean) {
    const b = this.ball;
    b.x = this.W * rand(0.35, 0.65);
    b.y = initial ? b.r + 2 : b.r + 4;
    b.vx = rand(-1, 1) * this.W * 0.25;
    b.vy = initial ? 0 : 200;
    b.spin = 0;
    this.trail = [];
    this.restTime = 0;
  }

  /** Belirli sürede (T) hedef noktaya ulaşacak parabolik atış. */
  private launchTo(tx: number, ty: number, T: number) {
    const b = this.ball;
    const vmax = this.H * 3.4;
    b.vx = clamp((tx - b.x) / T, -vmax, vmax);
    b.vy = clamp((ty - b.y - 0.5 * this.g * T * T) / T, -vmax, vmax);
    b.spin += b.vx * 0.01;
  }

  private autoKick(force: boolean) {
    if (!this.opts.goals) {
      this.launchTo(rand(0.1, 0.9) * this.W, this.H * 0.3, 0.9);
      return;
    }
    const b = this.ball;
    // Genelde uzak kaleyi hedefle
    const side: Side = force ? (b.x > this.W / 2 ? "left" : "right") : Math.random() < 0.75 ? (b.x > this.W / 2 ? "left" : "right") : b.x > this.W / 2 ? "right" : "left";
    const tx = side === "left" ? this.goalDepth * 0.35 : this.W - this.goalDepth * 0.35;
    const ty = this.goalTop + this.goalH * rand(0.25, force ? 0.72 : 0.9);
    this.launchTo(tx, ty, rand(0.95, 1.35));
    this.restTime = 0;
  }

  /* ------------------------------------------------------------------ */
  /*  Ağ (yay-kütle ızgarası)                                             */
  /* ------------------------------------------------------------------ */

  private makeNet(): Net {
    const n = NET_COLS * NET_ROWS;
    return { dx: new Float32Array(n), dy: new Float32Array(n), vx: new Float32Array(n), vy: new Float32Array(n) };
  }

  private isFixed(i: number, j: number) {
    return j === 0 || j === NET_ROWS - 1 || i === NET_COLS - 1;
  }

  private pokeNet(side: Side, lx: number, ly: number, ivx: number, ivy: number) {
    const net = this.nets[side];
    for (let j = 0; j < NET_ROWS; j++) {
      for (let i = 0; i < NET_COLS; i++) {
        if (this.isFixed(i, j)) continue;
        const nx = (i / (NET_COLS - 1)) * this.goalDepth;
        const ny = this.goalTop + (j / (NET_ROWS - 1)) * this.goalH;
        const d = Math.hypot(nx - lx, ny - ly);
        const f = Math.max(0, 1 - d / (this.goalH * 0.45));
        const k = (i + j * NET_COLS) | 0;
        net.vx[k] += ivx * f * 60;
        net.vy[k] += ivy * f * 60;
      }
    }
  }

  private updateNet(side: Side, dt: number) {
    const net = this.nets[side];
    const b = this.ball;
    const blx = side === "left" ? b.x : this.W - b.x;
    const near = blx < this.goalDepth + b.r && b.y > this.goalTop - b.r && b.y < this.goalBottom + b.r;
    const K = 70;
    const C = 1400;
    const D = 5.5;
    for (let j = 0; j < NET_ROWS; j++) {
      for (let i = 0; i < NET_COLS; i++) {
        if (this.isFixed(i, j)) continue;
        const k = i + j * NET_COLS;
        const lap = (a: Float32Array) => a[k - 1 >= j * NET_COLS ? k - 1 : k] + a[k + 1] + a[k - NET_COLS] + a[k + NET_COLS] - 4 * a[k];
        net.vx[k] += (-K * net.dx[k] + C * lap(net.dx) * 0.02 - D * net.vx[k]) * dt;
        net.vy[k] += (-K * net.dy[k] + C * lap(net.dy) * 0.02 - D * net.vy[k]) * dt;
      }
    }
    for (let k = 0; k < net.dx.length; k++) {
      net.dx[k] += net.vx[k] * dt;
      net.dy[k] += net.vy[k] * dt;
    }
    // Top ağa değiyorsa düğümleri top kenarına it
    if (!near) return;
    for (let j = 1; j < NET_ROWS - 1; j++) {
      for (let i = 0; i < NET_COLS - 1; i++) {
        const k = i + j * NET_COLS;
        const px = (i / (NET_COLS - 1)) * this.goalDepth + net.dx[k];
        const py = this.goalTop + (j / (NET_ROWS - 1)) * this.goalH + net.dy[k];
        const ddx = px - blx;
        const ddy = py - b.y;
        const d = Math.hypot(ddx, ddy);
        if (d < b.r && d > 0.001) {
          const push = (b.r - d) / d;
          net.dx[k] += ddx * push;
          net.dy[k] += ddy * push;
          net.vx[k] += ddx * push * 8;
          net.vy[k] += ddy * push * 8;
        }
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Harf tepkileri (DOM)                                                */
  /* ------------------------------------------------------------------ */

  private updateLetters(dt: number) {
    for (const l of this.letters) {
      if (!l.active) continue;
      const K = 260;
      const D = 13;
      l.vx += (-K * l.ox - D * l.vx) * dt;
      l.vy += (-K * l.oy - D * l.vy) * dt;
      l.vr += (-K * l.rot - D * l.vr) * dt;
      l.vs += (-K * (l.scale - 1) - D * l.vs) * dt;
      l.ox += l.vx * dt;
      l.oy += l.vy * dt;
      l.rot += l.vr * dt;
      l.scale += l.vs * dt;
      l.ox = clamp(l.ox, -40, 40);
      l.oy = clamp(l.oy, -60, 60);
      l.rot = clamp(l.rot, -35, 35);
      l.scale = clamp(l.scale, 0.8, 1.35);
      const settled = Math.abs(l.ox) + Math.abs(l.oy) + Math.abs(l.rot) + Math.abs(l.scale - 1) < 0.02 && Math.abs(l.vx) + Math.abs(l.vy) + Math.abs(l.vr) < 0.5;
      if (settled) {
        l.ox = l.oy = l.rot = 0;
        l.scale = 1;
        l.active = false;
        l.el.style.transform = "";
        l.el.removeAttribute("data-hit");
      } else {
        l.el.style.transform = `translate3d(${l.ox.toFixed(2)}px, ${l.oy.toFixed(2)}px, 0) rotate(${l.rot.toFixed(2)}deg) scale(${l.scale.toFixed(3)})`;
        l.el.setAttribute("data-hit", "");
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Parçacıklar                                                         */
  /* ------------------------------------------------------------------ */

  private spawnConfetti(side: Side) {
    const n = this.opts.lowPower ? 70 : 160;
    const dir = side === "left" ? 1 : -1;
    const ox = side === "left" ? this.goalDepth : this.W - this.goalDepth;
    for (let i = 0; i < n; i++) {
      const max = rand(1.6, 3);
      this.particles.push({
        x: ox + rand(-10, 10),
        y: this.goalTop + rand(0, this.goalH),
        vx: dir * rand(150, this.W * 0.9),
        vy: -rand(this.H * 0.4, this.H * 1.5),
        rot: rand(0, Math.PI * 2),
        vr: rand(-12, 12),
        w: rand(5, 11),
        h: rand(3, 6),
        color: CONFETTI_COLORS[(Math.random() * CONFETTI_COLORS.length) | 0],
        life: max,
        max,
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Çizim                                                               */
  /* ------------------------------------------------------------------ */

  private buildSprites() {
    const r = this.ball.r;
    const size = Math.ceil(r * 2 * this.dpr) + 4;
    const make = () => {
      const c = document.createElement("canvas");
      c.width = c.height = size;
      return c;
    };
    // Dönen desen
    const sprite = make();
    const s = sprite.getContext("2d")!;
    s.translate(size / 2, size / 2);
    s.scale((r * this.dpr) / 30, (r * this.dpr) / 30);
    s.beginPath();
    s.arc(0, 0, 30, 0, Math.PI * 2);
    s.fillStyle = "#f4f6f1";
    s.fill();
    s.save();
    s.clip();
    s.fillStyle = "#0b1a10";
    s.strokeStyle = "#0b1a10";
    s.lineWidth = 1.6;
    s.lineJoin = "round";
    const pent = (cx: number, cy: number, rad: number, rot: number) => {
      s.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = rot + (k * Math.PI * 2) / 5;
        const x = cx + Math.cos(a) * rad;
        const y = cy + Math.sin(a) * rad;
        if (k) s.lineTo(x, y);
        else s.moveTo(x, y);
      }
      s.closePath();
      s.fill();
    };
    pent(0, 0, 10, -Math.PI / 2);
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k * Math.PI * 2) / 5;
      s.beginPath();
      s.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
      s.lineTo(Math.cos(a) * 19, Math.sin(a) * 19);
      s.stroke();
      pent(Math.cos(a) * 27, Math.sin(a) * 27, 8, a + Math.PI);
    }
    s.restore();
    this.sprite = sprite;

    // Sabit ışık / gölge (dönmeyen katman)
    const shade = make();
    const h = shade.getContext("2d")!;
    const R = r * this.dpr;
    const grad = h.createRadialGradient(size / 2 - R * 0.35, size / 2 - R * 0.45, R * 0.1, size / 2, size / 2, R);
    grad.addColorStop(0, "rgba(255,255,255,0.55)");
    grad.addColorStop(0.45, "rgba(255,255,255,0)");
    grad.addColorStop(0.85, "rgba(0,20,8,0.25)");
    grad.addColorStop(1, "rgba(0,20,8,0.55)");
    h.beginPath();
    h.arc(size / 2, size / 2, R, 0, Math.PI * 2);
    h.fillStyle = grad;
    h.fill();
    this.shade = shade;
  }

  private render() {
    const { ctx, dpr, W, H } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    if (this.opts.goals) {
      this.drawGoal("left");
      this.drawGoal("right");
    }
    this.drawBall();
    this.drawParticles();
  }

  private drawGoal(side: Side) {
    const { ctx, goalDepth: D, goalH: GH, goalTop: GT, goalBottom: GB } = this;
    const net = this.nets[side];
    const X = (lx: number) => (side === "left" ? lx : this.W - lx);

    // Ağ
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(240,244,236,0.34)";
    ctx.beginPath();
    for (let j = 0; j < NET_ROWS; j++) {
      for (let i = 0; i < NET_COLS; i++) {
        const k = i + j * NET_COLS;
        const x = X((i / (NET_COLS - 1)) * D + net.dx[k]);
        const y = GT + (j / (NET_ROWS - 1)) * GH + net.dy[k];
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    for (let i = 0; i < NET_COLS; i++) {
      for (let j = 0; j < NET_ROWS; j++) {
        const k = i + j * NET_COLS;
        const x = X((i / (NET_COLS - 1)) * D + net.dx[k]);
        const y = GT + (j / (NET_ROWS - 1)) * GH + net.dy[k];
        if (j === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    // Direkler (parlama + beyaz çekirdek — üst, ön ve alt direk)
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const [w, c] of [
      [12, "rgba(255,218,106,0.18)"],
      [5, "#F0F4EC"],
    ] as const) {
      ctx.lineWidth = w;
      ctx.strokeStyle = c;
      ctx.beginPath();
      ctx.moveTo(X(0), GT);
      ctx.lineTo(X(D), GT);
      ctx.lineTo(X(D), GB);
      ctx.lineTo(X(0), GB);
      ctx.stroke();
    }
  }

  private drawBall() {
    const { ctx, ball: b } = this;
    if (!this.sprite || !this.shade) return;

    // Zemin gölgesi
    const h = clamp((this.groundY - (b.y + b.r)) / this.H, 0, 1);
    ctx.fillStyle = `rgba(0,0,0,${0.45 * (1 - h)})`;
    ctx.beginPath();
    ctx.ellipse(b.x, this.groundY + 2, b.r * (1.1 - h * 0.6), b.r * 0.22 * (1 - h * 0.5), 0, 0, Math.PI * 2);
    ctx.fill();

    // Hız izi
    const speed = Math.hypot(b.vx, b.vy);
    if (speed > 700 && this.trail.length > 2) {
      for (let i = 0; i < this.trail.length - 1; i++) {
        const t = this.trail[i];
        const a = (i / this.trail.length) * 0.22;
        ctx.fillStyle = `rgba(255,218,106,${a})`;
        ctx.beginPath();
        ctx.arc(t.x, t.y, b.r * (0.5 + (i / this.trail.length) * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const size = (this.sprite.width / this.dpr);
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    ctx.drawImage(this.sprite, -size / 2, -size / 2, size, size);
    ctx.restore();
    ctx.drawImage(this.shade, b.x - size / 2, b.y - size / 2, size, size);
  }

  private drawParticles() {
    const { ctx, dpr } = this;
    for (const p of this.particles) {
      const a = Math.min(1, p.life / (p.max * 0.4));
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      const c = Math.cos(p.rot);
      const s = Math.sin(p.rot);
      // Konfeti dönerken 3B görünüm için y ekseninde ölçekle
      ctx.setTransform(c * dpr, s * dpr, -s * dpr * Math.cos(p.rot * 1.7), c * dpr * Math.cos(p.rot * 1.7), p.x * dpr, p.y * dpr);
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    }
    ctx.globalAlpha = 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  destroy() {
    for (const l of this.letters) {
      l.el.style.transform = "";
      l.el.removeAttribute("data-hit");
    }
    this.letters = [];
    this.particles = [];
  }
}
