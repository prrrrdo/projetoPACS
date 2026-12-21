# SIGMaH — Ambiente de desenvolvimento

Documentação consolidada em dezembro de 2026.

Este documento descreve a configuração e a operação do ambiente de desenvolvimento existente, sem representar um procedimento completo de instalação em uma nova máquina.

## 1. Identificação

| Item | Configuração |
|---|---|
| Branch de desenvolvimento | develop |
| Diretório local | C:\PACS-Desenvolvimento |
| Referência funcional da primeira versão operacional | c5ebd91 |
| Referência institucional anterior | release-6c576d3 |
| Projeto Docker | pacs_dev |
| Arquivo Compose | docker-compose.yml |
| Imagem do backend | pacs-intranet:dev |
| Sistema operacional do host | Windows |
| Infraestrutura local | Docker Desktop |

A primeira versão operacional foi implantada em 18/12/2026. A identificação exata da imagem em execução no servidor deverá ser reconfirmada posteriormente.

## 2. Infraestrutura

| Componente | Configuração |
|---|---|
| Backend | Node.js 24 / Express |
| Imagem base do backend | node:24-alpine |
| Banco de dados | postgres:16-alpine |
| Proxy reverso | nginx:stable-alpine |
| Rede Docker | pacs_dev_default |
| Volume PostgreSQL | pacs_dev_pgdata |

### Containers

- pacs_dev_backend
- pacs_dev_db
- pacs_dev_nginx

### Arquitetura de acesso

```mermaid
flowchart LR
    U[Navegador] -->|HTTPS 3445| N[Nginx]
    N -->|HTTP 3000| B[Node.js / Express]
    B -->|TCP 5432| D[(PostgreSQL)]
    D --- V[Volume persistente]
```

O backend também possui uma porta HTTP local destinada ao desenvolvimento e diagnóstico.

## 3. Endereços de acesso

| Serviço | Endereço |
|---|---|
| Aplicação HTTPS | https://pacs-dev.localhost:3445 |
| Backend HTTP | http://127.0.0.1:3003 |
| PostgreSQL | db:5432, na rede Docker |

As portas publicadas do backend e do Nginx estão vinculadas ao endereço de loopback do host.

O PostgreSQL não possui porta publicada no host.

O certificado HTTPS é autoassinado e exclusivo do ambiente de desenvolvimento.

## 4. Comandos de operação

Executar no PowerShell, dentro de C:\PACS-Desenvolvimento.

### Iniciar o ambiente existente

```powershell
docker compose -p pacs_dev up -d --no-build --pull never
```

### Consultar os containers

```powershell
docker compose -p pacs_dev ps -a
```

### Consultar os logs

```powershell
docker compose -p pacs_dev logs --tail 100 backend
docker compose -p pacs_dev logs --tail 100 db
docker compose -p pacs_dev logs --tail 100 nginx
```

### Reiniciar o backend após alterações no código

```powershell
docker compose -p pacs_dev restart backend
```

### Reconstruir a imagem após alterações nas dependências

```powershell
docker compose -p pacs_dev build backend
docker compose -p pacs_dev up -d --no-deps backend
docker compose -p pacs_dev restart nginx
```

### Recriar somente o backend

Utilizar quando alterações em arquivos vinculados não forem refletidas após o reinício.

```powershell
docker compose -p pacs_dev up -d --no-deps --force-recreate backend
docker compose -p pacs_dev restart nginx
```

### Parar o ambiente preservando os dados

```powershell
docker compose -p pacs_dev stop
```

## 5. Desenvolvimento da aplicação

Os diretórios src e public e o arquivo server.js estão vinculados ao diretório de desenvolvimento.

- Alterações no frontend normalmente exigem apenas atualizar a página no navegador.
- Alterações no backend exigem reinício manual.
- Alterações nas dependências exigem reconstrução da imagem.
- Alterações na estrutura do banco devem ser realizadas mediante migrações versionadas.

O node --watch não apresentou reinicialização automática confiável nos testes realizados com Docker Desktop no Windows.

O reinício manual do backend permanece como procedimento de referência.

## 6. Banco de dados

| Item | Configuração |
|---|---|
| Banco | pacs_db |
| Usuário da aplicação | pacs_app |
| Host interno | db |
| Porta interna | 5432 |
| Fuso padrão | America/Sao_Paulo |
| Fuso das conexões da aplicação | UTC, conforme configuração anteriormente documentada |
| Persistência | Volume Docker dedicado |

### 6.1. Migrações versionadas

| Arquivo | Finalidade |
|---|---|
| 001_datas_brasilia.sql | Tratamento de datas e horários |
| 002_contratos.sql | Estrutura do módulo de contratos |
| 003_almoxarifado.sql | Estrutura do módulo de almoxarifado |
| 004_almoxarifado_atendimentos.sql | Agrupamento de movimentações por atendimento |

A existência dos arquivos versionados não substitui a verificação individual de sua aplicação no banco.

Não reaplicar migrações indiscriminadamente.

### 6.2. Tabelas existentes

- almoxarifado_materiais
- almoxarifado_movimentacoes
- contratos
- demands
- empresas
- ordens_servico
- os_historicos
- user_sessions
- users

### 6.3. Consultas de diagnóstico

```powershell
docker compose exec -T db psql -U pacs_app -d pacs_db -c "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;"
```

```powershell
docker compose exec -T db psql -U pacs_app -d pacs_db -c "SHOW timezone;"
```

### 6.4. Alterações no banco

Antes de alterações estruturais:

1. Confirmar o ambiente e o banco de destino.
2. Realizar backup.
3. Validar a possibilidade de restauração.
4. Preparar a migração versionada.
5. Aplicar exclusivamente no ambiente de desenvolvimento.
6. Realizar testes funcionais e de regressão.
7. Documentar os resultados.

## 7. Isolamento dos ambientes

Os ambientes de desenvolvimento, demonstração acadêmica e produção institucional devem permanecer independentes quanto aos dados, credenciais e configurações.

A apresentação acadêmica e a primeira implantação institucional utilizaram a mesma versão funcional da aplicação, com bancos de dados independentes.

Não utilizar dados institucionais reais no ambiente de desenvolvimento sem autorização e tratamento adequado.

## 8. Segurança

- Credenciais armazenadas no arquivo .env local.
- Certificado e chave privada de desenvolvimento armazenados em nginx/ssl.
- Credenciais e certificados privados não devem ser versionados.
- O arquivo .gitignore protege contra inclusão acidental de arquivos sensíveis no Git.
- O arquivo .dockerignore restringe o contexto de construção das imagens.
- Revisar ambos os arquivos antes de preparar novas imagens ou pacotes.
- Não publicar backups contendo dados institucionais ou demonstrativos.
- Não utilizar credenciais institucionais em desenvolvimento.
- Não executar docker compose down -v ou docker system prune indiscriminadamente.
- Não incluir o arquivo local compose.production.yml antigo nos commits ou em novas imagens.

A revisão completa de segurança e a execução do backend com usuário não privilegiado permanecem pendentes.

## 9. Controle de versão

### Branch develop

Destinada ao desenvolvimento, testes e evolução do SIGMaH.

### Branch main

Destinada à consolidação da versão estável após aprovação.

Não modificar a branch main sem validação e autorização prévias.

### Tags e releases

Identificam versões estáveis e marcos de entrega.

Preservar a referência histórica release-6c576d3.

O commit c5ebd91 identifica a base funcional da primeira versão operacional. Commits documentais posteriores não representam, por si só, alterações na aplicação implantada.

### Comandos de acompanhamento

```powershell
git status -sb
git --no-pager log -5 --oneline
git diff --check
git diff --stat
```

Realizar commits específicos e descritivos, evitando incluir arquivos não relacionados à alteração.

## 10. Fluxo de desenvolvimento

1. Discutir e aprovar o requisito.
2. Atualizar o backlog e as regras de negócio quando necessário.
3. Confirmar a branch e o ambiente de desenvolvimento.
4. Realizar backup quando houver impacto no banco.
5. Implementar a alteração.
6. Realizar testes funcionais e de regressão.
7. Revisar as alterações.
8. Registrar o commit e publicar na branch develop.
9. Preparar uma versão estável após aprovação.
10. Planejar a atualização institucional e o procedimento de recuperação.

Nenhuma alteração de desenvolvimento deve ser aplicada automaticamente no servidor institucional.

## 11. Validações e limitações

O ambiente de desenvolvimento encontra-se operacional.

Foram confirmados:

- Containers do backend, PostgreSQL e Nginx ativos.
- PostgreSQL com healthcheck satisfatório.
- Isolamento das portas publicadas.
- Existência das nove tabelas públicas identificadas.
- Existência de quatro arquivos de migração.
- Fuso horário padrão do PostgreSQL.
- Sincronização da branch develop com o repositório remoto.

Permanecem pendentes:

- Suíte automatizada consolidada de testes.
- Testes específicos de concorrência.
- Testes de carga e estresse.
- Validação formal de acessibilidade.
- Auditoria abrangente de segurança.
- Homologação completa das permissões.
- Revisão da configuração de produção para versionamento.

## 12. Documentação complementar

- [Apresentação geral do projeto](README.md)
- [Roadmap](ROADMAP.md)
- [Backlog](BACKLOG.MD)
- [Regras de negócio](REGRAS_DE_NEGOCIO.md)

Esta documentação não altera o código-fonte, a infraestrutura existente ou os dados armazenados.
