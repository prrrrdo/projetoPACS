# PACS-Intranet - Ambiente de desenvolvimento

## Identificacao

- Branch: develop
- Diretorio: C:\PACS-Desenvolvimento
- Versao institucional de referencia: release-6c576d3
- Projeto Docker: pacs_dev
- Imagem: pacs-intranet:dev

## Infraestrutura

- Node.js 24
- PostgreSQL 16
- Nginx com HTTPS local
- Rede: pacs_dev_default
- Volume: pacs_dev_pgdata

## Acesso

- HTTPS: https://pacs-dev.localhost:3445
- Backend HTTP: http://127.0.0.1:3003
- PostgreSQL sem porta publicada no host
- Certificado autoassinado exclusivo de desenvolvimento

## Comandos de operacao

Executar no PowerShell, dentro de C:\PACS-Desenvolvimento.

Iniciar o ambiente existente:

    docker compose -p pacs_dev up -d --no-build --pull never

Consultar os containers:

    docker compose -p pacs_dev ps

Consultar os logs:

    docker compose -p pacs_dev logs --tail 100 backend

Reiniciar o backend apos alteracoes no codigo:

    docker compose -p pacs_dev restart backend

Reconstruir a imagem apos alteracoes nas dependencias:

    docker compose -p pacs_dev build backend
    docker compose -p pacs_dev up -d --no-deps backend
    docker compose -p pacs_dev restart nginx

Parar o ambiente sem excluir containers ou dados:

    docker compose -p pacs_dev stop

## Desenvolvimento

Os diretorios src e public e o arquivo server.js estao
vinculados ao diretorio de desenvolvimento.

Alteracoes no frontend normalmente exigem apenas atualizar
a pagina no navegador.

Alteracoes no backend exigem reinicio manual, pois o
node --watch nao apresentou reinicializacao automatica
nos testes realizados com Docker Desktop no Windows.

Se uma alteracao em server.js nao aparecer no container
apos o reinicio, recriar somente o backend e reiniciar o nginx.

## Banco de dados

- Banco: pacs_db
- Usuario da aplicacao: pacs_app
- Fuso padrao: America/Sao_Paulo
- Fuso das conexoes da aplicacao: UTC
- Migracao 001_datas_brasilia.sql aplicada
- Banco independente dos demais ambientes

Utilizar exclusivamente dados autorizados para testes.

## Seguranca e isolamento

- Credenciais armazenadas no arquivo .env local.
- Certificado e chave privada em nginx/ssl.
- Credenciais e certificados nao devem ser versionados.
- Nao utilizar dados ou credenciais institucionais.
- Nao executar docker compose down -v ou docker system prune.
- Nao modificar a branch main ou a tag release-6c576d3.
- Preservar o pacote de atualizacao institucional.

## Situacao

Ambiente configurado e validado.
Reinicio manual do backend validado.
Recarregamento automatico nao confirmado.

Este documento descreve a operacao do ambiente existente,
nao a instalacao completa em uma nova maquina.

Novas funcionalidades devem ser discutidas e priorizadas
antes da implementacao.
