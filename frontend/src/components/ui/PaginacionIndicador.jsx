import { motion } from 'framer-motion';
import { CircleCheck } from 'lucide-react';

const anchoOverlay = (pagina) => 24 + (pagina - 1) * 36;

const PaginacionIndicador = ({ paginaActual, totalPaginas, onAnterior, onSiguiente, onIrPagina }) => {
  if (totalPaginas <= 1) return null;

  const esFin     = paginaActual === totalPaginas;
  const expandido = paginaActual === 1;

  const irA = (p) => {
    onIrPagina(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col items-center justify-center gap-8 mt-12">

      {/* h-8 = 32px fijo → overlay usa inset-y-0 + my-auto para centrarse exactamente */}
      <div className="flex items-center gap-6 relative h-8">
        {Array.from({ length: totalPaginas }).map((_, i) => {
          const pg     = i + 1;
          const activo = i < paginaActual;
          return (
            <div
              key={i}
              role="button"
              tabIndex={0}
              onClick={() => irA(pg)}
              onKeyDown={(e) => e.key === 'Enter' && irA(pg)}
              title={`Ir a página ${pg}`}
              className={`w-2 h-2 rounded-full relative z-10 cursor-pointer hover:scale-150 transition-transform ${
                activo ? 'bg-white' : 'bg-outline-variant'
              }`}
            />
          );
        })}

        {/* inset-y-0 + my-auto + height explícito = centrado perfecto independiente del tamaño */}
        <motion.div
          initial={{ width: '12px', height: '24px' }}
          animate={{ width: `${anchoOverlay(paginaActual)}px`, height: '24px' }}
          className="absolute inset-y-0 -left-2 my-auto bg-teal rounded-full"
          style={{ zIndex: 0 }}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 20,
            mass: 0.8,
            bounce: 0.25,
            duration: 0.6,
          }}
        />
      </div>

      {/* Botones — misma mecánica isExpanded del ProgressIndicator original */}
      <div className="w-full max-w-sm">
        <motion.div
          className="flex items-center gap-1"
          animate={{ justifyContent: expandido ? 'stretch' : 'space-between' }}
        >
          {!expandido && (
            <motion.button
              initial={{ opacity: 0, width: 0, scale: 0.8 }}
              animate={{ opacity: 1, width: '80px', scale: 1 }}
              transition={{
                type: 'spring',
                stiffness: 400,
                damping: 15,
                mass: 0.8,
                bounce: 0.25,
                duration: 0.6,
                opacity: { duration: 0.2 },
              }}
              onClick={() => irA(paginaActual - 1)}
              className="px-4 py-3 text-on-surface flex items-center justify-center bg-surface-container font-semibold rounded-full hover:bg-surface-high transition-colors flex-1 w-16 text-sm"
            >
              Anterior
            </motion.button>
          )}

          <motion.button
            onClick={esFin ? undefined : () => irA(paginaActual + 1)}
            animate={{ flex: expandido ? 1 : 'inherit' }}
            disabled={esFin}
            className={`px-4 py-3 rounded-full text-white transition-colors flex-1 w-56 ${
              esFin ? 'bg-teal cursor-default' : 'bg-primary hover:bg-primary-container'
            } ${!expandido ? 'w-44' : ''}`}
          >
            <div className="flex items-center font-semibold justify-center gap-2 text-sm">
              {esFin && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 15, mass: 0.5, bounce: 0.4 }}
                >
                  <CircleCheck size={16} />
                </motion.div>
              )}
              {esFin ? 'Fin de resultados' : 'Siguiente'}
            </div>
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default PaginacionIndicador;
