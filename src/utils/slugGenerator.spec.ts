import { slugify } from './slugGenerator';

describe('slugify', () => {
  it('lowercases and replaces spaces with underscores', () => {
    expect(slugify('Hello World')).toBe('hello_world');
  });

  it('strips diacritics and punctuation', () => {
    expect(slugify('Café Project!')).toBe('cafe_project');
  });

  it('collapses repeated whitespace', () => {
    expect(slugify('a   b')).toBe('a_b');
  });
});
