import { Link } from 'react-router-dom';
import LogoEstateElite from '../ui/LogoEstateElite';

const Footer = () => (
  <footer className="w-full py-12 border-t border-outline-variant bg-surface-low">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-4 md:px-10 max-w-container mx-auto">
      <div className="flex flex-col gap-4">
        <Link to="/propiedades" className="text-primary hover:opacity-80 transition-opacity">
          <LogoEstateElite iconSize={28} />
        </Link>
        <p className="text-on-surface-variant font-body text-body-md">
          Conectamos a compradores, vendedores y agentes con las mejores propiedades del mercado.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-primary font-bold font-body text-body-md mb-2">Legal</span>
        <Link to="/privacidad" className="text-on-surface-variant hover:text-primary transition-colors font-body text-body-md">Política de Privacidad</Link>
        <Link to="/terminos"   className="text-on-surface-variant hover:text-primary transition-colors font-body text-body-md">Términos de Servicio</Link>
        <Link to="/cookies"    className="text-on-surface-variant hover:text-primary transition-colors font-body text-body-md">Política de Cookies</Link>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-primary font-bold font-body text-body-md mb-2">Empresa</span>
        <Link to="/nosotros" className="text-on-surface-variant hover:text-primary transition-colors font-body text-body-md">Sobre Nosotros</Link>
        <Link to="/contacto" className="text-on-surface-variant hover:text-primary transition-colors font-body text-body-md">Contáctanos</Link>
      </div>

      <div className="flex flex-col gap-4 lg:items-end">
        <p className="text-on-surface-variant font-body text-label-sm">
          © 2024 EstateElite. Todos los derechos reservados.
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
