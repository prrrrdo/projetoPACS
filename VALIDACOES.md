# SIGMaH — Validações técnicas e funcionais

Documentação consolidada em dezembro de 2026.

## 1. Identificação

| Item | Informação |
|---|---|
| Sistema | SIGMaH |
| Referência funcional | c5ebd91 |
| Data do commit funcional | 17/12/2026 |
| Apresentação acadêmica | 18/12/2026 |
| Primeira implantação institucional | 18/12/2026 |
| Metodologia predominante | Testes manuais, consultas ao banco e verificações operacionais |

A apresentação acadêmica e a primeira implantação institucional utilizaram a mesma versão funcional, com bancos de dados independentes.

Este documento consolida os resultados conhecidos das validações realizadas durante o desenvolvimento e a implantação inicial.

Não constitui certificação de qualidade, auditoria independente ou homologação institucional definitiva.

## 2. Metodologia

As validações realizadas durante o desenvolvimento compreenderam:

- Interação manual com a interface web.
- Testes de requisições ao backend.
- Verificação de respostas e mensagens de erro.
- Consultas SQL ao PostgreSQL.
- Verificação de registros e históricos.
- Testes de regras de negócio.
- Testes de regressão após alterações.
- Verificação de containers e serviços.
- Testes de backup e restauração.

Os resultados foram analisados durante o desenvolvimento, com correções e novas verificações quando necessário.

### 2.1. Classificação dos resultados

| Classificação | Significado |
|---|---|
| Validado | Resultado satisfatório nos cenários efetivamente testados |
| Parcialmente validado | Validação de cenários específicos, sem cobertura integral |
| Pendente | Validação ainda não realizada ou não comprovada |
| Não implementado | Funcionalidade ainda indisponível |

A classificação Validado não implica cobertura integral de todos os cenários possíveis.

## 3. Autenticação e autorização

| ID | Cenário | Situação |
|---|---|---|
| VAL-001 | Autenticação de usuário cadastrado | Validado |
| VAL-002 | Cadastro autônomo de requisitante | Validado |
| VAL-003 | Utilização de sessões de autenticação | Validado |
| VAL-004 | Persistência de sessões no PostgreSQL | Parcialmente validado |
| VAL-005 | Restrições de acesso por perfil | Parcialmente validado |
| VAL-006 | Restrição de acesso sem autenticação | Validado em cenários específicos |
| VAL-007 | Validação de entradas de cadastro e login | Parcialmente validado |
| VAL-008 | Homologação integral da matriz de permissões | Pendente |

Foram realizadas verificações envolvendo os perfis Administrador, Manutenção, Almoxarife e Requisitante.

A existência de controles de autorização não substitui testes sistemáticos de todas as rotas, operações e possibilidades de acesso indevido.

## 4. Demandas e ordens de serviço

| ID | Cenário | Situação |
|---|---|---|
| VAL-009 | Abertura de demanda | Validado |
| VAL-010 | Consulta de demandas | Validado |
| VAL-011 | Abertura de OS vinculada à demanda | Validado |
| VAL-012 | Seleção de contrato na OS | Validado |
| VAL-013 | Abertura de OS sem contrato | Validado |
| VAL-014 | Alteração de status da OS | Validado |
| VAL-015 | Registro de histórico da OS | Validado |
| VAL-016 | Conclusão técnica da OS | Validado |
| VAL-017 | Aceite fiscal | Validado |
| VAL-018 | Restrições após finalização da OS | Validado em cenários específicos |
| VAL-019 | Sincronização automática entre demanda e OS | Não implementado |
| VAL-020 | Upload efetivo de anexos | Não implementado |

A abertura de OS sem contrato permanece permitida na versão operacional.

A obrigatoriedade de contrato constitui requisito de evolução.

O fluxo de conclusão técnica e aceite fiscal distingue os estados Concluída e Finalizada.

## 5. Contratos

| ID | Cenário | Situação |
|---|---|---|
| VAL-021 | Cadastro de contrato | Validado |
| VAL-022 | Edição de contrato | Validado |
| VAL-023 | Consulta de contratos | Validado |
| VAL-024 | Seleção de contrato na abertura de OS | Validado |
| VAL-025 | Exibição dos dados da empresa vinculada | Validado |
| VAL-026 | Classificação visual da vigência | Validado |
| VAL-027 | Restrições administrativas por perfil | Parcialmente validado |

### 5.1. Alertas de vigência

Foram verificados os intervalos de classificação da vigência contratual.

| Dias restantes | Classificação |
|---|---|
| 91 dias ou mais | Vigente |
| 61 a 90 dias | Atenção |
| 31 a 60 dias | Próximo |
| 0 a 30 dias | Iminente |
| Menos de zero dias | Vencido |

Os alertas são apresentados visualmente na aplicação.

Não representam notificações automáticas ou bloqueio de ordens de serviço por vencimento contratual.

## 6. Almoxarifado

| ID | Cenário | Situação |
|---|---|---|
| VAL-028 | Cadastro de materiais | Validado |
| VAL-029 | Edição de materiais | Validado |
| VAL-030 | Inativação de materiais | Validado |
| VAL-031 | Restrição de movimentação de material inativo | Validado |
| VAL-032 | Conversão entre unidade de aquisição e estoque | Validado |
| VAL-033 | Fracionamento de materiais | Validado |
| VAL-034 | Rejeição de fracionamento indevido | Validado |
| VAL-035 | Entrada de materiais | Validado |
| VAL-036 | Retirada de materiais | Validado |
| VAL-037 | Devolução de materiais | Validado |
| VAL-038 | Ajuste positivo de estoque | Validado |
| VAL-039 | Ajuste negativo de estoque | Validado |
| VAL-040 | Registro de histórico de movimentações | Validado |
| VAL-041 | Atualização dos saldos | Validado |
| VAL-042 | Rollback de operação inválida | Validado em cenário específico |
| VAL-043 | Preservação de valores históricos | Parcialmente validado |
| VAL-044 | Integridade sob operações concorrentes | Pendente |

### 6.1. Integração com ordens de serviço

| ID | Cenário | Situação |
|---|---|---|
| VAL-045 | Vinculação de retirada à OS | Validado |
| VAL-046 | Vinculação de devolução à OS | Validado |
| VAL-047 | Consulta de OS elegíveis para movimentação | Validado |
| VAL-048 | Exclusão de OS finalizadas da seleção | Validado |
| VAL-049 | Consulta dos materiais vinculados à OS | Validado |
| VAL-050 | Cálculo do custo líquido de referência | Parcialmente validado |
| VAL-051 | Restrições de movimentação após aceite fiscal | Validado em cenários específicos |

### 6.2. Limitações conhecidas

- A interface de histórico geral de movimentações permanece pendente.
- O indicador financeiro consolidado do estoque permanece pendente.
- Os testes específicos de concorrência permanecem pendentes.
- A homologação integral das permissões do módulo permanece pendente.

O registro de movimentações no banco de dados não deve ser confundido com a existência de uma interface consolidada de consulta.

## 7. Integridade dos dados

As verificações de integridade compreenderam consultas diretas ao PostgreSQL, incluindo:

- Existência de registros.
- Saldos anteriores e posteriores.
- Vinculação entre materiais, movimentações e OS.
- Identificação dos responsáveis pelas operações.
- Histórico de alterações de status.
- Preservação dos registros após operações inválidas.

Foram realizados testes específicos de rollback de movimentações de estoque.

A integridade sob operações simultâneas ainda necessita de validação dedicada.

## 8. Infraestrutura

| ID | Cenário | Situação |
|---|---|---|
| VAL-052 | Execução do backend em container | Validado |
| VAL-053 | Execução do PostgreSQL em container | Validado |
| VAL-054 | Healthcheck do PostgreSQL | Validado |
| VAL-055 | Execução do Nginx | Validado |
| VAL-056 | Acesso HTTPS em desenvolvimento | Validado |
| VAL-057 | Comunicação interna entre serviços | Validado |
| VAL-058 | Isolamento das portas em desenvolvimento | Validado |
| VAL-059 | Utilização de volume persistente | Validado |
| VAL-060 | Reinício manual do backend | Validado |
| VAL-061 | Recarregamento automático do backend | Pendente |
| VAL-062 | Implantação no servidor Linux | Realizada |
| VAL-063 | Identificação atual da imagem institucional | Reconfirmação pendente |
| VAL-064 | Acesso institucional entre unidades | Pendente |

As verificações de infraestrutura em desenvolvimento não representam automaticamente a validação das mesmas condições no ambiente institucional.

## 9. Backup e restauração

| ID | Cenário | Situação |
|---|---|---|
| VAL-065 | Geração de backup PostgreSQL | Validado |
| VAL-066 | Restauração em banco independente | Validado |
| VAL-067 | Conferência de registros após restauração | Validado |
| VAL-068 | Remoção dos bancos temporários de validação | Realizada |
| VAL-069 | Recuperação integral do serviço institucional | Homologação pendente |
| VAL-070 | Backup automatizado e política de retenção | Pendente |

Foram utilizados os recursos pg_dump e pg_restore.

Os testes de restauração foram realizados em bancos independentes, evitando sobrescrever diretamente os bancos operacionais.

Os arquivos de backup permanecem fora do repositório Git.

## 10. Segurança

O histórico de desenvolvimento registra melhorias relacionadas a:

- Validação de entradas.
- Autenticação e autorização.
- Armazenamento de senhas com bcrypt.
- Proteção contra CSRF.
- Proteção da renderização do frontend contra XSS.
- Controle de cache das APIs.
- Isolamento dos ambientes.
- Utilização de HTTPS.

Esses mecanismos representam medidas implementadas ou aprimoradas durante o desenvolvimento.

A eficácia integral dos controles ainda necessita de auditoria abrangente.

Não foi realizada certificação de segurança da aplicação.

## 11. Rastreabilidade do desenvolvimento

| Commit | Data | Alteração |
|---|---|---|
| 52734a0 | 15/11/2026 | Ciclo de vida e auditoria das OS |
| a9ade7e | 26/11/2026 | Modularização do backend |
| f8457fb | 26/11/2026 | Proteção da renderização contra XSS |
| 4861a40 | 26/11/2026 | Reforço da proteção contra CSRF |
| 91a6d7a | 26/11/2026 | Validações de cadastro e login |
| fcb511a | 26/11/2026 | Validações do módulo de demandas |
| 461828e | 09/12/2026 | Validações de OS, auditoria e datas |
| 3f90070 | 10/12/2026 | Tratamento de falhas em contratos |
| 6c576d3 | 11/12/2026 | Proteção de cache e revisão de dependências |
| 1c41287 | 14/12/2026 | Ambiente Docker isolado com HTTPS |
| 23d574c | 14/12/2026 | Consolidação documental da etapa 4.7 |
| 6baa815 | 16/12/2026 | Contratos e perfil Administrador |
| c5ebd91 | 17/12/2026 | Almoxarifado e integração com OS |

Os commits permitem rastrear a evolução do código-fonte.

A existência de um commit não comprova, isoladamente, a aprovação dos testes relacionados à alteração.

## 12. Validações pendentes

| ID | Validação | Objetivo |
|---|---|---|
| VAL-071 | Testes de carga | Avaliar o comportamento sob demanda simultânea |
| VAL-072 | Testes de estresse | Identificar limites e comportamento sob sobrecarga |
| VAL-073 | Testes de concorrência | Verificar integridade em operações simultâneas |
| VAL-074 | Acessibilidade formal | Avaliar a conformidade com critérios de acessibilidade |
| VAL-075 | Auditoria de segurança | Identificar vulnerabilidades e avaliar controles |
| VAL-076 | Homologação de permissões | Validar integralmente as operações por perfil |
| VAL-077 | Piloto operacional | Avaliar o sistema em condições reais de utilização |
| VAL-078 | Homologação institucional | Formalizar a aceitação do sistema |
| VAL-079 | Rollback de atualização | Validar retorno controlado à versão anterior |
| VAL-080 | Testes automatizados | Estabelecer uma suíte reproduzível de regressão |

## 13. Limitações das evidências

A versão funcional de referência não possui uma suíte automatizada de testes versionada.

O comando npm test permanece com a configuração padrão do npm, sem implementação de testes.

Os resultados apresentados neste documento constituem uma consolidação retrospectiva dos testes manuais e das verificações realizadas durante o desenvolvimento.

Não existe um conjunto completo de logs individuais, relatórios automatizados ou evidências reproduzíveis versionadas para todos os cenários descritos.

Não são declarados:

- Percentuais de cobertura de código.
- Capacidade máxima de usuários simultâneos.
- Tempos médios de resposta.
- Disponibilidade percentual.
- Conformidade integral com normas de acessibilidade.
- Ausência de vulnerabilidades.
- Homologação institucional definitiva.

Esses indicadores dependem de medições e avaliações específicas.

## 14. Registro de futuras validações

Recomenda-se que novos testes sejam registrados utilizando a seguinte estrutura:

| Campo | Informação |
|---|---|
| Identificador | Código único do teste |
| Data | Data da execução |
| Versão | Commit ou tag |
| Ambiente | Desenvolvimento, homologação ou produção |
| Objetivo | Regra ou comportamento avaliado |
| Pré-condições | Estado necessário para execução |
| Procedimento | Etapas realizadas |
| Resultado esperado | Comportamento previsto |
| Resultado obtido | Comportamento observado |
| Situação | Aprovado, reprovado ou bloqueado |
| Evidência | Registro sanitizado da execução |
| Responsável | Identificação do executor |

Os registros de evidências não devem conter credenciais, dados pessoais desnecessários ou informações institucionais restritas.

## 15. Conclusão

A primeira versão operacional do SIGMaH foi submetida a verificações funcionais e de infraestrutura durante seu desenvolvimento e implantação.

Os resultados conhecidos sustentam a entrega inicial do MVP, respeitando as limitações e validações pendentes identificadas.

A continuidade do projeto deverá priorizar a estabilidade operacional, a formalização das evidências, a segurança e a evolução controlada das funcionalidades.

## 16. Documentação complementar

- [Apresentação geral](README.md)
- [Ambiente de desenvolvimento](DESENVOLVIMENTO.md)
- [Implantação institucional](IMPLANTACAO.md)
- [Roadmap](ROADMAP.md)
- [Backlog](BACKLOG.MD)
- [Regras de negócio](REGRAS_DE_NEGOCIO.md)
