import {inject, Service} from '@angular/core';
import {takeUntilDestroyed, toSignal} from '@angular/core/rxjs-interop';
import {NavigationStart, Router} from '@angular/router';
import {filter, map} from 'rxjs';

@Service()
export class MainState {

  private _router = inject(Router)

  private _currentUrl = toSignal(
    this._router.events.pipe(
      takeUntilDestroyed(),
      filter(event => event instanceof NavigationStart),
      map(navigationStartEvent => {
        return navigationStartEvent.url.replace('/', '')
      })
    ))

  get currentUrl() {
    return this._currentUrl
  }
}
