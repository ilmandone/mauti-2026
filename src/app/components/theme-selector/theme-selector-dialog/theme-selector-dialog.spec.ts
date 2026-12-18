import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ThemeService } from '../../../shared/services/theme.service';
import { ThemeColorKey } from '../../../shared/services/theme.utils';
import { OklchToRGB, rgbToOklch } from '../../../shared/utils/colors.utils';
import { ThemeSelectorDialog } from './theme-selector-dialog';

describe('ThemeSelectorDialog', () => {
  let fixture: ComponentFixture<ThemeSelectorDialog>;
  let themeService: ThemeService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ThemeSelectorDialog],
    }).compileComponents();

    themeService = TestBed.inject(ThemeService);
    themeService.setColor(ThemeColorKey.PRIMARY, 'oklch(50% 0 0)');
    themeService.setColor(ThemeColorKey.SECONDARY, 'oklch(80% 0.2 45)');
    fixture = TestBed.createComponent(ThemeSelectorDialog);
    await fixture.whenStable();
  });

  it.each([
    { channel: 'red', id: '#red-channel', rgbChannel: 'r', value: 100 },
    { channel: 'green', id: '#green-channel', rgbChannel: 'g', value: 100 },
    { channel: 'blue', id: '#blu-channel', rgbChannel: 'b', value: 100 },
  ] as const)(
    'updates the primary theme color when $channel changes and the form is submitted',
    async ({ id, rgbChannel, value }) => {
      const initialRgb = OklchToRGB('oklch(50% 0 0)');
      const channelInput = (fixture.nativeElement as HTMLElement).querySelector(
        id,
      ) as HTMLInputElement;

      channelInput.value = String(value);
      channelInput.dispatchEvent(new Event('input', { bubbles: true }));
      await fixture.whenStable();

      expect(themeService.getColor(ThemeColorKey.PRIMARY)).toBe('oklch(50% 0 0)');

      (fixture.nativeElement as HTMLElement)
        .querySelector<HTMLButtonElement>('button[type="submit"]')!
        .click();
      await fixture.whenStable();

      expect(themeService.getColor(ThemeColorKey.PRIMARY)).toBe(
        rgbToOklch({ ...initialRgb!, [rgbChannel]: value }),
      );

      const primary = parseOklch(themeService.getColor(ThemeColorKey.PRIMARY));
      const secondary = parseOklch(themeService.getColor(ThemeColorKey.SECONDARY));

      expect(secondary.lightness).toBe(primary.lightness);
      expect(secondary.chroma).toBe(primary.chroma);
      expect(secondary.hue).toBeCloseTo((primary.hue + 180) % 360);
    },
  );

  it('does not write service-driven color changes back to the service', async () => {
    const updatedColor = 'oklch(70% 0.1 120)';

    themeService.setColor(ThemeColorKey.PRIMARY, updatedColor);
    await fixture.whenStable();

    expect(themeService.getColor(ThemeColorKey.PRIMARY)).toBe(updatedColor);
    expect(
      (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('#red-channel')?.value,
    ).toBe(String(OklchToRGB(updatedColor)?.r));
  });
});

function parseOklch(value: string | null) {
  const match = value?.match(/^oklch\(([^\s]+)\s+([^\s]+)\s+([\d.]+)\)$/);
  if (!match) throw new Error(`Invalid Oklch color: ${value}`);

  return {
    lightness: match[1],
    chroma: match[2],
    hue: Number(match[3]),
  };
}