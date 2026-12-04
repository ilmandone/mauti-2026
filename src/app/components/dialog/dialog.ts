import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-dialog',
  templateUrl: './dialog.html',
  host: {
    '[class]':
      '`relative block p-5 w-[90svw] ${maxWidth()} rounded-sm backdrop-blur-xl backdrop-invert-10`',
  },
})
export class Dialog {
  maxWidth = input<string>('max-w-md');
}
