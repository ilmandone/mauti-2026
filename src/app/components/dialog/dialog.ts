import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-dialog',
  templateUrl: './dialog.html',
  host: {
    '[class]': '`relative block max-w-[90svw] ${extraClass()}`',
  },
})
export class Dialog {
  extraClass = input<string>('');
}
