# SIGMaH — Sistema Integrado de Gestão de Manutenção Hospitalar

## Apresentação

O SIGMaH é uma aplicação web desenvolvida para auxiliar na gestão das atividades de manutenção predial em unidades públicas de saúde.

O projeto foi desenvolvido no contexto das atividades extensionistas do curso de Análise e Desenvolvimento de Sistemas, considerando as necessidades operacionais do Pronto Atendimento Cruzeiro do Sul (PACS) e do Serviço de Atendimento Móvel de Urgência (SAMU), em Porto Alegre/RS.

## Objetivos

- Centralizar as solicitações de manutenção.
- Organizar a execução e o acompanhamento das ordens de serviço.
- Facilitar a gestão de contratos de manutenção.
- Controlar o estoque e a utilização de materiais.
- Melhorar a rastreabilidade das atividades realizadas.
- Disponibilizar informações para o planejamento operacional e orçamentário.
- Reduzir a fragmentação das informações entre diferentes ferramentas.

## Funcionalidades implementadas

### Demandas de manutenção

- Cadastro autônomo de requisitantes.
- Abertura de solicitações de manutenção.
- Consulta e acompanhamento das demandas.
- Gerenciamento das solicitações pela equipe de manutenção.

### Ordens de serviço

- Abertura de ordens de serviço vinculadas às demandas.
- Acompanhamento dos estados de execução.
- Histórico de alterações.
- Conclusão técnica e aceite fiscal.
- Bloqueio de alterações operacionais após o aceite fiscal.
- Consulta dos materiais utilizados e seus custos de referência.

### Contratos

- Cadastro integrado de contratos e empresas contratadas.
- Consulta, pesquisa, filtros e edição.
- Controle de vigência contratual.
- Alertas visuais de vencimento em 90, 60 e 30 dias.
- Integração com ordens de serviço.
- Preservação dos vínculos históricos.

### Almoxarifado

- Cadastro e gerenciamento de materiais.
- Controle de unidades de aquisição e estoque.
- Conversão de unidades e fracionamento.
- Entradas, retiradas, devoluções, perdas e ajustes.
- Histórico persistente de movimentações.
- Vinculação das retiradas às ordens de serviço.
- Identificação do técnico responsável pela retirada.
- Controle transacional dos saldos.
- Preservação dos valores históricos de referência.
- Cálculo dos custos líquidos de materiais por ordem de serviço.

### Autenticação e controle de acesso

Perfis implementados:

- Administrador.
- Manutenção.
- Almoxarife.
- Requisitante.

A aplicação utiliza autenticação baseada em sessões, armazenamento de senhas com hash e controle de acesso por perfil.

A separação definitiva de permissões e a homologação completa dos perfis permanecem como etapas futuras.

## Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| HTML5 | Estrutura das interfaces |
| CSS3 | Estilização e identidade visual |
| JavaScript | Interatividade e lógica do frontend |
| Node.js 24 | Ambiente de execução do backend |
| Express 5 | Servidor HTTP e APIs |
| PostgreSQL 16 | Banco de dados relacional |
| Bcrypt | Hash de senhas |
| Express Session | Gerenciamento de sessões |
| Connect PG Simple | Persistência de sessões no PostgreSQL |
| Docker | Conteinerização dos serviços |
| Docker Compose | Orquestração dos containers |
| Nginx | Proxy reverso e HTTPS |
| Linux | Sistema operacional do servidor |
| Git e GitHub | Versionamento e documentação |

## Arquitetura

A aplicação utiliza uma arquitetura monolítica modular, com separação de responsabilidades entre frontend, backend e persistência de dados.

```mermaid
flowchart TD
    A[Usuarios - Navegador] -->|HTTPS| B[Nginx]
    B -->|HTTP interno| C[Node.js / Express]
    C --> D[Middlewares]
    D --> E[Modulos da aplicacao]
    E --> F[PostgreSQL]
    E --- G[Autenticacao]
    E --- H[Demandas]
    E --- I[Ordens de servico]
    E --- J[Contratos]
    E --- K[Almoxarifado]
```

O backend está organizado em módulos, utilizando rotas, controllers, services e, nos módulos correspondentes, repositories.

O Nginx separa a camada de acesso da execução do backend e possibilita a utilização de HTTPS.

## Estrutura do repositório

```text
projetoPACS/
|-- migrations/
|-- nginx/
|-- public/
|   |-- css/
|   |-- js/
|-- src/
|   |-- config/
|   |-- middlewares/
|   |-- modules/
|   |   |-- auth/
|   |   |-- demands/
|   |   |-- os/
|   |   |-- contratos/
|   |   |-- almoxarifado/
|   |-- views/
|-- Dockerfile
|-- docker-compose.yml
|-- server.js
|-- package.json
```

## Infraestrutura e implantação

O projeto utiliza ambientes separados de desenvolvimento e produção.

O ambiente de desenvolvimento utiliza Docker Desktop no Windows, com banco de dados independente e HTTPS local.

Em 18/12/2026, foi realizada a implantação em servidor Linux dedicado, com aplicação e banco de dados executados em containers.

A implantação local busca atender às necessidades de acesso institucional, autonomia operacional e controle da infraestrutura.

A configuração efetivamente executada no servidor deverá ser reconfirmada na próxima verificação presencial ou remota.

## Validações realizadas

- Testes funcionais de autenticação e cadastro.
- Testes de abertura e acompanhamento de demandas.
- Testes de ordens de serviço e aceite fiscal.
- Testes funcionais e de autorização do módulo de contratos.
- Testes de vigência contratual.
- Testes de cadastro e movimentação de materiais.
- Testes de conversão de unidades e fracionamento.
- Testes de integração entre almoxarifado e ordens de serviço.
- Testes de bloqueio de operações indevidas.
- Testes de integridade e reversão de transações.
- Testes de backup e restauração do banco de dados.
- Validação funcional em ambiente de desenvolvimento.

Os testes foram realizados de forma manual, utilizando interfaces, APIs e consultas ao banco de dados.

Ainda não existe uma suíte automatizada de testes configurada no projeto.

## Situação atual

Atualização de referência: 19/12/2026.

O núcleo funcional do MVP foi implementado, apresentado academicamente e implantado em servidor dedicado.

| Componente | Situação |
|---|---|
| Demandas de manutenção | Implementado |
| Ordens de serviço | Implementado |
| Contratos | Implementado |
| Almoxarifado | Implementado |
| Integração de materiais com OS | Implementado |
| Controle de acesso | Implementado parcialmente |
| Infraestrutura local | Implantada |
| Backup e restauração | Testados |
| Ramais | Não implementado |
| Comunicação interna | Não implementado |
| Relatórios gerenciais | Pendente |
| Homologação operacional completa | Pendente |

## Limitações e próximos desenvolvimentos

- Interface geral de histórico de movimentações.
- Indicador consolidado do valor de referência em estoque.
- Upload efetivo e armazenamento protegido de anexos.
- Sincronização automática entre demandas e ordens de serviço.
- Obrigatoriedade de contrato nas novas ordens de serviço.
- Implementação do perfil Supervisor.
- Administração completa de usuários.
- Módulo de ramais.
- Módulo de comunicação interna.
- Relatórios gerenciais.
- Complementação das validações de segurança.
- Testes específicos de concorrência, carga e estresse.
- Validação formal de acessibilidade.
- Piloto operacional e homologação institucional.

## Documentação complementar

- [Roadmap de desenvolvimento](ROADMAP.md)
- [Backlog de requisitos](BACKLOG.MD)
- [Regras de negócio](REGRAS_DE_NEGOCIO.md)
- [Ambiente de desenvolvimento](DESENVOLVIMENTO.md)

## Versionamento

- Branch main: referência institucional anterior.
- Branch develop: desenvolvimento consolidado da etapa 4.8.5.
- Commit de referência funcional: c5ebd91.
- Tag institucional anterior: release-6c576d3.

O commit de referência identifica a versão funcional anterior à consolidação documental da entrega acadêmica.

## Segurança e privacidade

A aplicação incorpora os seguintes mecanismos de segurança:

- Autenticação baseada em sessões.
- Armazenamento de senhas com hash bcrypt.
- Persistência de sessões no PostgreSQL.
- Controle de acesso baseado em perfis.
- Proteção de rotas por middlewares.
- Proteção contra CSRF por validação dos cabeçalhos Origin e Referer.
- Aplicação centralizada da validação de origem nas rotas protegidas da API e aplicação explícita nas rotas de cadastro, login e logout.
- Rejeição de requisições de origem inválida com retorno HTTP 403.
- Comunicação HTTPS por meio do Nginx.
- Validação de dados no backend.
- Isolamento dos serviços por meio de containers.

A proteção contra CSRF utiliza validação de origem, sem implementação de tokens CSRF.

A cobertura estrutural dos middlewares foi verificada no código-fonte. A auditoria abrangente de segurança e a homologação institucional permanecem como etapas futuras.

Credenciais, certificados privados, arquivos de ambiente e backups de banco de dados não devem ser publicados no repositório.

Os dados utilizados nas demonstrações acadêmicas são fictícios e não representam registros operacionais reais das unidades.

## Contexto acadêmico

O SIGMaH constitui um projeto de aplicação prática dos conhecimentos adquiridos no curso de Análise e Desenvolvimento de Sistemas, integrando levantamento de requisitos, desenvolvimento web, banco de dados, arquitetura de software, segurança, infraestrutura e implantação.

O projeto busca contribuir para a organização dos processos de manutenção em unidades públicas de saúde, com possibilidade de evolução modular conforme as necessidades identificadas.

## Documentação complementar e infraestrutura

| Arquivo | Finalidade |
| --- | --- |
| [DESENVOLVIMENTO.md](DESENVOLVIMENTO.md) | Configuração e operação do ambiente de desenvolvimento |
| [IMPLANTACAO.md](IMPLANTACAO.md) | Registro da primeira implantação institucional |
| [VALIDACOES.md](VALIDACOES.md) | Registro das validações técnicas e funcionais |
| [ROADMAP.md](ROADMAP.md) | Evolução e planejamento do projeto |
| [BACKLOG.MD](BACKLOG.MD) | Funcionalidades, melhorias e pendências |
| [REGRAS_DE_NEGOCIO.md](REGRAS_DE_NEGOCIO.md) | Regras implementadas e planejadas |
| [compose.production.example.yml](compose.production.example.yml) | Modelo Docker Compose de produção |
| [nginx/production.example.conf](nginx/production.example.conf) | Modelo de proxy reverso e HTTPS |
| [.env.example](.env.example) | Referência das variáveis de ambiente |

Os modelos de produção não incluem credenciais reais, chaves
privadas ou bases de dados institucionais.

A referência funcional da primeira versão operacional é o commit
`c5ebd91`. As atualizações documentais posteriores não representam
alterações nas funcionalidades implantadas.
