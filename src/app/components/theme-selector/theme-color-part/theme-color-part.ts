import { Component, computed, input, model } from '@angular/core';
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

  /**
   * Clamp and update value on input
   * @param event
   * @protected
   */
  protected onInput(event: Event): void {
    const element = event.target as HTMLInputElement;
    const raw = element.valueAsNumber;

    if (Number.isNaN(raw)) {
      return;
    }

    const corrected = this.getCorrectedValue(raw);
    if (corrected !== raw) {
      element.value = String(corrected);
    }

    this.value.set(corrected);
  }

  /**
   * Clamp and update value on blur
   * @param event
   * @protected
   */
  protected onBlur(event: Event): void {
    const element = event.target as HTMLInputElement;
    const corrected = this.getCorrectedValue(element.valueAsNumber);

    element.value = String(corrected);
    this.value.set(corrected);
    this.touched.set(true);
  }

  /** Value padded with leading zeros to 3 characters, e.g. 1 becomes "001". */
  protected readonly displayedValue = computed(() => String(this.value()).padStart(3, '0'));

  /**
   * Clamps the raw input value, falling back to the current value when it is not a number.
   * @param raw
   * @private
   */
  private getCorrectedValue(raw: number): number {
    return clamp(Number.isNaN(raw) ? this.value() : raw);
  }
}
