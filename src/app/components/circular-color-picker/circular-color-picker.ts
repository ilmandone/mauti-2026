import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  linkedSignal,
  model,
  output,
  untracked,
} from '@angular/core';
import {
  contrastOnWhite,
  HSV,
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

  // Input
  readonly color = model('#3b82f6');

  // Output
  readonly complementChange = output<string>();

  /**
   * HSV is the source of truth while interacting.
   * When `color` changes, HSV is recomputed only if the hex really differs from
   * the current one: this avoids losing hue/saturation (black, gray) and
   * rounding jitter caused by the hsv -> hex -> hsv round trip.
   */
  protected readonly hsv = linkedSignal<string, HSV>({
    source: this.color,
    computation: (hex, previous) => {
      const rgb = parseHex(hex);
      if (!rgb) return previous?.value ?? {h: 0, s: 0, v: 0};
      if (previous && toHex(hsvToRgb(previous.value)) === toHex(rgb)) {
        return previous.value;
      }
      const next = rgbToHsv(...rgb);
      // keep tone if color is black or gray
      return previous && (next.s === 0 || next.v === 0)
        ? {...next, h: previous.value.h}
        : next;
    }
  });
  protected dragging = false;

  protected readonly mirror = computed(() => mirrorColor(this.hsv()));
  protected readonly complement = computed(() => toHex(hsvToRgb(this.mirror())));
  protected readonly contrast = computed(() =>
    contrastOnWhite(hsvToRgb(this.mirror())).toFixed(1));

  protected readonly thumb = computed(() => this._position(this.hsv()));
  protected readonly mirrorThumb = computed(() => this._position(this.mirror()));
  protected readonly selectedTextColor = computed(() => this._readableOn(this.color()))
  protected readonly complementTextColor = computed(() => this._readableOn(this.complement()))

  constructor() {
    // HSV to hex
    effect(() => {
      const hex = toHex(hsvToRgb(this.hsv()));
      untracked(() => { if (hex !== this.color()) this.color.set(hex); });
    });
    // Hex to HSV (only if changed)
    effect(() => {
      const rgb = parseHex(this.color());
      if (!rgb) return;
      untracked(() => {
        if (toHex(hsvToRgb(this.hsv())) !== toHex(rgb)) {
          const next = rgbToHsv(...rgb);

          // keep tone if color is black or gray
          this.hsv.set(next.s === 0 || next.v === 0 ? { ...next, h: this.hsv().h } : next);
        }
      });
    });
    effect(() => this.complementChange.emit(this.complement()));
  }

  //#region Interactions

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
    const moves: Record<string, HSV> = {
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

  //#endregion

  protected setValue(v: number) {
    this.hsv.update(c => ({ ...c, v }));
  }

  /**
   * Keep text readable by the selected hex
   * @param hex
   * @protected
   */
  private _readableOn(hex: string): string {
    return luminance(parseHex(hex) ?? [0, 0, 0]) > 0.4 ? '#111827' : '#ffffff';
  }

  /**
   * Cursor _position in selection circle
   * @param param0
   * @param param0.h
   * @param param0.s
   * @private
   */
  private _position({ h, s }: HSV) {
    const a = (h * Math.PI) / 180;
    return { x: 50 + 50 * s * Math.sin(a), y: 50 - 50 * s * Math.cos(a) };
  }
}
