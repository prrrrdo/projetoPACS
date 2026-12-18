# PACS-Intranet — Roadmap de desenvolvimento

Etapa 4.7 consolidada em 14/12/2026. Sequência proposta para 4.8, ainda sujeita à aprovação. Referências: [Backlog](BACKLOG.md) e [Regras de negócio](REGRAS_DE_NEGOCIO.md).

## 1. Ambiente e limites

- Desenvolvimento: `C:\PACS-Desenvolvimento`, branch `develop`, projeto Docker `pacs_dev`, volume `pacs_dev_pgdata`, HTTPS `https://pacs-dev.localhost:3445`.
- Último commit de desenvolvimento informado: `1c41287`. Referência institucional preparada: `6c576d3`. Esses dados são registros da etapa anterior, não uma verificação atual do Git.
- Preservar `main`, tags, pacote institucional e demais ambientes. A atualização institucional da etapa 3.9 e sua homologação continuam independentes.
- Não utilizar dados ou credenciais institucionais sem autorização. Utilizar dados fictícios nos testes. Não remover volumes ou executar limpeza global do Docker.
- Manter Node.js/Express, PostgreSQL, Docker e Nginx; modularizar a aplicação existente, sem microsserviços desnecessários.

## 2. Sequência proposta

| Etapa | Entrega e referências | Critérios de conclusão |
|---|---|---|
| 4.8.1 | Fundamentos técnicos — BL-001–012, 039, 070 | Segurança e estabilidade testadas; migrações versionadas; login, cadastro e APIs existentes sem regressão. |
| 4.8.2 | Perfis e administração — BL-013, 014, 022–024, 027, 038, 040, 049–050 | Cadastros administrativos e autorização por perfil; testes de acesso direto e isolamento por empresa; cadastro autônomo preservado. |
| 4.8.3 | Base visual e navegação — BL-036, 065–069 | Menu autorizado, estrutura da página inicial, temas e CSS compartilhado; integração de conteúdo real nas etapas correspondentes. |
| 4.8.4 | Demandas, contratos e OS — BL-015–021, 037, 051–056 | Contrato obrigatório, upload real, aceite auditado, sincronização de demanda; supervisor consulta demandas, mas não abre OS; testes de migração e anexos. |
| 4.8.5 | Almoxarifado — BL-028–031, 043, 057–060 | Cadastro e movimentações; saldo correto, concorrência sem estoque negativo, retirada com OS e técnico; bloqueio após aceite. |
| 4.8.6 | Relatórios — BL-032–035, 046 | Consumo e custos reconciliados com movimentações; implementar melhorias propostas somente após aprovação. |
| 4.8.7 | Avisos — BL-025, 048, 061–062 | Criar, editar e arquivar; isolamento entre manutenção e empresas, inclusive por API; integração à página inicial. |
| 4.8.8 | Ramais — BL-026, 063–064 | Cadastro, edição, remoção, pesquisa e autorização testados. |
| 4.8.9 | Homologação local — BL-071 | Testes integrados, regressão, permissões, concorrência, recuperação e validação funcional com usuários de teste. |
| 4.8.10 | Preparação institucional — BL-072–073 | Imagem e pacote versionados, migrações, backup de banco e anexos, restauração e rollback ensaiados. Implantação depende de autorização e homologação. |

As etapas 4.8.2 e 4.8.4 compartilham requisitos do Supervisor: primeiro a infraestrutura de autorização, depois as operações de demandas e OS. A interface inicial será integrada progressivamente, sem antecipar módulos não disponíveis.

## 3. Decisões antes de cada módulo

| Etapa | Decisão pendente |
|---|---|
| 4.8.2 | Combinações incompatíveis de perfis, migração dos usuários existentes, vínculo organizacional e acesso administrativo a quadros. |
| 4.8.3 | Persistência do tema e conteúdo inicial de requisitante/almoxarife. |
| 4.8.4 | Demandas sem OS, alteração manual, múltiplas OS, reprovação antes do aceite, formatos e limites dos anexos, vigência contratual, proteção do contrato interno e migração de OS antigas. |
| 4.8.5 | Materiais sem GMAT, permissões de perdas/ajustes e devolução após aceite. |
| 4.8.6 | Estoque mínimo, exportação e valor histórico das movimentações. |
| 4.8.7 | Quadros de requisitantes/almoxarifes, avisos individuais, cores, fixação, expiração e auditoria detalhada. |
| 4.8.8 | Consulta por todos os perfis e obrigatoriedade do nome. |

## 4. Método de trabalho

1. Confirmar requisitos pendentes e inspecionar arquivos atuais antes de alterar.
2. Consolidar alterações por módulo, evitando edições repetidas dos mesmos arquivos.
3. Verificar sintaxe, diff e migrações antes de reiniciar o ambiente de desenvolvimento.
4. Executar testes positivos, negativos e de regressão; corrigir somente problemas identificados ou mudanças aprovadas.
5. Registrar resultados e limitações; realizar commit do módulo validado na branch `develop`.
6. Não integrar à `main` antes da atualização e homologação institucional pendentes e da aprovação da nova versão.

## 5. Critérios gerais de homologação

- Login, logout e cadastro existentes funcionam; usuários sem permissão recebem rejeição também por API.
- Supervisor não abre OS, não altera demandas, não acessa OS/contratos de outras empresas nem avisos internos.
- Requisitante vê status atualizado de suas demandas; aceite fiscal restrito à manutenção.
- Upload e download autorizados; arquivos persistem após reinício; backup e restauração incluem anexos.
- Estoque não fica negativo em retiradas concorrentes; histórico preservado; OS aprovada rejeita novas retiradas.
- Ramais, avisos, temas e navegação funcionam conforme permissões.
- Migrações preservam dados existentes; backup e rollback são testados em ambiente isolado antes da implantação.

Etapas 4.1–4.7 concluídas conforme registros anteriores.

Etapa 4.8 em desenvolvimento na branch develop.

### Módulo de Contratos

Conclusão funcional em 15/12/2026.

Entregas realizadas:

- Migração versionada 002_contratos.sql.
- Ampliação da estrutura de dados contratuais.
- Cadastro integrado dos dados da empresa.
- Implementação inicial do perfil Administrador.
- Repository, Service, Controller e rotas REST.
- Validação de dados e unicidade do número contratual.
- Controle de vigência e alertas de 90, 60 e 30 dias.
- Interface de cadastro, consulta e edição.
- Pesquisa, filtros e indicadores.
- Navegação entre Demandas e Contratos.
- Preservação dos vínculos existentes com Ordens de Serviço.
- Testes funcionais e de autorização do módulo.

As etapas 4.8.2, 4.8.3 e 4.8.4 foram parcialmente atendidas pelo desenvolvimento de Contratos, sem conclusão integral dos respectivos escopos.

### Limitações conhecidas

- Acumulação de múltiplos perfis ainda não implementada.
- Gerenciamento de usuários por interface administrativa pendente.
- Supervisor ainda não implementado.
- Contrato obrigatório em novas OS pendente.
- Estrutura legada de empresas preservada.
- Proteção contra edições concorrentes e formulários desatualizados postergada.
- Notificações automáticas de vencimento postergadas.

### Próxima prioridade

Módulo de Almoxarifado desenvolvido. Próxima prioridade a definir após a apresentação e avaliação dos usuários.

A ordem de implementação foi ajustada para priorizar a disponibilização de funcionalidades operacionais, sem descartar os requisitos anteriores.

Todas as alterações permanecem restritas ao ambiente de desenvolvimento. A integração à branch main e a implantação institucional dependem de homologação e autorização.
:::


### Módulo de Almoxarifado — Etapa 4.8.5

Consolidação funcional em 17/12/2026.

Entregas realizadas:

- Migrações versionadas 003_almoxarifado.sql e 004_almoxarifado_atendimentos.sql.
- Implementação inicial do perfil Almoxarife.
- Cadastro, consulta e edição de materiais.
- Controle de unidades de aquisição e estoque.
- Conversão de unidades e fracionamento.
- Entradas, retiradas, devoluções, perdas e ajustes.
- Histórico persistente de movimentações.
- Retiradas em lote vinculadas às OS.
- Preservação dos valores de referência nas movimentações.
- Consulta dos materiais e custos líquidos nas OS.
- Bloqueio de retiradas e devoluções após aceite fiscal.
- Controle de transições de conclusão e aceite fiscal.
- Integração visual e navegação entre módulos.

Situação: núcleo funcional implementado e validado em desenvolvimento, com complementações e homologação ainda pendentes.

### Preparação da base demonstrativa

Concluída em 17/12/2026.

- Backup da base anterior criado e restaurado com sucesso.
- Limpeza controlada dos registros operacionais de teste.
- Preservação do administrador existente.
- Cadastro de 12 usuários, 8 contratos e 60 materiais.
- Cadastro de 30 demandas e 25 ordens de serviço.
- Registro de 60 históricos de OS.
- Registro de 98 movimentações de almoxarifado.
- Validação dos saldos e custos líquidos.
- Validação visual dos recursos implementados.
- Backup definitivo criado e restaurado com sucesso em banco separado.

Os registros operacionais demonstrativos são fictícios. Eventuais referências a empresas existentes não representam validação de dados contratuais reais.

Os backups permanecem fora do repositório Git.

### Pendências identificadas

- Interface de histórico geral de movimentações.
- Indicador consolidado do valor de referência em estoque.
- Upload efetivo e armazenamento protegido dos anexos.
- Sincronização automática das demandas.
- Testes específicos de concorrência.
- Homologação completa de permissões.
- Demais requisitos anteriores ainda não implementados.

### Próximas etapas

Após a apresentação, avaliar o retorno dos usuários e definir a prioridade entre as complementações do almoxarifado, demandas e OS, relatórios, ramais e demais módulos previstos.

Nenhuma alteração institucional ou integração à branch main está autorizada por esta consolidação.
