import { describe, expect, test } from 'vitest';
import imgUrl from '../imgUrl';

describe('imgUrl', () => {
  test('construye la ruta pública de una imagen subida', () => {
    expect(imgUrl('prop-123.jpg')).toBe('/uploads/prop-123.jpg');
  });

  test('devuelve null si no hay imagen', () => {
    expect(imgUrl(null)).toBeNull();
    expect(imgUrl('')).toBeNull();
  });
});
