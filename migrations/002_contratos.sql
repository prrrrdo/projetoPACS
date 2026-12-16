
-- SIGMaH
-- Migration 002: Ampliação do cadastro de contratos
-- Preserva os contratos existentes e seus vínculos com as OS.

BEGIN;

-- 1. Ampliação da tabela de contratos
ALTER TABLE public.contratos
    ADD COLUMN numero_sei VARCHAR(100),
    ADD COLUMN empresa_nome VARCHAR(255),
    ADD COLUMN nome_fantasia VARCHAR(255),
    ADD COLUMN cnpj VARCHAR(20),
    ADD COLUMN representante VARCHAR(150),
    ADD COLUMN telefone VARCHAR(30),
    ADD COLUMN email VARCHAR(150),
    ADD COLUMN data_inicio DATE,
    ADD COLUMN data_fim DATE,
    ADD COLUMN valor_global NUMERIC(15,2),
    ADD COLUMN gestor VARCHAR(150),
    ADD COLUMN fiscal_titular VARCHAR(150),
    ADD COLUMN fiscal_substituto VARCHAR(150),
    ADD COLUMN supervisor VARCHAR(150),
    ADD COLUMN observacoes TEXT,
    ADD COLUMN situacao VARCHAR(30),
    ADD COLUMN updated_at TIMESTAMPTZ;

-- 2. Preservação dos dados das empresas existentes
UPDATE public.contratos AS c
SET
    empresa_nome = e.nome,
    cnpj = e.cnpj
FROM public.empresas AS e
WHERE c.empresa_id = e.id;

-- 3. Padronização do número do contrato
UPDATE public.contratos
SET numero_contrato = BTRIM(numero_contrato)
WHERE numero_contrato <> BTRIM(numero_contrato);

-- 4. Restrições de integridade
ALTER TABLE public.contratos
    ALTER COLUMN empresa_nome SET NOT NULL,

    ADD CONSTRAINT contratos_numero_contrato_key
        UNIQUE (numero_contrato),

    ADD CONSTRAINT contratos_numero_valido_check
        CHECK (
            numero_contrato <> ''
            AND numero_contrato = BTRIM(numero_contrato)
        ),

    ADD CONSTRAINT contratos_empresa_nome_check
        CHECK (BTRIM(empresa_nome) <> ''),

    ADD CONSTRAINT contratos_vigencia_check
        CHECK (
            data_fim IS NULL
            OR data_inicio IS NULL
            OR data_fim >= data_inicio
        ),

    ADD CONSTRAINT contratos_valor_global_check
        CHECK (
            valor_global IS NULL
            OR valor_global >= 0
        );

COMMIT;
