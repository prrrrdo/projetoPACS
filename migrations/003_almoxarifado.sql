-- SIGMaH
-- Migration 003: Módulo de Almoxarifado
-- Cadastro de materiais e histórico de movimentações.
-- Preserva as tabelas e os registros existentes.

BEGIN;

-- ==================================================
-- 1. CADASTRO DE MATERIAIS
-- ==================================================

CREATE TABLE public.almoxarifado_materiais (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    codigo_interno VARCHAR(30)
        GENERATED ALWAYS AS ('MAT-' || id::text) STORED
        UNIQUE,

    gmat VARCHAR(50),

    descricao VARCHAR(255) NOT NULL,
    categoria VARCHAR(100),

    unidade_estoque VARCHAR(20) NOT NULL,
    unidade_aquisicao VARCHAR(20) NOT NULL,

    fator_conversao NUMERIC(15,3) NOT NULL DEFAULT 1,
    permite_fracionamento BOOLEAN NOT NULL DEFAULT FALSE,

    saldo NUMERIC(15,3) NOT NULL DEFAULT 0,

    valor_unitario_referencia NUMERIC(15,6),

    localizacao VARCHAR(255),
    observacoes TEXT,

    ativo BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT almox_material_descricao_check
        CHECK (BTRIM(descricao) <> ''),

    CONSTRAINT almox_material_gmat_check
        CHECK (gmat IS NULL OR BTRIM(gmat) <> ''),

    CONSTRAINT almox_material_unidades_check
        CHECK (
            BTRIM(unidade_estoque) <> ''
            AND BTRIM(unidade_aquisicao) <> ''
        ),

    CONSTRAINT almox_material_fator_check
        CHECK (
            fator_conversao > 0
            AND fator_conversao < 'Infinity'::numeric
        ),

    CONSTRAINT almox_material_saldo_check
        CHECK (
            saldo >= 0
            AND saldo < 'Infinity'::numeric
        ),

    CONSTRAINT almox_material_valor_check
        CHECK (
            valor_unitario_referencia IS NULL
            OR (
                valor_unitario_referencia >= 0
                AND valor_unitario_referencia < 'Infinity'::numeric
            )
        ),

    CONSTRAINT almox_material_fracionamento_check
        CHECK (
            permite_fracionamento
            OR (
                saldo = TRUNC(saldo)
                AND fator_conversao = TRUNC(fator_conversao)
            )
        ),

    CONSTRAINT almox_material_conversao_check
        CHECK (
            unidade_aquisicao <> unidade_estoque
            OR fator_conversao = 1
        )
);

-- ==================================================
-- 2. HISTÓRICO DE MOVIMENTAÇÕES
-- ==================================================

CREATE TABLE public.almoxarifado_movimentacoes (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    material_id INTEGER NOT NULL
        REFERENCES public.almoxarifado_materiais(id)
        ON DELETE RESTRICT,

    usuario_id INTEGER NOT NULL
        REFERENCES public.users(id)
        ON DELETE RESTRICT,

    ordem_servico_id INTEGER
        REFERENCES public.ordens_servico(id)
        ON DELETE RESTRICT,

    movimentacao_origem_id INTEGER
        REFERENCES public.almoxarifado_movimentacoes(id)
        ON DELETE RESTRICT,

    tipo VARCHAR(30) NOT NULL,

    quantidade NUMERIC(15,3) NOT NULL,

    quantidade_informada NUMERIC(15,3) NOT NULL,
    unidade_informada VARCHAR(20) NOT NULL,
    unidade_estoque VARCHAR(20) NOT NULL,
    fator_conversao NUMERIC(15,3) NOT NULL DEFAULT 1,

    saldo_anterior NUMERIC(15,3) NOT NULL,
    saldo_posterior NUMERIC(15,3) NOT NULL,

    valor_unitario_referencia NUMERIC(15,6),

    tecnico VARCHAR(150),
    justificativa TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT almox_mov_tipo_check
        CHECK (
            tipo IN (
                'ENTRADA',
                'RETIRADA',
                'DEVOLUCAO',
                'PERDA',
                'AJUSTE_POSITIVO',
                'AJUSTE_NEGATIVO'
            )
        ),

    CONSTRAINT almox_mov_quantidade_check
        CHECK (
            quantidade > 0
            AND quantidade < 'Infinity'::numeric
            AND quantidade_informada > 0
            AND quantidade_informada < 'Infinity'::numeric
            AND fator_conversao > 0
            AND fator_conversao < 'Infinity'::numeric
        ),

    CONSTRAINT almox_mov_unidades_check
        CHECK (
            BTRIM(unidade_informada) <> ''
            AND BTRIM(unidade_estoque) <> ''
        ),

    CONSTRAINT almox_mov_conversao_check
        CHECK (
            quantidade = quantidade_informada * fator_conversao
        ),

    CONSTRAINT almox_mov_saldo_check
        CHECK (
            saldo_anterior >= 0
            AND saldo_anterior < 'Infinity'::numeric
            AND saldo_posterior >= 0
            AND saldo_posterior < 'Infinity'::numeric
        ),

    CONSTRAINT almox_mov_operacao_saldo_check
        CHECK (
            (
                tipo IN (
                    'ENTRADA',
                    'DEVOLUCAO',
                    'AJUSTE_POSITIVO'
                )
                AND saldo_posterior = saldo_anterior + quantidade
            )
            OR
            (
                tipo IN (
                    'RETIRADA',
                    'PERDA',
                    'AJUSTE_NEGATIVO'
                )
                AND saldo_posterior = saldo_anterior - quantidade
            )
        ),

    CONSTRAINT almox_mov_valor_check
        CHECK (
            valor_unitario_referencia IS NULL
            OR (
                valor_unitario_referencia >= 0
                AND valor_unitario_referencia < 'Infinity'::numeric
            )
        ),

    CONSTRAINT almox_mov_os_check
        CHECK (
            (
                tipo IN ('RETIRADA', 'DEVOLUCAO')
                AND ordem_servico_id IS NOT NULL
            )
            OR
            (
                tipo NOT IN ('RETIRADA', 'DEVOLUCAO')
                AND ordem_servico_id IS NULL
            )
        ),

    CONSTRAINT almox_mov_tecnico_check
        CHECK (
            tipo <> 'RETIRADA'
            OR (
                tecnico IS NOT NULL
                AND BTRIM(tecnico) <> ''
            )
        ),

    CONSTRAINT almox_mov_origem_check
        CHECK (
            (
                tipo = 'DEVOLUCAO'
                AND movimentacao_origem_id IS NOT NULL
            )
            OR
            (
                tipo <> 'DEVOLUCAO'
                AND movimentacao_origem_id IS NULL
            )
        ),

    CONSTRAINT almox_mov_justificativa_check
        CHECK (
            tipo NOT IN (
                'PERDA',
                'AJUSTE_POSITIVO',
                'AJUSTE_NEGATIVO'
            )
            OR (
                justificativa IS NOT NULL
                AND BTRIM(justificativa) <> ''
            )
        )
);

-- ==================================================
-- 3. ÍNDICES PARA CONSULTAS
-- ==================================================

CREATE INDEX idx_almox_materiais_gmat
    ON public.almoxarifado_materiais(gmat);

CREATE INDEX idx_almox_mov_material
    ON public.almoxarifado_movimentacoes(material_id);

CREATE INDEX idx_almox_mov_os
    ON public.almoxarifado_movimentacoes(ordem_servico_id);

CREATE INDEX idx_almox_mov_usuario
    ON public.almoxarifado_movimentacoes(usuario_id);

CREATE INDEX idx_almox_mov_origem
    ON public.almoxarifado_movimentacoes(movimentacao_origem_id);

CREATE INDEX idx_almox_mov_data
    ON public.almoxarifado_movimentacoes(created_at);

COMMIT;