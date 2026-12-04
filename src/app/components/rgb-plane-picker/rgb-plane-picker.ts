import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  Rgb,
  clampByte,
  complementHls,
  formatOklch,
  hexToRgb,
  rgbToHex,
  rgbToOklch,
} from './color-utils';

export type ColorFormat = 'hex' | 'oklch';

export interface ColorSwatch {
  rgb: Rgb;
  hex: string;
  oklch: string;
}

export interface ColorSelection {
  color: ColorSwatch;
  /** Complementare: tonalità +180° nello spazio HLS/HSL */
  complement: ColorSwatch;
  format: ColorFormat;
  /** Colore nel formato scelto */
  value: string;
  /** Complementare nel formato scelto */
  complementValue: string;
}

const toSwatch = (rgb: Rgb): ColorSwatch => ({
  rgb,
  hex: rgbToHex(rgb),
  oklch: formatOklch(rgbToOklch(rgb)),
});

/**
 * Selettore colore RGB:
 *  - asse X del riquadro = R
 *  - asse Y del riquadro = G (in alto = 255)
 *  - range = B, sommato a ogni colore mostrato nel riquadro
 *
 * Uso:
 *   <app-rgb-plane-picker [(hex)]="colore" [(format)]="formato"
 *                         (selectionChange)="onSelect($event)" />
 */
@Component({
  selector: 'app-rgb-plane-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="picker">
      <div
        class="plane"
        role="slider"
        tabindex="0"
        aria-label="Seleziona rosso (asse orizzontale) e verde (asse verticale)"
        aria-valuemin="0"
        aria-valuemax="255"
        [attr.aria-valuenow]="r()"
        [attr.aria-valuetext]="'Rosso ' + r() + ', verde ' + g()"
        (pointerdown)="onPointerDown($event)"
        (pointermove)="onPointerMove($event)"
        (pointerup)="onPointerUp($event)"
        (pointercancel)="onPointerUp($event)"
        (keydown)="onKeyDown($event)"
      >
        <canvas #canvas width="256" height="256" aria-hidden="true"></canvas>
        <span
          class="thumb"
          [style.left.%]="(r() / 255) * 100"
          [style.top.%]="((255 - g()) / 255) * 100"
          [style.background]="selection().color.hex"
        ></span>
      </div>

      <p class="channels" aria-live="off">
        <span>R {{ r() }}</span>
        <span>G {{ g() }}</span>
        <span>B {{ b() }}</span>
      </p>

      <label class="blue">
        <span class="blue-label">Blu</span>
        <input
          type="range"
          min="0"
          max="255"
          step="1"
          [value]="b()"
          [style.--track]="trackGradient()"
          (input)="onBlue($event)"
        />
      </label>

      <div class="format" role="group" aria-label="Formato del colore">
        <button type="button" [attr.aria-pressed]="format() === 'hex'" (click)="format.set('hex')">
          HEX
        </button>
        <button type="button" [attr.aria-pressed]="format() === 'oklch'" (click)="format.set('oklch')">
          OKLCH
        </button>
      </div>

      <ul class="results">
        @for (row of rows(); track row.label) {
          <li>
            <span class="chip" [style.background]="row.hex"></span>
            <span class="meta">
              <span class="label">{{ row.label }}</span>
              <span class="value">{{ row.value }}</span>
            </span>
            <button type="button" class="copy" (click)="copy(row.value)">
              {{ copied() === row.value ? 'Copiato' : 'Copia' }}
            </button>
          </li>
        }
      </ul>
    </div>
  `,
  styles: `
    :host {
      --surface: #ffffff;
      --ink: #1c1d21;
      --ink-soft: #62656e;
      --line: #d9dbe0;
      --press: #1c1d21;
      --press-ink: #ffffff;
      display: block;
      max-width: 22rem;
      color: var(--ink);
    }
    @media (prefers-color-scheme: dark) {
      :host {
        --surface: #1a1b1f;
        --ink: #eceef2;
        --ink-soft: #9a9ea8;
        --line: #33363d;
        --press: #eceef2;
        --press-ink: #1a1b1f;
      }
    }

    .picker {
      display: grid;
      gap: 0.875rem;
      padding: 1rem;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 0.75rem;
      font: 0.875rem/1.4 system-ui, sans-serif;
      font-variant-numeric: tabular-nums;
    }

    .plane {
      position: relative;
      aspect-ratio: 1;
      border-radius: 0.5rem;
      overflow: hidden;
      cursor: crosshair;
      touch-action: none;
      outline-offset: 3px;
    }
    .plane:focus-visible {
      outline: 2px solid var(--ink);
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
    .thumb {
      position: absolute;
      width: 1.25rem;
      height: 1.25rem;
      translate: -50% -50%;
      border-radius: 50%;
      border: 2px solid #fff;
      box-shadow: 0 0 0 1.5px rgb(0 0 0 / 0.6), 0 1px 4px rgb(0 0 0 / 0.4);
      pointer-events: none;
    }

    .channels {
      display: flex;
      gap: 1rem;
      margin: 0;
      color: var(--ink-soft);
    }

    .blue {
      display: grid;
      grid-template-columns: auto 1fr;
      align-items: center;
      gap: 0.75rem;
    }
    input[type='range'] {
      -webkit-appearance: none;
      appearance: none;
      width: 100%;
      height: 0.75rem;
      margin: 0;
      border-radius: 999px;
      background: var(--track);
      outline-offset: 4px;
    }
    input[type='range']::-webkit-slider-runnable-track {
      background: transparent;
      height: 0.75rem;
    }
    input[type='range']::-moz-range-track {
      background: transparent;
      height: 0.75rem;
    }
    input[type='range']::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: 1.25rem;
      height: 1.25rem;
      margin-top: -0.25rem;
      border-radius: 50%;
      background: #fff;
      border: 2px solid #fff;
      box-shadow: 0 0 0 1.5px rgb(0 0 0 / 0.6), 0 1px 4px rgb(0 0 0 / 0.4);
    }
    input[type='range']::-moz-range-thumb {
      width: 1rem;
      height: 1rem;
      border-radius: 50%;
      background: #fff;
      border: 2px solid #fff;
      box-shadow: 0 0 0 1.5px rgb(0 0 0 / 0.6), 0 1px 4px rgb(0 0 0 / 0.4);
    }
    input[type='range']:focus-visible {
      outline: 2px solid var(--ink);
    }

    .format {
      display: inline-flex;
      width: fit-content;
      border: 1px solid var(--line);
      border-radius: 0.5rem;
      overflow: hidden;
    }
    .format button {
      padding: 0.375rem 0.875rem;
      border: 0;
      background: transparent;
      color: var(--ink-soft);
      font: inherit;
      cursor: pointer;
    }
    .format button[aria-pressed='true'] {
      background: var(--press);
      color: var(--press-ink);
    }
    button:focus-visible {
      outline: 2px solid var(--ink);
      outline-offset: -2px;
    }

    .results {
      display: grid;
      gap: 0.5rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .results li {
      display: grid;
      grid-template-columns: 2.5rem 1fr auto;
      align-items: center;
      gap: 0.75rem;
    }
    .chip {
      height: 2.5rem;
      border-radius: 0.375rem;
      box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.15);
    }
    .meta {
      display: grid;
      min-width: 0;
    }
    .label {
      color: var(--ink-soft);
      font-size: 0.8125rem;
    }
    .value {
      overflow-wrap: anywhere;
      font-weight: 600;
    }
    .copy {
      padding: 0.25rem 0.625rem;
      border: 1px solid var(--line);
      border-radius: 0.375rem;
      background: transparent;
      color: var(--ink);
      font: inherit;
      cursor: pointer;
    }
  `,
})
export class RgbPlanePicker {
  /** Colore corrente in esadecimale (#rrggbb). Supporta il two-way binding. */
  readonly hex = model<string>('#4a90d9');
  /** Formato del valore prodotto. Supporta il two-way binding. */
  readonly format = model<ColorFormat>('hex');
  /** Emesso a ogni modifica di colore o formato. */
  readonly selectionChange = output<ColorSelection>();

  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private dragging = false;

  protected readonly copied = signal<string | null>(null);

  protected readonly rgb = computed<Rgb>(
    () => hexToRgb(this.hex()) ?? { r: 128, g: 128, b: 128 },
  );
  protected readonly r = computed(() => this.rgb().r);
  protected readonly g = computed(() => this.rgb().g);
  protected readonly b = computed(() => this.rgb().b);

  protected readonly selection = computed<ColorSelection>(() => {
    const color = toSwatch(this.rgb());
    const complement = toSwatch(complementHls(this.rgb()));
    const format = this.format();
    return {
      color,
      complement,
      format,
      value: color[format],
      complementValue: complement[format],
    };
  });

  protected readonly rows = computed(() => {
    const s = this.selection();
    return [
      { label: 'Selezionato', hex: s.color.hex, value: s.value },
      { label: 'Complementare (+180° HLS)', hex: s.complement.hex, value: s.complementValue },
    ];
  });

  protected readonly trackGradient = computed(() => {
    const { r, g } = this.rgb();
    return `linear-gradient(90deg, rgb(${r} ${g} 0), rgb(${r} ${g} 255))`;
  });

  constructor() {
    // Ridisegna il riquadro quando cambia B: x → R, y → G, B fisso.
    effect(() => {
      const el = this.canvas()?.nativeElement;
      if (!el) return;
      const ctx = el.getContext('2d');
      if (!ctx) return;

      const b = this.b();
      const size = el.width;
      const img = ctx.createImageData(size, size);
      const step = 255 / (size - 1);
      for (let y = 0; y < size; y++) {
        const g = Math.round((size - 1 - y) * step);
        for (let x = 0; x < size; x++) {
          const i = (y * size + x) * 4;
          img.data[i] = Math.round(x * step);
          img.data[i + 1] = g;
          img.data[i + 2] = b;
          img.data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    });

    effect(() => this.selectionChange.emit(this.selection()));
  }

  protected onPointerDown(ev: PointerEvent): void {
    this.dragging = true;
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
    this.pick(ev);
  }

  protected onPointerMove(ev: PointerEvent): void {
    if (this.dragging) this.pick(ev);
  }

  protected onPointerUp(ev: PointerEvent): void {
    this.dragging = false;
    (ev.currentTarget as HTMLElement).releasePointerCapture?.(ev.pointerId);
  }

  protected onKeyDown(ev: KeyboardEvent): void {
    const step = ev.shiftKey ? 10 : 1;
    const { r, g, b } = this.rgb();
    switch (ev.key) {
      case 'ArrowRight': this.setRgb(r + step, g, b); break;
      case 'ArrowLeft': this.setRgb(r - step, g, b); break;
      case 'ArrowUp': this.setRgb(r, g + step, b); break;
      case 'ArrowDown': this.setRgb(r, g - step, b); break;
      default: return;
    }
    ev.preventDefault();
  }

  protected onBlue(ev: Event): void {
    const { r, g } = this.rgb();
    this.setRgb(r, g, +(ev.target as HTMLInputElement).value);
  }

  protected async copy(text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.copied.set(text);
      setTimeout(() => this.copied.set(null), 1200);
    } catch {
      /* clipboard non disponibile: nessuna azione */
    }
  }

  private pick(ev: PointerEvent): void {
    const rect = (ev.currentTarget as HTMLElement).getBoundingClientRect();
    const nx = Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width));
    const ny = Math.min(1, Math.max(0, (ev.clientY - rect.top) / rect.height));
    this.setRgb(nx * 255, (1 - ny) * 255, this.b());
  }

  private setRgb(r: number, g: number, b: number): void {
    this.hex.set(rgbToHex({ r: clampByte(r), g: clampByte(g), b: clampByte(b) }));
  }
}
