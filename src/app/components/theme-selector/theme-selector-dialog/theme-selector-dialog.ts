import { Component, computed, effect, inject, linkedSignal } from '@angular/core';
import { Dialog } from '../../dialog/dialog';
import { ThemeService } from '../../../shared/services/theme.service';
import { ThemeColorKey } from '../../../shared/services/theme.utils';
import { ThemeColorPart } from '../theme-color-part/theme-color-part';
import { RGBtoOklch } from '../../../shared/utils/colors.utils';

@Component({
  imports: [Dialog, ThemeColorPart],
  selector: 'app-theme-selector-dialog',
  templateUrl: './theme-selector-dialog.html',
})
export class ThemeSelectorDialog {
  private _themeService = inject(ThemeService);

  private _primaryColor = computed(() => this._themeService.getColor(ThemeColorKey.PRIMARY) ?? '');

  private _primaryRGB = computed(() => RGBtoOklch(this._primaryColor()));

  protected red = linkedSignal(() => this._primaryRGB()?.r ?? 0);
  protected green = linkedSignal(() => this._primaryRGB()?.g ?? 0);
  protected blue = linkedSignal(() => this._primaryRGB()?.b ?? 0);

  constructor() {
    effect(() => {
      console.log(this.red());
    });
  }
}
