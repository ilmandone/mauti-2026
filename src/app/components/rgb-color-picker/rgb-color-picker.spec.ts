import { TestBed } from '@angular/core/testing';
import { RgbColorPicker } from './rgb-color-picker';

describe('RgbColorPicker', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [RgbColorPicker] }).compileComponents();
  });

  it('renders a HEX model value', () => {
    const fixture = TestBed.createComponent(RgbColorPicker);
    fixture.componentRef.setInput('color', '#123456');
    fixture.detectChanges();

    const selectedColor = fixture.nativeElement.querySelector(
      '.swatch output',
    ) as HTMLOutputElement;
    expect(selectedColor.textContent?.trim()).toBe('#123456');
  });

  it('renders an OKLCH model value', () => {
    const fixture = TestBed.createComponent(RgbColorPicker);
    fixture.componentRef.setInput('color', 'oklch(58.7% 0.237 23.7)');
    fixture.detectChanges();

    const selectedColor = fixture.nativeElement.querySelector(
      '.swatch output',
    ) as HTMLOutputElement;
    expect(selectedColor.textContent?.trim()).toBe('#e8012d');
  });
});