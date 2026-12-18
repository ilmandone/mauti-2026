import { Component, computed, effect, inject, linkedSignal } from '@angular/core';
import { Dialog } from '../../dialog/dialog';
import { ThemeService } from '../../../shared/services/theme.service';
import { ThemeColorKey } from '../../../shared/services/theme.utils';
import { ThemeColorPart } from '../theme-color-part/theme-color-part';
import {
  complementaryOklchColor,
  OklchToRGB,
  type RGB,
  rgbToOklch,
} from '../../../shared/utils/colors.utils';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { DialogRef } from '@angular/cdk/dialog';

@Component({
  imports: [Dialog, ThemeColorPart, FormField, FormRoot],
  selector: 'app-theme-selector-dialog',
  templateUrl: './theme-selector-dialog.html',
})
export class ThemeSelectorDialog {
  private _dialogRef = inject<DialogRef<void>>(DialogRef);
  private _themeService = inject(ThemeService);

  private _primaryColor = computed(() => this._themeService.getColor(ThemeColorKey.PRIMARY) ?? '');
  private _rgb = linkedSignal<RGB>(() => OklchToRGB(this._primaryColor()) ?? { r: 0, g: 0, b: 0 });

  protected fieldRGB = form(this._rgb, {
    submission: {
      action: async () => {
        // Close the dialog on Enter key
        this._dialogRef.close();
      },
    },
  });

  constructor() {
    // Update colors values on new input
    effect((_) => {
      const rgb = this._rgb();
      if (rgb) this._updateThemeColors(rgb);
    });
  }

  /**
   * Apply the submitted color as primary and its complementary as secondary.
   * @param rgb
   * @private
   */
  private _updateThemeColors(rgb: RGB): void {
    const primaryColor = rgbToOklch(rgb);
    const secondaryColor = complementaryOklchColor(primaryColor);

    this._themeService.setColor(ThemeColorKey.PRIMARY, primaryColor);
    if (secondaryColor) this._themeService.setColor(ThemeColorKey.SECONDARY, secondaryColor);
  }
}
