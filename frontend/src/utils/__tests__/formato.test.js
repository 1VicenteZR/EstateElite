import { describe, expect, test } from 'vitest';
import { formatPrecio } from '../formato';

describe('formatPrecio', () => {
  test('formatea precios de venta en pesos mexicanos sin decimales', () => {
    expect(formatPrecio(2500000, 'venta')).toBe('$2,500,000');
  });

  test('agrega "/ mes" a las rentas', () => {
    expect(formatPrecio(15000, 'renta')).toBe('$15,000 / mes');
  });

  test('acepta precios recibidos como texto desde la API', () => {
    expect(formatPrecio('1250000.00', 'venta')).toBe('$1,250,000');
  });

  test('redondea los centavos', () => {
    expect(formatPrecio(9999.6, 'venta')).toBe('$10,000');
  });
});

describe('formatPrecio sin precio válido', () => {
  test.each([null, undefined, '', 'abc', 0, -100])('muestra "Precio a consultar" para %p', (precio) => {
    expect(formatPrecio(precio, 'venta')).toBe('Precio a consultar');
  });

  test('no agrega "/ mes" cuando la renta no tiene precio', () => {
    expect(formatPrecio(null, 'renta')).toBe('Precio a consultar');
  });
});
