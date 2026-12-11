import { Component, computed, inject } from '@angular/core';
import { Dialog } from '../../dialog/dialog';
import { ThemeService } from '../../../services/theme.service';
import { ThemeColorKey } from '../../../services/theme.utils';

@Component({
  imports: [Dialog],
  selector: 'app-theme-selector-dialog',
  templateUrl: './theme-selector-dialog.html',
})
export class ThemeSelectorDialog {
  private _themeService = inject(ThemeService);

  protected primaryColor = computed(() => this._themeService.getColor(ThemeColorKey.PRIMARY) ?? '');
}
