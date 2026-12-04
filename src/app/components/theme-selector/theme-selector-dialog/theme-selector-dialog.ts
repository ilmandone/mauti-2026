import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-theme-selector-dialog',
  templateUrl: './theme-selector-dialog.html',
  host: {
    '[class]': '"block relative"',
  },
})
export class ThemeSelectorDialog {}
