import { Component, inject } from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { ThemeSelectorDialog } from './theme-selector-dialog/theme-selector-dialog';

@Component({
  imports: [],
  selector: 'app-theme-selector',
  template: `
    <!--Current primary and secondary colors-->
    <button class="flex gap-x-2 md:gap-x-4 cursor-pointer" (click)="openDialog()">
      <span class="block relative w-4 h-4 rounded-sm bg-mauti-primary"></span>
      <span class=" block relative w-4 h-4 rounded-sm bg-mauti-secondary"></span>
    </button>
  `,
  host: {
    '[class]': '"relative block"',
  },
})
export class ThemeSelector {
  private _dialog = inject(Dialog);

  protected openDialog() {
    this._dialog.open(ThemeSelectorDialog);
  }
}
