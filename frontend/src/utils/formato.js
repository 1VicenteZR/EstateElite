// Formatea un precio en pesos mexicanos; las rentas se muestran por mes.
// Si la propiedad no tiene un precio válido se muestra "Precio a consultar"
// en lugar de "$NaN" o "$0".
export const formatPrecio = (precio, operacion) => {
  const valor = Number(precio);
  if (precio === null || precio === undefined || precio === '' || !Number.isFinite(valor) || valor <= 0) {
    return 'Precio a consultar';
  }
  const n = valor.toLocaleString('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return operacion === 'renta' ? `${n} mensuales` : n; // ERROR CONTROLADO (Fase 5)
};
