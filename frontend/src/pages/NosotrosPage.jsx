import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { contenidoService } from '../services/contenidoService';

const NOSOTROS_DEFAULT = {
  stats: [
    { valor: '150+', etiqueta: 'Propiedades Premium' },
    { valor: '2.5B', etiqueta: 'En Transacciones' },
    { valor: '12', etiqueta: 'Años de Experiencia' },
  ],
  mision: 'Facilitar el acceso a las propiedades más exclusivas del mercado con transparencia absoluta, profesionalismo técnico y una dedicación incansable a la satisfacción de nuestros clientes.',
  vision: 'Ser el referente global en consultoría inmobiliaria premium, innovando constantemente en la forma en que el mundo descubre y habita espacios de lujo.',
};

const SHADOW = { boxShadow: '0 2px 4px rgba(19,27,46,0.08), 0 12px 24px rgba(19,27,46,0.04)' };

const ValorCard = ({ icono, titulo, descripcion }) => (
  <div className="p-8 rounded-2xl transition-all duration-300 hover:bg-white hover:shadow-xl text-center group cursor-default">
    <div className="w-16 h-16 mx-auto bg-surface-container rounded-2xl flex items-center justify-center mb-6 text-on-surface-variant transition-colors group-hover:bg-secondary group-hover:text-white">
      {icono}
    </div>
    <h4 className="font-headline text-[18px] font-bold text-on-surface mb-3">{titulo}</h4>
    <p className="font-body text-body-md text-on-surface-variant">{descripcion}</p>
  </div>
);

const TeamCard = ({ nombre, rol, iniciales, grad }) => (
  <div className="group">
    <div className="relative h-80 rounded-xl overflow-hidden mb-5 shadow-lg" style={{ background: grad }}>
      <div className="absolute inset-0 flex items-center justify-center select-none">
        <span className="text-white/10 font-headline font-bold leading-none" style={{ fontSize: 160 }}>{iniciales[0]}</span>
      </div>
      <div className="absolute bottom-0 left-0 right-0 p-5" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.35), transparent)' }}>
        <div className="w-8 h-8 rounded-full bg-white/15 border border-white/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
        </div>
      </div>
    </div>
    <h4 className="font-headline text-[20px] font-bold text-on-surface">{nombre}</h4>
    <p className="font-body text-label-md text-secondary mt-1">{rol}</p>
  </div>
);

const NosotrosPage = () => {
  const [datos, setDatos] = useState(NOSOTROS_DEFAULT);

  useEffect(() => {
    contenidoService.obtener('nosotros')
      .then((d) => { if (d) setDatos({ ...NOSOTROS_DEFAULT, ...d }); })
      .catch(() => {});
  }, []);

  return (
  <div className="min-h-screen flex flex-col bg-surface">
    <Navbar />

    {/* Hero */}
    <section
      className="relative min-h-[85vh] flex items-center overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0b1c30 0%, #131b2e 45%, #1a2840 70%, #0d2236 100%)' }}
    >
      <div className="absolute top-1/4 right-0 w-[500px] h-[500px] rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(88,121,170,0.12) 0%, transparent 70%)' }} />
      <div className="absolute bottom-0 left-1/3 w-72 h-72 rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(124,131,155,0.08) 0%, transparent 70%)' }} />

      <div className="relative z-10 max-w-container mx-auto px-4 md:px-10 py-28">
        <div className="max-w-2xl">
          <h1 className="font-headline text-[44px] md:text-[60px] font-bold text-white leading-tight mb-6">
            Redefiniendo el mercado inmobiliario de lujo
          </h1>
          <p className="font-body text-body-lg text-white/70 mb-10 max-w-xl leading-relaxed">
            En EstateElite, no solo vendemos propiedades; construimos el escenario para tus mejores momentos.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              to="/propiedades"
              className="inline-flex items-center justify-center bg-secondary-container text-on-secondary-container px-8 py-4 rounded-xl font-body font-bold text-label-md hover:brightness-110 transition-all active:scale-95"
            >
              Descubrir Propiedades
            </Link>
          </div>
        </div>
      </div>
    </section>

    {/* Nuestra Trayectoria */}
    <section className="py-24 bg-surface">
      <div className="max-w-container mx-auto px-4 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <span className="font-body text-label-md text-secondary uppercase tracking-widest">Nuestra Trayectoria</span>
            <h2 className="font-headline text-[32px] font-bold text-on-surface leading-tight">
              Un legado de excelencia y visión
            </h2>
            <p className="font-body text-body-lg text-on-surface-variant leading-relaxed">
              Nacimos con una misión clara: elevar el estándar de servicio en el sector de bienes raíces. En EstateElite, entendemos que la adquisición de una propiedad de lujo es más que una transacción; es una decisión de vida que requiere precisión, discreción y una visión estratégica.
            </p>
            <p className="font-body text-body-lg text-on-surface-variant leading-relaxed">
              Combinamos tecnología de punta con una atención personalizada sin precedentes, asegurando que cada cliente encuentre no solo una casa, sino un santuario que refleje su éxito y aspiraciones.
            </p>
            <div className="flex gap-10 pt-4">
              {datos.stats.map(({ valor, etiqueta }) => (
                <div key={etiqueta}>
                  <p className="font-headline text-[28px] font-bold text-primary">{valor}</p>
                  <p className="font-body text-label-sm text-outline">{etiqueta}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative h-[500px] rounded-2xl overflow-hidden shadow-2xl" style={{ background: 'linear-gradient(135deg, #e5eeff 0%, #dce9ff 50%, #d3e4fe 100%)' }}>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
              <div className="w-20 h-20 rounded-2xl bg-primary/8 border border-primary/10 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-primary/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <p className="font-headline text-[14px] font-bold text-primary/20 uppercase tracking-widest">EstateElite</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* Misión y Visión */}
    <section className="py-24 bg-surface-container">
      <div className="max-w-container mx-auto px-4 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl p-10 border-l-4 transition-shadow hover:shadow-md" style={{ ...SHADOW, borderLeftColor: '#0c9488' }}>
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-6" style={{ background: 'rgba(12,148,136,0.1)', color: '#0c9488' }}>
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="font-headline text-[24px] font-bold text-on-surface mb-4">Nuestra Misión</h3>
            <p className="font-body text-body-lg text-on-surface-variant leading-relaxed">
              {datos.mision}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-10 border-l-4 border-l-primary transition-shadow hover:shadow-md" style={SHADOW}>
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6 text-primary">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <h3 className="font-headline text-[24px] font-bold text-on-surface mb-4">Nuestra Visión</h3>
            <p className="font-body text-body-lg text-on-surface-variant leading-relaxed">
              {datos.vision}
            </p>
          </div>
        </div>
      </div>
    </section>

    {/* Valores */}
    <section className="py-24 bg-surface text-center">
      <div className="max-w-container mx-auto px-4 md:px-10">
        <h2 className="font-headline text-[32px] font-bold text-on-surface mb-16">Los Pilares de Nuestro Éxito</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <ValorCard
            icono={<svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>}
            titulo="Integridad"
            descripcion="Ética inquebrantable en cada trato y transparencia total en cada paso."
          />
          <ValorCard
            icono={<svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>}
            titulo="Excelencia"
            descripcion="Buscamos incansablemente solo lo mejor para nuestra selecta clientela."
          />
          <ValorCard
            icono={<svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>}
            titulo="Innovación"
            descripcion="Tecnología de vanguardia aplicada para encontrar tu hogar ideal."
          />
          <ValorCard
            icono={<svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
            titulo="Compromiso"
            descripcion="Acompañamiento total desde el primer contacto hasta la entrega de llaves."
          />
        </div>
      </div>
    </section>

    {/* Equipo */}
    <section className="py-24 bg-surface-container overflow-hidden">
      <div className="max-w-container mx-auto px-4 md:px-10">
        <h2 className="font-headline text-[32px] font-bold text-on-surface text-center mb-16">Líderes de la Excelencia</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <TeamCard nombre="Carlos Mendoza" rol="CEO & Founder" iniciales="CM" grad="linear-gradient(135deg, #0b1c30 0%, #213145 100%)" />
          <TeamCard nombre="Elena Rivas" rol="Directora Comercial" iniciales="ER" grad="linear-gradient(135deg, #131b2e 0%, #1d3a5c 100%)" />
          <TeamCard nombre="Javier Soler" rol="Head of Innovation" iniciales="JS" grad="linear-gradient(135deg, #0d2236 0%, #1a3a58 100%)" />
        </div>
      </div>
    </section>

    {/* CTA */}
    <section className="py-24 bg-surface">
      <div className="max-w-container mx-auto px-4 md:px-10">
        <div
          className="rounded-3xl p-12 md:p-20 text-center relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #131b2e 0%, #1a2840 100%)' }}
        >
          <h2 className="font-headline text-[36px] md:text-[44px] font-bold text-white mb-6">
            ¿Listo para encontrar tu próximo hogar?
          </h2>
          <p className="font-body text-body-lg text-white/65 mb-10 max-w-2xl mx-auto">
            Déjanos guiarte a través de las propiedades más exclusivas del mercado y vive la experiencia EstateElite.
          </p>
          <Link
            to="/propiedades"
            className="inline-flex items-center gap-2 bg-secondary-container text-on-secondary-container px-12 py-5 rounded-xl font-body font-bold text-label-md hover:brightness-110 transition-all active:scale-95 shadow-lg"
          >
            Ver Propiedades
          </Link>
        </div>
      </div>
    </section>

    <Footer />
  </div>
  );
};

export default NosotrosPage;
