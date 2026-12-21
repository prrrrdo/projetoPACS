# SIGMaH — Regras de negócio

Planejamento inicial da etapa 4.7 em 14/12/2026. Consolidação da primeira versão operacional em dezembro de 2026. Escopo: manutenção predial. Referências: [Backlog](BACKLOG.MD) e [Roadmap](ROADMAP.md).

## 1. Regras de negócio planejadas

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

Matriz de planejamento por perfil isolado. A = autorizado; R = restrito ao escopo; N = não autorizado; P = proposta a confirmar. A acumulação de perfis não deve contornar isolamento organizacional. Na implementação atual, o Administrador acumula as permissões operacionais da Manutenção e as permissões administrativas de Contratos. A separação definitiva entre perfis e permissões será realizada em etapa futura.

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

O contrato é a referência principal para identificação da prestação de serviços. Uma mesma empresa pode possuir vários contratos, diferenciados por número e objeto.

O cadastro dos dados da empresa é realizado diretamente no formulário do contrato, dispensando cadastro independente de empresas nesta versão.

### 3.1. Dados contratuais

Campos obrigatórios:

- Número do contrato.
- Objeto do contrato.
- Razão social.

Campos complementares:

- Número SEI.
- Nome fantasia.
- CNPJ.
- Nome do representante.
- Telefone.
- E-mail.
- Data de início.
- Data de término.
- Valor global do contrato.
- Gestor do contrato.
- Fiscal titular.
- Fiscal substituto.
- Supervisor da contratada.
- Observações.
- Situação contratual.

O número do contrato deve ser único e pode ser alterado pelo Administrador. Os relacionamentos com as Ordens de Serviço utilizam o identificador interno do contrato, preservando os vínculos após alterações de número.

O CNPJ é opcional, aceitando os formatos numérico e alfanumérico mediante validação. Dados legados inválidos podem ser preservados enquanto não forem modificados.

A identificação dos gestores, fiscais e supervisores é textual nesta versão, sem concessão automática de permissões.

### 3.2. Situação contratual e vigência

A situação administrativa é independente da vigência calculada.

Situações administrativas disponíveis:

- Ativo.
- Suspenso.
- Encerrado.
- Rescindido.
- Não informada.

A vigência é calculada automaticamente considerando as datas contratuais e o fuso horário de Brasília.

| Condição | Vigência |
|---|---|
| Data de início futura | A iniciar |
| Datas insuficientes para determinar a vigência | Não informada |
| Mais de 90 dias restantes | Vigente |
| Entre 61 e 90 dias | Atenção |
| Entre 31 e 60 dias | Vencimento próximo |
| Entre 0 e 30 dias | Vencimento iminente |
| Data de término ultrapassada | Vencido |

A data de início futura tem precedência na classificação. Uma data de término ultrapassada permite identificar vencimento mesmo quando a data de início não foi informada.

Os alertas são apresentados visualmente na interface. Não há envio automático de notificações nem bloqueio automático de OS por vencimento nesta versão.

### 3.3. Permissões

Administrador pode cadastrar, consultar e editar contratos.

Manutenção pode listar e consultar contratos, sem autorização para cadastro ou edição.

Requisitante não possui acesso ao módulo.

A exclusão de contratos não está disponível pela interface ou API, preservando os vínculos históricos.

### 3.4. Integração com Ordens de Serviço

As Ordens de Serviço existentes permanecem vinculadas aos respectivos contratos.

A obrigatoriedade de contrato em toda OS permanece como requisito previsto, ainda não integralmente implementado.

Para a equipe interna, permanece prevista a utilização de contrato genérico padrão. Os registros históricos existentes devem ser preservados, sem atribuição arbitrária de contratos.

A tabela empresas e seus relacionamentos legados serão mantidos temporariamente até a conclusão da análise de impacto.

A administração de contratos por outros departamentos permanece fora do escopo imediato.

## 4. Demandas e OS — planejamento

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

## 5. Almoxarifado — planejamento inicial

Cadastro: GMAT, código interno, descrição, categoria, unidade, saldo calculado, valor unitário manual, localização, observações e situação. Estoque mínimo é melhoria proposta. Agrupar marcas diferentes somente quando tecnicamente equivalentes, com mesmo GMAT e unidade. Não incluir número de série, fabricante/modelo obrigatório ou Part Number nesta versão.

Movimentações: entrada, retirada para OS, devolução, perda/avaria e ajuste de inventário. Registrar material, quantidade, data, horário e usuário responsável; retirada exige OS e nome do técnico em texto livre. Permitir quantidades fracionárias quando compatíveis com a unidade. Impedir saldo negativo e atualizar saldo e histórico atomicamente; preservar histórico em correções.

O almoxarife consulta todas as OS ainda não aprovadas, inclusive Concluída, sem poder alterar seu status. Após aceite fiscal não permitir novas retiradas. Devolução posterior, permissões de perdas/ajustes e materiais sem GMAT precisam de definição.

Relatórios: consumo por período, GMAT, material, categoria, OS, técnico, empresa e contrato; custo estimado para orçamento anual. Valor manual não equivale a custo contábil de aquisição. Preservação do valor histórico e exportação Excel são propostas. A manutenção deverá consultar materiais vinculados à OS.

## 6. Post-its e comunicação — planejamento

Quadro interno da manutenção separado dos quadros das terceirizadas. Cada empresa tem seu próprio quadro, compartilhado entre seus supervisores de diferentes dias e turnos. Supervisor não visualiza, edita ou arquiva avisos da manutenção ou de outra empresa. Compartilhar demandas não significa compartilhar avisos.

Criação rápida, edição e arquivamento por integrantes autorizados; identificação do autor e data/hora. Isolamento no backend, inclusive consultas diretas por ID. Avisos privados individuais não previstos inicialmente; compartilhamento de todos os avisos entre supervisores da mesma empresa é a proposta padrão. Cores, fixação, expiração e histórico detalhado são sugestões. Quadros de requisitantes e almoxarifes ainda precisam de definição; não conceder acesso automaticamente.

## 7. Ramais e interface — planejamento

Ramais: número, setor e nome da pessoa; pesquisa pelos três campos. Administrador e Manutenção adicionam, editam e removem. Consulta por todos os perfis e nome opcional são propostas de interface.

Menu superior permanente, filtrado por permissões. Início: quadro de avisos acima, demandas abaixo. Manutenção vê demandas abertas e avisos internos; supervisor vê demandas abertas em consulta e avisos da própria empresa. Para almoxarife, propõe-se OS elegíveis na parte inferior; para requisitante, próprias demandas. Administrador vê conteúdo conforme perfis atribuídos. Não expor quadros sem autorização definida. Temas claro e escuro; persistência da escolha proposta.

## 8. Futuro

Patrimônio separado do estoque: número patrimonial, GMAT quando aplicável, descrição, marca/modelo, série, Part Number, nota de empenho, departamento, localização, responsável, conservação e histórico de transferências. Controle interno, não substitui sistema oficial. Expansão multissetorial, centralização de demandas, prevenção de duplicidades e múltiplos almoxarifados ficam fora do escopo imediato.


## 9. Implementação do Almoxarifado

Consolidação funcional em 17/12/2026, no ambiente de desenvolvimento.

### 9.1. Cadastro de materiais

- Cada material possui código interno, descrição e unidade de estoque.
- GMAT, categoria, localização e observações complementam o cadastro.
- A unidade de aquisição pode ser diferente da unidade de estoque.
- O fator de conversão determina a quantidade incorporada ao estoque.
- O fracionamento é permitido somente para materiais configurados para essa finalidade.
- Materiais inativos não podem ser utilizados em novas retiradas.
- O valor unitário de referência corresponde à unidade de estoque.

Exemplo: um rolo de cabo de 100 metros pode ser adquirido por rolo e controlado em metros. Uma retirada de 25 metros reduz o saldo em 25 metros.

### 9.2. Movimentações

- Entradas, retiradas, devoluções, perdas e ajustes são registrados individualmente.
- Toda movimentação registra usuário, data, quantidade e saldos anterior e posterior.
- Atualizações de saldo e histórico são realizadas em transações.
- Não permitir saldo negativo.
- Perdas e ajustes exigem justificativa.
- Toda retirada exige OS vinculada e identificação textual do técnico.
- Um atendimento pode agrupar retiradas de diversos materiais.
- Devoluções devem estar vinculadas à retirada original.
- A quantidade devolvida não pode superar a quantidade líquida retirada.

### 9.3. Valores e custos

- O valor unitário de referência é preservado no registro da movimentação.
- A devolução utiliza o valor registrado na retirada original.
- O custo líquido de materiais da OS corresponde ao valor das retiradas menos o valor das devoluções.
- O valor de referência em estoque corresponde ao saldo multiplicado pelo valor unitário de referência atual.
- Esses valores não representam necessariamente o custo contábil de aquisição.

### 9.4. Integração com Ordens de Serviço

- A manutenção pode consultar os materiais vinculados à OS.
- O almoxarife pode realizar retiradas para OS elegíveis.
- OS concluídas tecnicamente permanecem elegíveis até o aceite fiscal.
- O aceite fiscal exige conclusão técnica anterior.
- O status Finalizada representa o aceite fiscal na implementação atual.
- Após o aceite fiscal, não permitir novas retiradas ou devoluções.
- OS finalizadas não podem retornar a estados operacionais.
- O histórico registra o responsável e o momento das transições.

### 9.5. Limitações da implementação atual

- A conclusão da OS exige preenchimento textual do campo de anexo, mas ainda não existe upload efetivo.
- A sincronização automática entre demandas e OS permanece pendente.
- O histórico geral de movimentações ainda não possui interface própria.
- O indicador financeiro consolidado do estoque ainda não possui interface própria.
- A homologação completa das permissões e os testes específicos de concorrência permanecem pendentes.

As regras planejadas nas seções anteriores permanecem como referências de desenvolvimento, exceto quando substituídas por decisões posteriores. Em caso de divergência, as regras implementadas descritas nesta seção prevalecem para a versão operacional.


## 10. Consolidação das regras da versão operacional

Referência funcional: commit c5ebd91.

A versão apresentada academicamente e implantada no ambiente institucional utiliza o mesmo código-fonte, com bancos de dados independentes.

As regras planejadas não devem ser interpretadas como funcionalidades disponíveis na versão operacional.

### 10.1. Situação das regras identificadas

| ID | Situação | Observação |
|---|---|---|
| RN-001 | Implementada | Escopo de manutenção predial. |
| RN-002 | Parcial | Arquitetura modular existente; expansão futura. |
| RN-003 | Prevista | Acumulação de perfis ainda não implementada integralmente. |
| RN-004 | Parcial | Administração de contratos implementada; administração completa de usuários pendente. |
| RN-005 | Implementada | Cadastro autônomo do requisitante. |
| RN-006 | Implementada | Abertura de demandas pelo requisitante. |
| RN-007 | Implementada | Manutenção e Administrador com permissões operacionais podem abrir OS. |
| RN-008 | Prevista | Perfil Supervisor ainda não implementado. |
| RN-009 | Prevista | Isolamento das OS por empresa para o Supervisor. |
| RN-010 | Implementada | Aceite fiscal pela Manutenção e Administrador com permissões operacionais. |
| RN-011 | Prevista | Obrigatoriedade de contrato em toda OS. |
| RN-012 | Prevista | Contrato genérico para equipe interna. |
| RN-013 | Prevista | Sincronização automática entre demandas e OS. |
| RN-014 | Parcial | Campo textual de anexo obrigatório; upload efetivo pendente. |
| RN-015 | Implementada | Retirada de material vinculada à OS. |
| RN-016 | Implementada | Retirada permitida até o aceite fiscal. |
| RN-017 | Implementada | Identificação textual do técnico. |
| RN-018 | Parcial | GMAT disponível no cadastro de materiais. |
| RN-019 | Implementada | Valor unitário de referência informado manualmente. |
| RN-020 | Prevista | Isolamento dos quadros de avisos. |
| RN-021 | Prevista | Administração dos avisos por integrantes autorizados. |
| RN-022 | Prevista | Administração de ramais. |
| RN-023 | Prevista | Página inicial integrada aos quadros de avisos. |
| RN-024 | Prevista | Temas claro e escuro. |
| RN-025 | Implementada | Ausência de troca obrigatória de senha no primeiro acesso. |

### 10.2. Autenticação e autorização

- O cadastro autônomo de requisitantes permanece disponível.
- A troca de senha no primeiro acesso não é obrigatória.
- A autenticação utiliza sessões persistidas no PostgreSQL.
- O acesso às operações é controlado por perfis.
- O Administrador possui permissões operacionais da Manutenção e permissões administrativas de Contratos.
- O perfil Supervisor permanece previsto.
- A matriz de permissões da seção 2 representa o planejamento, não uma matriz integralmente homologada da versão operacional.

### 10.3. Demandas e ordens de serviço

- O requisitante pode abrir e acompanhar suas próprias demandas.
- A manutenção realiza o gerenciamento operacional das demandas e OS.
- A obrigatoriedade de contrato em toda OS ainda não foi implementada integralmente.
- A conclusão técnica da OS antecede o aceite fiscal.
- O status Concluída representa a conclusão técnica.
- O status Finalizada representa o aceite fiscal.
- Após o aceite fiscal, a OS não pode retornar aos estados operacionais.
- O histórico registra as transições e seus responsáveis.
- A sincronização automática entre demandas e OS permanece pendente.
- O campo de anexo é textual; não existe upload efetivo de arquivos nesta versão.

### 10.4. Contratos

As regras implementadas do módulo de Contratos estão descritas na seção 3.

- O contrato constitui a referência principal da prestação de serviços.
- Os dados da empresa são cadastrados no próprio contrato.
- O Administrador pode cadastrar e editar contratos.
- A Manutenção pode consultar contratos.
- Os alertas de vigência são apresentados visualmente.
- Não há bloqueio automático de OS por vencimento contratual.
- Não há envio automático de notificações de vencimento.
- A exclusão de contratos não está disponível.

### 10.5. Almoxarifado

As regras implementadas do módulo de Almoxarifado estão descritas na seção 9.

Em particular, ficam superadas as disposições anteriores que tratavam como indefinidas ou propostas as seguintes regras:

- Bloqueio de retiradas e devoluções após aceite fiscal.
- Preservação do valor unitário de referência nas movimentações.
- Utilização do valor original da retirada nas devoluções.
- Consulta dos materiais vinculados à OS pela Manutenção.
- Cálculo do custo líquido de referência dos materiais utilizados na OS.

Permanecem pendentes a interface de histórico geral, o indicador consolidado do valor em estoque e os testes específicos de concorrência.

### 10.6. Funcionalidades futuras

Permanecem como requisitos de evolução, conforme o backlog:

- Perfil Supervisor e isolamento organizacional.
- Administração completa de usuários e acumulação de perfis.
- Obrigatoriedade de contrato em toda OS.
- Contrato padrão para equipe interna.
- Upload efetivo de anexos.
- Sincronização automática de demandas.
- Relatórios consolidados.
- Quadros de avisos.
- Módulo de ramais.
- Temas claro e escuro.

As decisões pendentes deverão ser confirmadas antes da implementação.

### 10.7. Limites desta consolidação

Esta atualização documenta o comportamento funcional conhecido da versão operacional.

Não substitui a homologação completa das permissões, a auditoria de segurança, os testes de concorrência ou a validação institucional.

Nenhuma regra de negócio é modificada no código-fonte por esta atualização documental.
