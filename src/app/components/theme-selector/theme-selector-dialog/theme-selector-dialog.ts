import { Component, computed, inject, linkedSignal } from '@angular/core';
import { Dialog } from '../../dialog/dialog';
import { ThemeService } from '../../../shared/services/theme.service';
import { ThemeColorKey } from '../../../shared/services/theme.utils';
import { ThemeColorPart } from '../theme-color-part/theme-color-part';
import {
  complementaryOklchColor,
  OklchToRGB,
  rgbToOklch,
  type RGB,
} from '../../../shared/utils/colors.utils';

@Component({
  imports: [Dialog, ThemeColorPart],
  selector: 'app-theme-selector-dialog',
  templateUrl: './theme-selector-dialog.html',
})
export class ThemeSelectorDialog {
  private _themeService = inject(ThemeService);

  private _primaryColor = computed(() => this._themeService.getColor(ThemeColorKey.PRIMARY) ?? '');

  /** Editable RGB channels, re-synced whenever the primary theme color changes. */
  protected rgb = linkedSignal<RGB>(() => OklchToRGB(this._primaryColor()) ?? { r: 0, g: 0, b: 0 });

  protected onChannelChange(channel: keyof RGB, value: number): void {
    const rgb = { ...this.rgb(), [channel]: value };

    this.rgb.set(rgb);
    this._updatePrimaryColor(rgb);
  }

  private _updatePrimaryColor(rgb: RGB): void {
    const primaryColor = rgbToOklch(rgb);
    const secondaryColor = complementaryOklchColor(primaryColor);

    this._themeService.setColor(ThemeColorKey.PRIMARY, primaryColor);
    if (secondaryColor) this._themeService.setColor(ThemeColorKey.SECONDARY, secondaryColor);
  }
}
