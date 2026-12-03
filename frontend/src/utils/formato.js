// Formatea un precio en pesos mexicanos; las rentas se muestran por mes.
export const formatPrecio = (precio, operacion) => {
  const n = Number(precio).toLocaleString('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return operacion === 'renta' ? `${n} / mes` : n;
};
