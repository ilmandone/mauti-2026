import { Component } from '@angular/core';
import {CircularColorPicker} from '../circular-color-picker/circular-color-picker';

@Component({
  imports: [CircularColorPicker],
  selector: 'app-theme-selector',
  templateUrl: './theme-selector.html',
  host: {
    '[class]': '"relative block"'
  }
})
export class ThemeSelector {}
