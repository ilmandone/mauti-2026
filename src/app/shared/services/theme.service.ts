import { DOCUMENT } from '@angular/common';
import { inject, Service, signal } from '@angular/core';
import { ThemeColorKey } from './theme.utils';

@Service()
export class ThemeService {
  private root = inject(DOCUMENT).documentElement;

  private _currentColors = signal<Record<ThemeColorKey, string | null>>({
    [ThemeColorKey.PRIMARY]: null,
    [ThemeColorKey.SECONDARY]: null,
    [ThemeColorKey.NEUTRAL]: null,
  });

  constructor() {
    this._initialColors();
  }

  /**
   * Get current whole colors values
   * @returns Return the CSS value set in :root or null
   */
  get colors() {
    return this._currentColors.asReadonly();
  }

  /**
   * Return current value of a specific color
   * @param key
   */
  getColor(key: ThemeColorKey): string | null {
    return this._currentColors()[key];
  }

  /**
   * Set the hex value for a mauti theme color
   * @param key - Color key (es. 'mauti-primary').
   * @param value - CSS value (es. '#ff0000' o 'oklch(...)').
   */
  setColor(key: ThemeColorKey, value: string): void {
    this.root.style.setProperty(`--${key}`, value);
    this._currentColors.update((colors) => ({ ...colors, [key]: value }));
  }

  /**
   * Set all colors at once.
   * @param colors - Record of key and CSS values.
   */
  setColors(colors: Partial<Record<ThemeColorKey, string>>): void {
    for (const [key, value] of Object.entries(colors)) {
      if (value) {
        this.setColor(key as ThemeColorKey, value);
      }
    }
  }

  /**
   * Remove custom values from root to restore initial values
   */
  reset(): void {
    this.root.style.removeProperty(`--${ThemeColorKey.PRIMARY}`);
    this.root.style.removeProperty(`--${ThemeColorKey.SECONDARY}`);
    this.root.style.removeProperty(`--${ThemeColorKey.NEUTRAL}`);

    this._initialColors();
  }

  //#region Privates

  /**
   * Get the initial applied color value
   * @description The values came from CSS rules
   * @private
   */
  private _initialColors(): void {
    this._currentColors.set({
      [ThemeColorKey.PRIMARY]: this._getAppliedColor(ThemeColorKey.PRIMARY),
      [ThemeColorKey.SECONDARY]: this._getAppliedColor(ThemeColorKey.SECONDARY),
      [ThemeColorKey.NEUTRAL]: this._getAppliedColor(ThemeColorKey.NEUTRAL),
    });
  }

  /**
   * Retrieve the applied value for a specific theme color key
   * @param key
   * @private
   */
  private _getAppliedColor(key: ThemeColorKey) {
    const computedStyles = this.root.ownerDocument.defaultView?.getComputedStyle(this.root);
    return (
      computedStyles?.getPropertyValue(`--${key}`).trim() ||
      this.root.style.getPropertyValue(`--${key}`).trim() ||
      null
    );
  }

  //#endregion
}
