import {ChangeDetectionStrategy, Component, computed, effect, model, output, signal, untracked,} from '@angular/core';
import {
  contrastOnWhite,
  Hsv,
  hsvToRgb,
  luminance,
  mirrorColor,
  parseHex,
  rgbToHsv,
  toHex
} from './circular-color-picker.utils';

@Component({
  selector: 'app-circular-color-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="wheel"
      role="slider"
      tabindex="0"
      aria-label="Tonalità e saturazione"
      [attr.aria-valuetext]="color()"
      (pointerdown)="onPointer($event, true)"
      (pointermove)="onPointer($event, false)"
      (pointerup)="dragging = false"
      (pointercancel)="dragging = false"
      (keydown)="onKey($event)"
    >
      <div class="shade" [style.opacity]="1 - hsv().v"></div>
      <span class="thumb main" [style.left.%]="thumb().x" [style.top.%]="thumb().y"
            [style.background]="color()"></span>
      <span class="thumb mirror" [style.left.%]="mirrorThumb().x" [style.top.%]="mirrorThumb().y"
            [style.background]="complement()"></span>
    </div>

    <label class="value">
      Luminosità
      <input type="range" min="0" max="100" [value]="hsv().v * 100"
             (input)="setValue(+$any($event.target).value / 100)" />
    </label>

    <div class="swatches">
      <div class="swatch" [style.background]="color()"
           [style.color]="readableOn(color())">
        <strong>{{ color() }}</strong>
        <span>Selezionato</span>
      </div>
      <div class="swatch" [style.background]="complement()"
           [style.color]="readableOn(complement())">
        <strong>{{ complement() }}</strong>
        <span>Speculare · contrasto {{ contrast() }}:1</span>
      </div>
    </div>
  `,
  styles: `
    :host { display: block; width: 260px; font: 14px/1.4 system-ui, sans-serif; color: #1f2430; }
    .wheel {
      position: relative; width: 260px; aspect-ratio: 1; border-radius: 50%;
      background:
        radial-gradient(circle closest-side, #fff, transparent),
        conic-gradient(hsl(0 100% 50%), hsl(60 100% 50%), hsl(120 100% 50%),
                       hsl(180 100% 50%), hsl(240 100% 50%), hsl(300 100% 50%), hsl(360 100% 50%));
      touch-action: none; cursor: crosshair;
      box-shadow: 0 0 0 1px #0002;
    }
    .wheel:focus-visible { outline: 3px solid #2563eb; outline-offset: 3px; }
    .shade { position: absolute; inset: 0; border-radius: 50%; background: #000; pointer-events: none; }
    .thumb {
      position: absolute; width: 22px; height: 22px; border-radius: 50%;
      border: 3px solid #fff; box-shadow: 0 0 0 1px #0006, 0 2px 4px #0004;
      transform: translate(-50%, -50%); pointer-events: none;
    }
    .thumb.mirror { width: 14px; height: 14px; border-width: 2px; }
    .value { display: grid; gap: 4px; margin-top: 16px; }
    .value input { width: 100%; accent-color: #2563eb; }
    .swatches { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 16px; }
    .swatch { display: grid; gap: 2px; padding: 12px; border-radius: 8px; box-shadow: 0 0 0 1px #0002; }
    .swatch span { font-size: 12px; opacity: .85; }
  `,
})
export class CircularColorPicker {
  /** Colore selezionato (hex). Supporta il two-way binding: [(color)]="..." */
  readonly color = model('#3b82f6');
  /** Emette il colore speculare ogni volta che cambia. */
  readonly complementChange = output<string>();

  protected readonly hsv = signal<Hsv>(rgbToHsv(...(parseHex('#3b82f6')!)));
  protected dragging = false;

  protected readonly mirror = computed(() => mirrorColor(this.hsv()));
  protected readonly complement = computed(() => toHex(hsvToRgb(this.mirror())));
  protected readonly contrast = computed(() =>
    contrastOnWhite(hsvToRgb(this.mirror())).toFixed(1));

  protected readonly thumb = computed(() => this.position(this.hsv()));
  protected readonly mirrorThumb = computed(() => this.position(this.mirror()));

  constructor() {
    // HSV -> hex verso l'esterno
    effect(() => {
      const hex = toHex(hsvToRgb(this.hsv()));
      untracked(() => { if (hex !== this.color()) this.color.set(hex); });
    });
    // hex dall'esterno -> HSV (solo se diverso da quello corrente)
    effect(() => {
      const rgb = parseHex(this.color());
      if (!rgb) return;
      untracked(() => {
        if (toHex(hsvToRgb(this.hsv())) !== toHex(rgb)) {
          const next = rgbToHsv(...rgb);
          // se il colore è grigio/nero, conserva la tonalità corrente
          this.hsv.set(next.s === 0 || next.v === 0 ? { ...next, h: this.hsv().h } : next);
        }
      });
    });
    effect(() => this.complementChange.emit(this.complement()));
  }

  /** Posizione del cursore in % rispetto al cerchio (angolo orario da ore 12). */
  private position({ h, s }: Hsv) {
    const a = (h * Math.PI) / 180;
    return { x: 50 + 50 * s * Math.sin(a), y: 50 - 50 * s * Math.cos(a) };
  }

  protected onPointer(e: PointerEvent, start: boolean) {
    if (start) {
      this.dragging = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (!this.dragging) return;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const h = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    const s = Math.min(Math.hypot(dx, dy) / (r.width / 2), 1);
    this.hsv.update(c => ({ ...c, h, s }));
  }

  protected onKey(e: KeyboardEvent) {
    const step = e.shiftKey ? 10 : 2;
    const c = this.hsv();
    const moves: Record<string, Hsv> = {
      ArrowRight: { ...c, h: (c.h + step) % 360 },
      ArrowLeft: { ...c, h: (c.h - step + 360) % 360 },
      ArrowUp: { ...c, s: Math.min(1, c.s + step / 100) },
      ArrowDown: { ...c, s: Math.max(0, c.s - step / 100) },
    };
    if (moves[e.key]) {
      e.preventDefault();
      this.hsv.set(moves[e.key]);
    }
  }

  protected setValue(v: number) {
    this.hsv.update(c => ({ ...c, v }));
  }

  /** Testo bianco o scuro, a seconda di quale legge meglio sullo sfondo. */
  protected readableOn(hex: string): string {
    return luminance(parseHex(hex) ?? [0, 0, 0]) > 0.4 ? '#111827' : '#ffffff';
  }
}
