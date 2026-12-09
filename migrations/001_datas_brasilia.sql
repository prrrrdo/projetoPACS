-- Executar com psql -v ON_ERROR_STOP=1 --single-transaction -f.
-- Os registros antigos mantêm o instante que a API exibia em UTC.
-- Datas antigas de conclusão digitadas à mão precisam ser conferidas caso a caso.

SET LOCAL TIME ZONE 'UTC';

LOCK TABLE public.contratos, public.demands, public.empresas,
    public.ordens_servico, public.os_historicos, public.users IN ACCESS EXCLUSIVE MODE;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM (VALUES
            ('contratos', 'created_at'),
            ('demands', 'created_at'),
            ('empresas', 'created_at'),
            ('ordens_servico', 'created_at'),
            ('ordens_servico', 'completed_at'),
            ('os_historicos', 'created_at'),
            ('users', 'created_at')
        ) AS esperada(tabela, coluna)
        LEFT JOIN information_schema.columns AS atual
          ON atual.table_schema = 'public'
         AND atual.table_name = esperada.tabela
         AND atual.column_name = esperada.coluna
        WHERE atual.data_type IS DISTINCT FROM 'timestamp without time zone'
    ) THEN
        RAISE EXCEPTION 'Schema inesperado ou migração de datas já aplicada.';
    END IF;
END;
$$;

ALTER TABLE public.contratos
    ALTER COLUMN created_at TYPE timestamptz USING (created_at AT TIME ZONE 'UTC'),
    ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE public.demands
    ALTER COLUMN created_at TYPE timestamptz USING (created_at AT TIME ZONE 'UTC'),
    ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE public.empresas
    ALTER COLUMN created_at TYPE timestamptz USING (created_at AT TIME ZONE 'UTC'),
    ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE public.ordens_servico
    ALTER COLUMN created_at TYPE timestamptz USING (created_at AT TIME ZONE 'UTC'),
    ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP,
    ALTER COLUMN completed_at TYPE timestamptz USING (completed_at AT TIME ZONE 'UTC');

ALTER TABLE public.os_historicos
    ALTER COLUMN created_at TYPE timestamptz USING (created_at AT TIME ZONE 'UTC'),
    ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE public.users
    ALTER COLUMN created_at TYPE timestamptz USING (created_at AT TIME ZONE 'UTC'),
    ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;

ALTER DATABASE :"DBNAME" SET timezone TO 'America/Sao_Paulo';
