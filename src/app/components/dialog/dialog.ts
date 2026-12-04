import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-dialog',
  templateUrl: './dialog.html',
  host: {
    '[class]': '`relative block p-4 bg-white w-[90svw] ${maxWidth()} rounded-sm`',
  },
})
export class Dialog {
  maxWidth = input<string>('max-w-md');
}
