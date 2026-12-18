import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';
import { ThemeColorKey } from './theme.utils';

describe('ThemeService', () => {
  let themeStyles: HTMLStyleElement;

  beforeEach(() => {
    themeStyles = document.createElement('style');
    themeStyles.textContent = `
      :root {
        --${ThemeColorKey.PRIMARY}: #123456;
        --${ThemeColorKey.SECONDARY}: #234567;
        --${ThemeColorKey.NEUTRAL}: #345678;
      }
    `;
    document.head.append(themeStyles);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    themeStyles.remove();
    document.documentElement.style.removeProperty(`--${ThemeColorKey.PRIMARY}`);
    document.documentElement.style.removeProperty(`--${ThemeColorKey.SECONDARY}`);
    document.documentElement.style.removeProperty(`--${ThemeColorKey.NEUTRAL}`);
  });

  it('should read CSS variables already set on the document', () => {
    const service = TestBed.inject(ThemeService);

    expect(service.getColor(ThemeColorKey.PRIMARY)).toBe('#123456');
    expect(service.getColor(ThemeColorKey.SECONDARY)).toBe('#234567');
    expect(service.getColor(ThemeColorKey.NEUTRAL)).toBe('#345678');
  });

  it('should update the document and current color when setting a value', () => {
    const service = TestBed.inject(ThemeService);

    service.setColor(ThemeColorKey.PRIMARY, '#abcdef');

    expect(service.getColor(ThemeColorKey.PRIMARY)).toBe('#abcdef');
    expect(document.documentElement.style.getPropertyValue(`--${ThemeColorKey.PRIMARY}`)).toBe(
      '#abcdef',
    );
  });

  it('should restore the initial colors on reset', () => {
    const service = TestBed.inject(ThemeService);
    const initialColors = service.colors();

    for (const key of Object.values(ThemeColorKey)) service.setColor(key, '#abcdef');
    service.reset();

    expect(service.colors()).toEqual(initialColors);
    for (const key of Object.values(ThemeColorKey)) {
      expect(document.documentElement.style.getPropertyValue(`--${key}`)).toBe('');
    }
  });
});
