# PACS-Intranet — Regras de negócio

Etapa 4.7 — 14/12/2026. Escopo: manutenção predial. Referências: [Backlog](BACKLOG.md) e [Roadmap](ROADMAP.md).

## 1. Regras consolidadas

| ID | Regra |
|---|---|
| RN-001 | Priorizar manutenção predial. |
| RN-002 | Permitir expansão modular futura. |
| RN-003 | Usuários podem acumular perfis. |
| RN-004 | Somente Administrador administra empresas, contratos e usuários privilegiados. |
| RN-005 | Preservar cadastro autônomo do requisitante. |
| RN-006 | Preservar abertura de demandas pelo requisitante, sem autorização adicional. |
| RN-007 | Somente Manutenção abre OS. |
| RN-008 | Supervisor consulta demandas abertas, mas não abre OS. |
| RN-009 | Supervisor gerencia exclusivamente OS da própria empresa. |
| RN-010 | Aceite fiscal exclusivo da Manutenção. |
| RN-011 | Toda OS exige contrato. |
| RN-012 | Equipe interna utiliza empresa e contrato genéricos. |
| RN-013 | Status da demanda acompanha automaticamente as OS. |
| RN-014 | Conclusão da OS exige anexos reais. |
| RN-015 | Toda retirada de material exige OS. |
| RN-016 | Retirada permitida até o aceite fiscal. |
| RN-017 | Nome do técnico informado em texto livre. |
| RN-018 | GMAT é referência principal dos materiais. |
| RN-019 | Valor unitário de referência informado manualmente. |
| RN-020 | Quadros de avisos isolados por grupo. |
| RN-021 | Integrantes autorizados podem criar, editar e arquivar avisos do grupo. |
| RN-022 | Administrador e Manutenção administram ramais. |
| RN-023 | Página inicial com avisos acima e demandas abaixo, conforme acesso. |
| RN-024 | Temas claro e escuro. |
| RN-025 | Sem troca obrigatória de senha no primeiro acesso. |

## 2. Perfis e permissões

Matriz de planejamento por perfil isolado. A = autorizado; R = restrito ao escopo; N = não autorizado; P = proposta a confirmar. A acumulação de perfis não deve contornar isolamento organizacional. Administrador não recebe automaticamente atribuições operacionais.

| Operação | Admin | Manutenção | Supervisor | Almoxarife | Requisitante |
|---|---|---|---|---|---|
| Administrar usuários, empresas e contratos | A | N | N | N | N |
| Administrar departamentos | A | N | N | N | N |
| Abrir demanda | N | N | N | N | A |
| Consultar demandas | N | A | R | N | R |
| Gerenciar demandas | N | A | N | N | N |
| Abrir OS | N | A | N | N | N |
| Consultar OS | N | A | R | R | N |
| Atualizar, anexar e concluir OS | N | A | R | N | N |
| Aceite fiscal | N | A | N | N | N |
| Consultar contratos | A | A | R | N | N |
| Cadastrar materiais e movimentar estoque | N | N | N | A | N |
| Consultar relatórios de estoque | P | P | N | A | N |
| Consultar ramais | P | A | P | P | P |
| Administrar ramais | A | A | N | N | N |
| Quadro de avisos | R | R | R | P | P |
| Alternar tema | A | A | A | A | A |

Restrições: requisitante acompanha suas próprias demandas; supervisor consulta demandas abertas da manutenção e somente contratos e OS da própria empresa; almoxarife consulta OS elegíveis para retirada. A autorização deve ser aplicada no servidor a cada operação, inclusive acesso direto por ID e download de arquivos. Combinações incompatíveis de perfis e regras de acesso de administrador a avisos ainda precisam de definição.

## 3. Empresas e contratos

Uma empresa pode ter vários contratos, diferenciados por número e objeto. Não vincular um contrato simultaneamente a múltiplos departamentos. Preservar cadastro existente: empresa, número, objeto, início, fim e observações. A administração por outros departamentos fica para expansão futura.

Toda OS exige contrato. Para equipe interna, utilizar empresa genérica e contrato padrão (exemplo: número `0000000`, objeto `Equipe interna`). Proteção contra exclusão, tratamento de vigência e migração das OS antigas sem contrato devem ser definidos antes da implementação; não atribuir contratos históricos arbitrariamente.

## 4. Demandas e OS

Fluxo: requisitante abre demanda; manutenção analisa e abre OS; equipe executa; manutenção ou supervisor autorizado conclui com anexos; manutenção realiza aceite fiscal; sistema sincroniza demanda.

O supervisor pode identificar demandas pertinentes e pedir à manutenção a abertura da OS pelos canais existentes. Não haverá funcionalidade específica de solicitação de OS nesta versão, salvo decisão posterior.

### Sincronização proposta

| Situação | Status da demanda |
|---|---|
| Sem OS | Pendente |
| OS Aberta, Em Andamento, Aguardando Peças, Pendente ou Concluída | Em andamento |
| Todas as OS com aceite fiscal | Concluído |

Manter os três estados atuais da demanda. A regra de múltiplas OS (todas aprovadas), o encerramento sem OS e a alteração manual ainda precisam de confirmação. Atualizar o status no backend na mesma transação da alteração da OS; considerar também criação de OS vinculada e concorrência. Não mudar as regras atuais de abertura pelo requisitante.

### Estados da OS

Aberta; Em Andamento; Aguardando Peças; Pendente; Concluída; Aprovada (denominação planejada para substituir Finalizada). Concluída significa execução terminada, ainda sem aceite fiscal. Aprovada é o encerramento fiscal, sem reabertura operacional comum. Registrar responsável e data do aceite. Não exigir novo anexo no aceite. Reprovação e retorno à execução antes do aceite precisam de regra definida.

### Anexos

Substituir campo textual por seletor de arquivos e upload real. Validar formato, tamanho e autorização; armazenar em volume persistente, com metadados e acesso protegido. Integrar arquivos ao backup. PDF e imagens, quantidade de arquivos e limites são propostas a confirmar. Preservar registros históricos de anexos textuais sem fingir que existem arquivos correspondentes.

## 5. Almoxarifado

Cadastro: GMAT, código interno, descrição, categoria, unidade, saldo calculado, valor unitário manual, localização, observações e situação. Estoque mínimo é melhoria proposta. Agrupar marcas diferentes somente quando tecnicamente equivalentes, com mesmo GMAT e unidade. Não incluir número de série, fabricante/modelo obrigatório ou Part Number nesta versão.

Movimentações: entrada, retirada para OS, devolução, perda/avaria e ajuste de inventário. Registrar material, quantidade, data, horário e usuário responsável; retirada exige OS e nome do técnico em texto livre. Permitir quantidades fracionárias quando compatíveis com a unidade. Impedir saldo negativo e atualizar saldo e histórico atomicamente; preservar histórico em correções.

O almoxarife consulta todas as OS ainda não aprovadas, inclusive Concluída, sem poder alterar seu status. Após aceite fiscal não permitir novas retiradas. Devolução posterior, permissões de perdas/ajustes e materiais sem GMAT precisam de definição.

Relatórios: consumo por período, GMAT, material, categoria, OS, técnico, empresa e contrato; custo estimado para orçamento anual. Valor manual não equivale a custo contábil de aquisição. Preservação do valor histórico e exportação Excel são propostas. A manutenção deverá consultar materiais vinculados à OS.

## 6. Post-its e comunicação

Quadro interno da manutenção separado dos quadros das terceirizadas. Cada empresa tem seu próprio quadro, compartilhado entre seus supervisores de diferentes dias e turnos. Supervisor não visualiza, edita ou arquiva avisos da manutenção ou de outra empresa. Compartilhar demandas não significa compartilhar avisos.

Criação rápida, edição e arquivamento por integrantes autorizados; identificação do autor e data/hora. Isolamento no backend, inclusive consultas diretas por ID. Avisos privados individuais não previstos inicialmente; compartilhamento de todos os avisos entre supervisores da mesma empresa é a proposta padrão. Cores, fixação, expiração e histórico detalhado são sugestões. Quadros de requisitantes e almoxarifes ainda precisam de definição; não conceder acesso automaticamente.

## 7. Ramais e interface

Ramais: número, setor e nome da pessoa; pesquisa pelos três campos. Administrador e Manutenção adicionam, editam e removem. Consulta por todos os perfis e nome opcional são propostas de interface.

Menu superior permanente, filtrado por permissões. Início: quadro de avisos acima, demandas abaixo. Manutenção vê demandas abertas e avisos internos; supervisor vê demandas abertas em consulta e avisos da própria empresa. Para almoxarife, propõe-se OS elegíveis na parte inferior; para requisitante, próprias demandas. Administrador vê conteúdo conforme perfis atribuídos. Não expor quadros sem autorização definida. Temas claro e escuro; persistência da escolha proposta.

## 8. Futuro

Patrimônio separado do estoque: número patrimonial, GMAT quando aplicável, descrição, marca/modelo, série, Part Number, nota de empenho, departamento, localização, responsável, conservação e histórico de transferências. Controle interno, não substitui sistema oficial. Expansão multissetorial, centralização de demandas, prevenção de duplicidades e múltiplos almoxarifados ficam fora do escopo imediato.
