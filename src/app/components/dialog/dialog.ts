import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-dialog',
  templateUrl: './dialog.html',
  host: {
    '[class]': '`relative block w-[90svw] ${maxWidth()}`',
  },
})
export class Dialog {
  maxWidth = input<string>('max-w-md');
}
