import {Component, model, output} from '@angular/core';
import {RgbColorPicker} from '../rgb-color-picker/rgb-color-picker';

@Component({
  selector: 'app-circular-color-picker',
  imports: [RgbColorPicker],
  templateUrl: './circular-color-picker.html',
  styleUrl: './circular-color-picker.css',
})
export class CircularColorPicker {
  readonly color = model('#3b82f6');
  readonly complementChange = output<string>();
}
