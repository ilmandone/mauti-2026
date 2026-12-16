import { Component, computed, input, model, signal } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { clamp, MAX, MIN } from './theme-color-part.utils';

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

  protected focused = signal(false)

  /**
   * Select the whole value on focus, so typing replaces it.
   * @param event
   * @protected
   */
  protected onFocus(event: Event): void {
    const element = event.target as HTMLInputElement;

    // Deferred so a mouse click does not collapse the selection right after focus.
    setTimeout(() => element.select());

    this.focused.set(true)
  }

  /**
   * Clamp and update value on input
   * @param event
   * @protected
   */
  protected onInput(event: Event): void {
    const element = event.target as HTMLInputElement;
    const raw = element.valueAsNumber;
    if (Number.isNaN(raw)) {
      this.value.set(0);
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
    this.focused.set(false)
  }

  /** Value padded with leading zeros to 3 characters, e.g. 1 becomes "001". */
  protected readonly displayedValue = computed(() => String(this.value()).padStart(3, '0'));

  //#region Privates

  /**
   * Clamps the raw input value, falling back to the current value when it is not a number.
   * @param raw
   * @private
   */
  private getCorrectedValue(raw: number): number {
    return clamp(Number.isNaN(raw) ? this.value() : raw);
  }

  //#endregion
}
