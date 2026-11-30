import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-theme-selector',
  templateUrl: './theme-selector.html',
  host: {
    '[class]': '"relative block"'
  }
})
export class ThemeSelector {}
