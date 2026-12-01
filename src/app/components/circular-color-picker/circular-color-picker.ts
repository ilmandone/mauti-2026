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
  templateUrl: './circular-color-picker.html',
  styleUrl: './circular-color-picker.css'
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
