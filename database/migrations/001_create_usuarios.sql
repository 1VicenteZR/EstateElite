-- ============================================
-- EstateElite - Migration 001
-- Tabla: usuarios
-- Sprint 1 - Autenticación
-- ============================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE rol_enum AS ENUM ('admin', 'agente', 'comprador');

CREATE TABLE IF NOT EXISTS usuarios (
  id            UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre        VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  NOT NULL UNIQUE,
  password      VARCHAR(255)  NOT NULL,
  rol           rol_enum      NOT NULL DEFAULT 'comprador',
  telefono      VARCHAR(20),
  avatar        VARCHAR(255),
  activo        BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_rol   ON usuarios(rol);

-- Trigger para updated_at automático
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER usuarios_updated_at
  BEFORE UPDATE ON usuarios
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Usuario admin inicial (password: Admin1234!)
INSERT INTO usuarios (nombre, email, password, rol) VALUES (
  'Administrador',
  'admin@estateelite.com',
  crypt('Admin1234!', gen_salt('bf', 12)),
  'admin'
) ON CONFLICT DO NOTHING;
