import { Component, computed, effect, model, output, signal } from '@angular/core';
import {
  ColorSelection,
  complementaryHslColor,
  parseHex,
  parseOklch,
  relativeLuminance,
  rgbToHex,
  rgbToOklch,
  RGB,
} from './rgb-color-picker.utils';

const DEFAULT_RGB: RGB = { r: 59, g: 130, b: 246 };

@Component({
  selector: 'app-rgb-color-picker',
  templateUrl: './rgb-color-picker.html',
  styleUrl: './rgb-color-picker.css',
})
export class RgbColorPicker {
  // Input
  readonly color = model<string>('#ffffff');

  // Output
  readonly complementChange = output<string>();
  readonly selectionChange = output<ColorSelection>();

  protected readonly rgb = computed(
    () => parseHex(this.color()) ?? parseOklch(this.color()) ?? DEFAULT_RGB,
  );

  protected readonly selection = computed<ColorSelection>(() => {
    const rgb = this.rgb();
    const complement = complementaryHslColor(rgb);
    return {
      hex: rgbToHex(rgb),
      oklch: rgbToOklch(rgb),
      complementHex: rgbToHex(complement),
      complementOklch: rgbToOklch(complement),
    };
  });

  protected readonly thumb = computed(() => ({
    left: (this.rgb().r / 255) * 100,
    top: 100 - (this.rgb().g / 255) * 100,
  }));

  protected readonly blueTrack = computed(() => {
    const { r, g } = this.rgb();
    return `linear-gradient(90deg, rgb(${r} ${g} 0), rgb(${r} ${g} 255))`;
  });

  protected readonly selectedTextColor = computed(() => this._textColor(this.rgb()));
  protected readonly complementTextColor = computed(() =>
    this._textColor(complementaryHslColor(this.rgb())),
  );
  protected readonly dragging = signal(false);

  constructor() {
    effect(() => {
      const selection = this.selection();
      this.complementChange.emit(selection.complementHex);
      this.selectionChange.emit(selection);
    });
  }

  //#region Interactions

  protected onPointerDown(event: PointerEvent): void {
    this.dragging.set(true);
    if (event.currentTarget instanceof HTMLElement) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    this._updateFromPointer(event);
  }

  protected onPointerMove(event: PointerEvent): void {
    if (this.dragging()) this._updateFromPointer(event);
  }

  protected onPointerUp(): void {
    this.dragging.set(false);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    const step = event.shiftKey ? 10 : 1;
    const next = { ...this.rgb() };

    switch (event.key) {
      case 'ArrowLeft':
        next.r -= step;
        break;
      case 'ArrowRight':
        next.r += step;
        break;
      case 'ArrowDown':
        next.g -= step;
        break;
      case 'ArrowUp':
        next.g += step;
        break;
      case 'Home':
        next.r = 0;
        break;
      case 'End':
        next.r = 255;
        break;
      default:
        return;
    }

    event.preventDefault();
    this._writeColor(next);
  }

  protected onBlueInput(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    this._writeColor({ ...this.rgb(), b: Number(event.target.value) });
  }

  //#endregion

  //#region Privates

  private _updateFromPointer(event: PointerEvent): void {
    if (!(event.currentTarget instanceof HTMLElement)) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0) return;

    const r = Math.round(
      Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)) * 255,
    );
    const g = Math.round(
      (1 - Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height))) * 255,
    );
    this._writeColor({ ...this.rgb(), r, g });
  }

  private _writeColor(rgb: RGB): void {
    const channels = {
      r: Math.max(0, Math.min(255, Math.round(rgb.r))),
      g: Math.max(0, Math.min(255, Math.round(rgb.g))),
      b: Math.max(0, Math.min(255, Math.round(rgb.b))),
    };
    this.color.set(rgbToHex(channels));
  }

  private _textColor(rgb: RGB): string {
    return relativeLuminance(rgb) > 0.179 ? '#000000' : '#ffffff';
  }

  //#endregion
}
