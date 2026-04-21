-- Create assets table
CREATE TABLE IF NOT EXISTS public.assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inventoryNumber TEXT UNIQUE NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    serialNumber TEXT,
    acquisitionDate DATE NOT NULL,
    cost NUMERIC NOT NULL,
    location TEXT NOT NULL,
    responsible TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create movements table
CREATE TABLE IF NOT EXISTS public.movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assetId UUID REFERENCES public.assets(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    date DATE NOT NULL,
    reason TEXT,
    newLocation TEXT,
    authorizedBy TEXT NOT NULL,
    assetInventoryNumber TEXT NOT NULL,
    assetDescription TEXT NOT NULL,
    previousLocation TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Turn off Row Level Security (RLS) for testing/demo purposes
-- (In a production environment, you should enable RLS and set appropriate policies)
ALTER TABLE public.assets DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.movements DISABLE ROW LEVEL SECURITY;

-- Insert initial dummy data
INSERT INTO public.assets (inventoryNumber, description, category, serialNumber, acquisitionDate, cost, location, responsible, status) VALUES
('INST-2026-0001', 'Laptop Dell Latitude 5420', '2.02', 'DL-123456', '2026-01-15', 12500, 'Departamento de Informática', 'Carlos Pérez', 'Bueno'),
('INST-2026-0002', 'Escritorio de Madera Caoba', '2.02', 'S/N', '2026-02-10', 3500, 'Recursos Humanos', 'Ana Gómez', 'Bueno'),
('INST-2026-0003', 'Impresora Multifuncional HP', '2.02', 'HP-987654', '2025-11-20', 4200, 'Contabilidad', 'Luis Martínez', 'Regular'),
('INST-2026-0004', 'Silla Ergonómica', '2.02', 'S/N', '2023-05-12', 1500, 'Administración', 'María López', 'Malo');
