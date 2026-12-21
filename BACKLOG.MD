# SIGMaH — Backlog

Revisão inicial da etapa 4.7 em 14/12/2026. Atualização para consolidação da primeira versão operacional do SIGMaH em dezembro de 2026.

Este documento consolida requisitos implementados, parcialmente implementados, previstos e propostas de evolução do sistema. Consultar [Regras de negócio](REGRAS_DE_NEGOCIO.md) e [Roadmap](ROADMAP.md).

**Situações:** Previsto = escopo atual; Proposto = melhoria ainda não aprovada; Pendente = decisão necessária; Futuro = fora do escopo imediato; Retirado = proposta substituída ou descartada. A ordem de execução ainda depende de aprovação; Concluído: requisito implementado e validado.
- Parcial: requisito parcialmente implementado.

## Segurança e estabilidade

| ID | Requisito | Situação |
|---|---|---|
| BL-001 | Helmet e cabeçalhos de segurança | Previsto |
| BL-002 | Adequar scripts à CSP | Previsto |
| BL-003 | Rate limit de login | Previsto |
| BL-004 | Rate limit de cadastro | Previsto |
| BL-005 | Complementar validações de autenticação | Previsto |
| BL-006 | Mitigar enumeração de usuários por tempo de resposta | Previsto |
| BL-007 | Remover X-Powered-By | Previsto |
| BL-008 | Executar backend sem root | Previsto |
| BL-009 | Validar variáveis de ambiente na inicialização | Previsto |
| BL-010 | Tratar falhas de conexão PostgreSQL | Previsto |
| BL-011 | Padronizar tratamento global de erros HTTP | Previsto |
| BL-012 | Graceful shutdown | Previsto |

## Administração e arquitetura

| ID | Requisito | Situação |
|---|---|---|
| BL-022 | Perfil Administrador | Concluído |
| BL-023 | Painel de usuários, empresas e contratos | Parcial |
| BL-024 | Cadastro e vinculação de departamentos, sem restringir abertura de demandas | Previsto |
| BL-038 | Acumulação de perfis; combinações incompatíveis a definir | Previsto |
| BL-039 | Arquitetura modular sem antecipar outros departamentos | Concluído |
| BL-040 | Separar perfis, permissões e vínculo organizacional | Previsto |
| BL-049 | Criar, editar, desativar usuários e redefinir senhas | Previsto |
| BL-050 | Autorizar operações no backend e adequar interface | Parcial |

## Demandas

| ID | Requisito | Situação |
|---|---|---|
| BL-051 | Exibir status atualizado ao requisitante | Previsto |
| BL-052 | Sincronizar demanda automaticamente com OS | Previsto |
| BL-053 | Considerar todas as OS vinculadas; regra de conclusão coletiva a confirmar | Proposto |
| BL-054 | Supervisor consulta demandas abertas, sem edição ou abertura de OS | Previsto |
| BL-055 | Encerramento justificado de demandas sem OS | Pendente |

## Ordens de serviço e contratos

| ID | Requisito | Situação |
|---|---|---|
| BL-013 | Perfil Supervisor | Previsto |
| BL-014 | Restringir contratos e OS do supervisor à própria empresa | Previsto |
| BL-015 | Contrato obrigatório em toda OS | Previsto |
| BL-016 | Empresa e contrato genéricos para equipe interna | Previsto |
| BL-017 | Upload real de anexos na conclusão; acesso autorizado | Previsto |
| BL-018 | Controle de vigência contratual; bloqueio por vencimento a confirmar | Parcial |
| BL-019 | Auditoria de alterações relevantes | Parcial |
| BL-020 | Controlar transições de status | Parcial |
| BL-021 | Registrar responsável, data e horário do aceite fiscal | Concluído |
| BL-037 | Backup e recuperação dos anexos | Previsto |
| BL-056 | Encerrar alterações operacionais após aceite fiscal | Parcial |

## Almoxarifado

| ID | Requisito | Situação |
|---|---|---|
| BL-027 | Perfil Almoxarife | Concluído |
| BL-028 | Catálogo de materiais com valor de referência manual | Concluído |
| BL-029 | Entradas, retiradas, devoluções e ajustes com histórico | Parcial |
| BL-030 | Vincular toda retirada a uma OS | Concluído |
| BL-031 | Identificação do técnico por texto livre | Concluído |
| BL-032 | Estoque mínimo e indicação de reposição | Proposto |
| BL-033 | Relatórios de consumo e custos estimados | Previsto |
| BL-034 | Dados para planejamento orçamentário anual | Previsto |
| BL-035 | Exportação para Excel | Proposto |
| BL-043 | GMAT como referência principal | Parcial |
| BL-046 | Preservar valor de referência na movimentação | Concluído |
| BL-057 | Impedir saldo negativo com transações atômicas | Parcial |
| BL-058 | Quantidades inteiras e fracionárias conforme unidade | Concluído |
| BL-059 | Permitir retiradas até o aceite fiscal, inclusive OS concluída | Concluído |
| BL-060 | Agrupar materiais tecnicamente equivalentes com mesmo GMAT e unidade | Pendente |

## Comunicação interna

| ID | Requisito | Situação |
|---|---|---|
| BL-025 | Post-its compartilhados com criação, edição e arquivamento | Previsto |
| BL-048 | Auditoria dos avisos; histórico detalhado a confirmar | Proposto |
| BL-061 | Isolar quadro da manutenção e quadros de cada empresa | Previsto |
| BL-062 | Exibir avisos autorizados na parte superior da página inicial | Previsto |

## Ramais

| ID | Requisito | Situação |
|---|---|---|
| BL-026 | Cadastro, edição, remoção e consulta de ramais | Previsto |
| BL-063 | Pesquisa por número, setor e nome | Previsto |
| BL-064 | Alterações restritas a Administrador e Manutenção | Previsto |

## Interface

| ID | Requisito | Situação |
|---|---|---|
| BL-036 | Temas claro e escuro | Previsto |
| BL-065 | Página inicial com avisos acima e demandas abaixo | Previsto |
| BL-066 | Menu superior compartilhado | Parcial |
| BL-067 | Conteúdo e navegação conforme permissões | Parcial |
| BL-068 | Centralizar estilos e variáveis CSS | Parcial |
| BL-069 | Persistir preferência de tema | Proposto |

## Testes e implantação

| ID | Requisito | Situação |
|---|---|---|
| BL-070 | Migrações versionadas de banco | Parcial |
| BL-071 | Testes integrados, segurança e regressão | Parcial |
| BL-072 | Adequar backup e recuperação | Parcial |
| BL-073 | Preparar pacote institucional e rollback após homologação | Parcial |

## Futuro e propostas retiradas

| ID | Requisito | Situação |
|---|---|---|
| BL-041 | Administração de contratos por outros departamentos | Futuro |
| BL-042 | Substituir Manutenção por Fiscal e Operador | Retirado |
| BL-044 | Fabricante, modelo e Part Number no almoxarifado | Retirado |
| BL-045 | Rastreamento por número de série no almoxarifado | Retirado |
| BL-047 | Múltiplos almoxarifados | Futuro |
| BL-074 | Centralização de demandas nas chefias | Futuro |
| BL-075 | Prevenção de demandas duplicadas | Futuro |
| BL-076 | Controle patrimonial independente | Futuro |
| BL-077 | Transferências patrimoniais | Futuro |
| BL-078 | Inventário de bens permanentes | Futuro |
| BL-079 | Exportação de registros patrimoniais | Futuro |
| BL-080 | Expansão para farmácia, vigilância e serviços gerais | Futuro |

Também ficam fora do escopo: abertura de OS pelo supervisor, compartilhamento de avisos internos com terceirizadas, contratos vinculados simultaneamente a vários setores, custo médio ponderado e troca obrigatória de senha no primeiro acesso.

## Módulo de Contratos — complementações

| ID | Requisito | Situação |
|---|---|---|
| BL-082 | Consulta, pesquisa e filtros de contratos | Concluído |
| BL-083 | Alertas visuais de vencimento em 90, 60 e 30 dias | Concluído |
| BL-084 | Separar situação administrativa da vigência calculada | Concluído |
| BL-085 | Permitir edição do número do contrato preservando vínculos históricos | Concluído |
| BL-086 | Validação de CNPJ opcional, numérico ou alfanumérico, preservando dados legados | Concluído |
| BL-087 | Proteção contra atualizações concorrentes de contratos | Futuro |
| BL-088 | Detecção de formulários contratuais desatualizados | Futuro |
| BL-089 | Notificações automáticas de vencimento por e-mail | Futuro |
| BL-090 | Remover dependências legadas da tabela empresas após análise de impacto | Futuro |
| BL-091 | Padronizar largura dos painéis em 1440 px | Parcial |
| BL-092 | Cadastro integrado de contratos e dados da empresa contratada | Concluído |

As melhorias BL-087, BL-088 e BL-089 foram postergadas para priorizar a entrega de novos módulos.

## Controle de alterações

Preservar os IDs existentes. Novos requisitos recebem IDs sequenciais após o maior ID existente. Registrar decisões pendentes antes da implementação do módulo correspondente. Não considerar sugestões aprovadas automaticamente.


## Módulo de Almoxarifado — complementações

Revisão de 17/12/2026.

| ID | Requisito | Situação |
|---|---|---|
| BL-093 | Unidades distintas de aquisição e estoque com fator de conversão | Concluído |
| BL-094 | Retirada de múltiplos materiais em um único atendimento | Concluído |
| BL-095 | Devolução vinculada à retirada original | Concluído |
| BL-096 | Exibir materiais e custo líquido de referência na OS | Concluído |
| BL-097 | Interface de histórico geral de movimentações com filtros | Previsto |
| BL-098 | Indicador consolidado do valor de referência em estoque | Previsto |
| BL-099 | Bloquear retiradas e devoluções após aceite fiscal | Concluído |
| BL-100 | Preparar e validar base demonstrativa isolada | Concluído |
| BL-101 | Testes específicos de concorrência nas movimentações | Previsto |

### Limitações conhecidas

- Histórico de movimentações disponível no backend, sem interface geral de consulta.
- Valor total do estoque calculável no banco, sem indicador consolidado na interface.
- Upload efetivo de anexos ainda não implementado.
- Sincronização automática das demandas ainda não implementada.
- Regra de encerramento coletivo das OS vinculadas à demanda sujeita à confirmação.
- Valores de materiais representam referências estimadas, não custos contábeis de aquisição.
- Homologação institucional permanece pendente.


## Consolidação operacional — Dezembro de 2026

A versão funcional de referência corresponde ao commit c5ebd91.

A apresentação acadêmica e a implantação institucional utilizam a mesma versão funcional da aplicação, com bancos de dados independentes.

A implantação foi realizada em 18/12/2026. A identificação exata da imagem em execução deverá ser reconfirmada em acesso posterior ao servidor.

### Complementações de infraestrutura e validação

| ID | Requisito | Situação |
|---|---|---|
| BL-102 | Realizar testes de carga e estresse | Previsto |
| BL-103 | Realizar validação formal de acessibilidade | Previsto |
| BL-104 | Realizar auditoria abrangente de segurança | Previsto |
| BL-105 | Realizar piloto operacional e homologação institucional | Previsto |
| BL-106 | Consolidar e versionar configuração de produção sem credenciais ou informações sensíveis | Parcial |

### Justificativas das situações revisadas

- BL-039: arquitetura monolítica modular implementada, com separação de responsabilidades.
- BL-068: estilos compartilhados implementados parcialmente.
- BL-070: migrações versionadas existentes, com complementação das validações pendente.
- BL-071: testes funcionais, integrados e de regressão realizados parcialmente, sem suíte automatizada consolidada.
- BL-072: backups e restaurações do PostgreSQL testados. Recuperação completa de anexos e procedimentos operacionais ainda pendentes.
- BL-073: pacote institucional preparado e utilizado na implantação. Homologação e validação completa de rollback ainda pendentes.
- BL-106: configuração de produção preparada e utilizada na implantação, com revisão e versionamento ainda pendentes.

### Diretrizes de continuidade

- Preservar a versão implantada.
- Manter os bancos de dados de desenvolvimento e produção independentes.
- Utilizar a branch main como referência da versão estável após sua consolidação.
- Utilizar a branch develop para evolução do sistema.
- Priorizar novos requisitos mediante avaliação e aprovação.
- Não considerar implantação técnica como homologação institucional completa.
- Não publicar credenciais, certificados privados ou bancos de dados institucionais.

Esta revisão possui caráter documental e não implementa novas funcionalidades.
