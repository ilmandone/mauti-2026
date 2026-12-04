import { Component, computed, inject, input } from '@angular/core';
import { Dialog } from '../../dialog/dialog';
import { ThemeService } from '../../../services/theme.service';
import { RgbColorPicker } from '../../rgb-color-picker/rgb-color-picker';
import { ThemeColorKey } from '../../../services/theme.utils';

@Component({
  imports: [Dialog, RgbColorPicker],
  selector: 'app-theme-selector-dialog',
  templateUrl: './theme-selector-dialog.html',
})
export class ThemeSelectorDialog {
  private _themeService = inject(ThemeService);

  protected primaryColor = computed(() => this._themeService.getColor(ThemeColorKey.PRIMARY) ?? '');
}
