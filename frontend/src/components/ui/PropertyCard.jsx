import { useNavigate } from 'react-router-dom';
import BotonFavorito from './BotonFavorito';
import imgUrl from '../../utils/imgUrl';
import { formatPrecio } from '../../utils/formato';

const BADGE = {
  venta: { texto: 'Venta', clase: 'bg-teal-fixed text-teal-on-fixed' },
  renta: { texto: 'Renta', clase: 'bg-secondary-container text-secondary-on-container' },
};

const ESTADO_BADGE = {
  disponible:  null,
  en_proceso:  { texto: 'En proceso',  bg: '#fff3cd', color: '#856404' },
  vendida:     { texto: 'Vendida',     bg: '#f8d7da', color: '#721c24' },
  reservada:   { texto: 'Reservada',   bg: '#cce5ff', color: '#004085' },
};

const PropertyCard = ({ propiedad, esFavorito = false }) => {
  const navigate = useNavigate();
  const { id, titulo, precio, operacion, tipo, ciudad, colonia, metros_cuadrados, recamaras, banos, imagenes, estado, agente } = propiedad;

  const imagen = imgUrl(imagenes?.[0]?.url);
  const badge = BADGE[operacion] || BADGE.venta;
  const estadoBadge = ESTADO_BADGE[estado];

  return (
    <div
      className="bg-white rounded-lg overflow-hidden shadow-card border border-outline-variant/30 flex flex-col group hover:-translate-y-1 hover:shadow-card-hover transition-all duration-300 cursor-pointer"
      onClick={() => navigate(`/propiedades/${id}`)}
    >
      {/* Imagen 16:9 */}
      <div className="relative w-full pt-[56.25%] overflow-hidden bg-surface-dim">
        {imagen ? (
          <img
            src={imagen}
            alt={titulo}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-outline-variant">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            </svg>
          </div>
        )}
        {/* Badge operación */}
        <div className={`absolute top-4 left-4 font-body font-semibold text-label-sm px-3 py-1.5 rounded-full uppercase tracking-wider ${badge.clase}`}>
          {badge.texto}
        </div>
        {/* Badge estado (solo cuando no es disponible) */}
        {estadoBadge && (
          <div
            className="absolute bottom-3 left-3 font-body font-semibold text-[11px] px-2.5 py-1 rounded-full"
            style={{ backgroundColor: estadoBadge.bg, color: estadoBadge.color }}
          >
            {estadoBadge.texto}
          </div>
        )}
        {/* Badge verificado del agente */}
        {agente?.verificado && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-white/90 backdrop-blur text-teal-700 text-[11px] font-semibold px-2 py-1 rounded-full shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Verificado
          </div>
        )}
        {/* Botón favorito */}
        <div className="absolute top-3 right-3">
          <BotonFavorito
            propiedadId={id}
            inicial={esFavorito}
            className="w-8 h-8 rounded-full bg-white/80 backdrop-blur hover:bg-white text-on-surface-variant hover:text-red-500 shadow"
          />
        </div>
      </div>

      {/* Contenido */}
      <div className="p-6 flex flex-col flex-grow">
        <div className="font-headline text-headline-md text-on-surface mb-2">
          {formatPrecio(precio, operacion)}
        </div>
        <h3 className="font-headline text-[18px] font-semibold text-on-surface mb-2 line-clamp-1">
          {titulo}
        </h3>
        <p className="text-on-surface-variant font-body text-body-md mb-4 flex items-center gap-1">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-2.079 3.698-5.142 3.698-9.249a8.25 8.25 0 10-16.5 0c0 4.107 1.754 7.17 3.698 9.249a19.58 19.58 0 002.683 2.282 16.975 16.975 0 001.144.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
          </svg>
          {colonia ? `${colonia}, ${ciudad}` : ciudad}
        </p>

        {/* Características */}
        <div className="flex items-center gap-4 py-4 border-t border-b border-outline-variant/50 mb-6 mt-auto">
          {metros_cuadrados && (
            <>
              <div className="flex items-center gap-1 text-on-surface-variant">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
                <span className="font-body text-body-md">{metros_cuadrados} m²</span>
              </div>
              <div className="w-px h-4 bg-outline-variant/50" />
            </>
          )}
          {recamaras > 0 && (
            <>
              <div className="flex items-center gap-1 text-on-surface-variant">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <span className="font-body text-body-md">{recamaras}</span>
              </div>
              <div className="w-px h-4 bg-outline-variant/50" />
            </>
          )}
          {banos > 0 && (
            <div className="flex items-center gap-1 text-on-surface-variant">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.5 12h15m-15 0a7.5 7.5 0 1015 0m-15 0a7.5 7.5 0 0115 0M4.5 12V6.75A2.25 2.25 0 016.75 4.5h.75" />
              </svg>
              <span className="font-body text-body-md">{banos}</span>
            </div>
          )}
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); navigate(`/propiedades/${id}`); }}
          className="w-full border-2 border-primary text-primary font-body font-semibold text-label-md py-3 rounded-lg hover:bg-primary hover:text-white transition-colors"
        >
          Ver detalle
        </button>
      </div>
    </div>
  );
};

export default PropertyCard;
