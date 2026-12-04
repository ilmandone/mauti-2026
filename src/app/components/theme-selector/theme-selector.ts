import { Component, inject } from '@angular/core';
import { CircularColorPicker } from '../circular-color-picker/circular-color-picker';
import { Dialog } from '@angular/cdk/dialog';
import { ThemeSelectorDialog } from './theme-selector-dialog/theme-selector-dialog';

@Component({
  imports: [],
  selector: 'app-theme-selector',
  templateUrl: './theme-selector.html',
  host: {
    '[class]': '"relative block"',
  },
})
export class ThemeSelector {
  private _dialog = inject(Dialog);

  protected openDialog() {
    const dialogRef = this._dialog.open(ThemeSelectorDialog);


  }
}
