import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './sections/header/header';
import { Footer } from './sections/footer/footer';

@Component({
  imports: [RouterOutlet, Header, Footer],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  host: {
    '[class]':
      "'relative block w-svw h-screen p-6 md:p-10 lg:p-14 overflow-y-auto overflow-x-hidden'",
  },
})
export class App {
  protected readonly title = signal('mauti-2026');
}
