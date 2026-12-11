import { Component, computed, inject, signal } from '@angular/core';
import { Dialog } from '../../dialog/dialog';
import { ThemeService } from '../../../services/theme.service';
import { ThemeColorKey } from '../../../services/theme.utils';
import { ThemeColorPart } from '../theme-color-part/theme-color-part';

@Component({
  imports: [Dialog, ThemeColorPart],
  selector: 'app-theme-selector-dialog',
  templateUrl: './theme-selector-dialog.html',
})
export class ThemeSelectorDialog {
  private _themeService = inject(ThemeService);

  protected primaryColor = computed(() => this._themeService.getColor(ThemeColorKey.PRIMARY) ?? '');

  protected red = signal(0);
  protected green = signal(0);
  protected blue = signal(0);
}
