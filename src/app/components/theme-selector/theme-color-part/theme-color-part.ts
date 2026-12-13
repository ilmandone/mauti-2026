import { Component, input, model } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';

const MIN = 0;
const MAX = 255;

/** Limits a number to the [MIN, MAX] integer range. */
function clamp(value: number): number {
  return Math.min(MAX, Math.max(MIN, Math.round(value)));
}

@Component({
  imports: [],
  selector: 'app-theme-color-part',
  templateUrl: './theme-color-part.html',
  host: {
    '[class]': '`relative block box-border w-48 lg:w-52`',
  },
})
export class ThemeColorPart implements FormValueControl<number> {
  // Models
  readonly value = model.required<number>();
  readonly touched = model(false);

  // Inputs
  readonly disabled = input(false);
  readonly id = input.required<string>();
  readonly label = input.required<string>();

  protected readonly minValue = MIN;
  protected readonly maxValue = MAX;

  protected onInput(event: Event): void {
    const element = event.target as HTMLInputElement;
    const raw = element.valueAsNumber;

    // Empty or partial input (e.g. "" or "-"): wait for blur to normalize.
    if (Number.isNaN(raw)) {
      return;
    }

    const corrected = clamp(raw);
    if (corrected !== raw) {
      element.value = String(corrected);
    }
    this.value.set(corrected);
  }

  protected onBlur(event: Event): void {
    const element = event.target as HTMLInputElement;
    const raw = element.valueAsNumber;
    const corrected = Number.isNaN(raw) ? clamp(this.value()) : clamp(raw);

    element.value = String(corrected);
    this.value.set(corrected);
    this.touched.set(true);
  }
}
