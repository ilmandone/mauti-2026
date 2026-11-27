import {Component, computed, inject} from '@angular/core';
import {ThemeSelector} from '../theme-selector/theme-selector';
import {RouterLink} from '@angular/router';
import {MainState} from '../../state/main.state';

@Component({
  imports: [ThemeSelector, RouterLink],
  selector: 'footer[mauti]',
  templateUrl: './footer.html',
  host: {
    '[class]': "'absolute bottom-0 left-0 w-svw bg-red-200 overflow-x-hidden'",
  }
})
export class Footer {
  private _stateService = inject(MainState)

  protected isAbout = computed(() => this._stateService.currentUrl() === 'about')


}
