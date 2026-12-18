
BEGIN;

-- Identificador comum das retiradas realizadas
-- em um mesmo atendimento do almoxarifado.

ALTER TABLE public.almoxarifado_movimentacoes
    ADD COLUMN atendimento_id UUID;

-- O identificador de atendimento será utilizado
-- exclusivamente nas movimentações de retirada.

ALTER TABLE public.almoxarifado_movimentacoes
    ADD CONSTRAINT almox_mov_atendimento_check
    CHECK (
        atendimento_id IS NULL
        OR tipo = 'RETIRADA'
    );

-- Impede a repetição de um mesmo material
-- dentro de um único atendimento.

CREATE UNIQUE INDEX idx_almox_mov_atendimento_material
    ON public.almoxarifado_movimentacoes (
        atendimento_id,
        material_id
    )
    WHERE atendimento_id IS NOT NULL;

COMMENT ON COLUMN
    public.almoxarifado_movimentacoes.atendimento_id
IS
    'Identificador comum das retiradas de materiais realizadas em um mesmo atendimento.';

COMMIT;
