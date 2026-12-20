import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SVG,
  formatNumber,
  isHexColor,
  parseViewBox,
  translatedTransform,
} from '@/lib/svgEditor';

describe('svgEditor helpers', () => {
  it('formats numbers deterministically', () => {
    expect(formatNumber(1.23456)).toBe('1.235');
    expect(formatNumber(-0)).toBe('0');
    expect(formatNumber(Number.POSITIVE_INFINITY)).toBe('0');
  });

  it('parses valid viewBoxes and falls back for invalid input', () => {
    expect(parseViewBox('0 0 640 420')).toEqual([0, 0, 640, 420]);
    expect(parseViewBox('-10,20,300,200')).toEqual([-10, 20, 300, 200]);
    expect(parseViewBox('bad input')).toEqual([0, 0, 640, 420]);
    expect(parseViewBox(null)).toEqual([0, 0, 640, 420]);
  });

  it('prepends translation to transforms', () => {
    expect(translatedTransform('', 10, -5)).toBe('translate(10 -5)');
    expect(translatedTransform('rotate(45)', 10, 5)).toBe(
      'translate(10 5) rotate(45)'
    );
  });

  it('consolidates a leading translation', () => {
    expect(translatedTransform('translate(10 20) rotate(45)', 5, -5)).toBe(
      'translate(15 15) rotate(45)'
    );
    expect(translatedTransform('translate(10,20)', -10, -20)).toBe(
      'translate(0 0)'
    );
  });

  it('recognizes hex colors', () => {
    expect(isHexColor('#a1B2c3')).toBe(true);
    expect(isHexColor('none')).toBe(false);
    expect(isHexColor('#123')).toBe(false);
  });

  it('ships a valid-looking sample document', () => {
    expect(DEFAULT_SVG).toContain('<svg');
    expect(DEFAULT_SVG).toContain('viewBox="0 0 640 420"');
  });
});
