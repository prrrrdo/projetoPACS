# SIGMaH — Implantação institucional

Documentação consolidada em dezembro de 2026.

## 1. Identificação da implantação

| Item | Informação |
|---|---|
| Sistema | SIGMaH |
| Data da primeira implantação | 18/12/2026 |
| Referência funcional | c5ebd91 |
| Ambiente | Servidor institucional dedicado |
| Sistema operacional | Linux |
| Infraestrutura | Docker e Docker Compose |
| Banco de dados | PostgreSQL 16 |
| Backend | Node.js 24 / Express |
| Proxy reverso | Nginx |
| Diretório de instalação | /opt/pacs-intranet |
| Projeto Docker | pacs-intranet |

A identificação exata da imagem em execução e a configuração efetiva do servidor deverão ser reconfirmadas em acesso posterior.

## 2. Objetivo

Disponibilizar o SIGMaH para utilização institucional, centralizando os processos de manutenção predial, demandas, ordens de serviço, contratos e almoxarifado.

A implantação inicial representa a disponibilização da primeira versão operacional do sistema, não equivalendo à homologação institucional definitiva.

## 3. Arquitetura

A aplicação utiliza uma arquitetura conteinerizada, com separação entre a camada de acesso, a aplicação e o banco de dados.

```mermaid
flowchart LR
    U[Usuários da rede institucional] --> N[Nginx / HTTPS]
    N --> B[Node.js / Express]
    B --> D[(PostgreSQL)]
    D --- V[Volume persistente]
    D -. Backup .-> R[Armazenamento protegido]
```

O diagrama representa a arquitetura prevista para disponibilização institucional. A abrangência efetiva do acesso pela rede depende das configurações e autorizações da equipe de TI.

### 3.1. Backend

Responsável por:

- Autenticação e autorização.
- Regras de negócio.
- Processamento das requisições.
- Disponibilização da interface web.
- Comunicação com o PostgreSQL.

### 3.2. PostgreSQL

Responsável pela persistência dos registros da aplicação, incluindo usuários, demandas, ordens de serviço, contratos, materiais, movimentações e sessões.

Os dados devem permanecer armazenados em volume persistente, independente do ciclo de vida dos containers.

### 3.3. Nginx

Responsável pela camada de acesso à aplicação, atuando como proxy reverso e permitindo a utilização de HTTPS.

A exposição do backend e do banco de dados deve ser limitada ao necessário para a comunicação entre os serviços.

## 4. Preparação da implantação

A preparação da primeira implantação foi realizada no ambiente de desenvolvimento, com transferência dos artefatos por mídia removível.

O pacote de implantação contemplou:

- Imagens Docker.
- Arquivos de configuração.
- Estrutura do banco de dados.
- Recursos necessários à instalação.
- Código-fonte de referência.
- Arquivo de verificação de integridade SHA-256.

A preparação antecipada das imagens reduz a dependência de downloads durante a implantação.

Credenciais, chaves privadas, certificados privados e backups contendo dados não devem ser publicados no repositório Git.

## 5. Procedimentos da implantação inicial

A implantação realizada em 18/12/2026 contemplou as seguintes atividades:

1. Preparação do ambiente Linux.
2. Disponibilização do Docker e Docker Compose.
3. Transferência do pacote de implantação.
4. Preparação das imagens e configurações.
5. Configuração dos serviços da aplicação.
6. Preparação do PostgreSQL.
7. Inicialização dos containers.
8. Verificação do funcionamento da aplicação.
9. Validação de procedimentos de backup e restauração.
10. Remoção dos bancos temporários utilizados nas validações.

Esta seção registra as atividades realizadas, não constituindo um roteiro integral de instalação reproduzível.

Os comandos específicos e as configurações definitivas deverão ser consolidados após nova conferência do servidor e do pacote original.

## 6. Separação dos ambientes

| Ambiente | Finalidade |
|---|---|
| Desenvolvimento | Implementação e testes |
| Demonstração acadêmica | Apresentação das funcionalidades com dados simulados |
| Produção institucional | Utilização operacional autorizada |

A versão apresentada academicamente e a versão implantada institucionalmente possuem a mesma referência funcional, c5ebd91, com bancos de dados independentes.

Os registros simulados da apresentação não devem ser confundidos com registros operacionais institucionais.

Alterações realizadas no ambiente de desenvolvimento não devem ser propagadas automaticamente para a produção.

## 7. Verificação operacional

Os comandos abaixo destinam-se ao terminal Linux do servidor institucional.

### Consultar os serviços

```bash
sudo docker compose -f /opt/pacs-intranet/compose.production.yml ps
```

### Consultar as imagens configuradas

```bash
sudo docker compose -f /opt/pacs-intranet/compose.production.yml config --images
```

### Consultar os logs do backend

```bash
sudo docker compose -f /opt/pacs-intranet/compose.production.yml logs --tail 100 backend
```

### Consultar os logs do PostgreSQL

```bash
sudo docker compose -f /opt/pacs-intranet/compose.production.yml logs --tail 100 db
```

### Consultar os logs do Nginx

```bash
sudo docker compose -f /opt/pacs-intranet/compose.production.yml logs --tail 100 nginx
```

### Consultar os bancos existentes

```bash
sudo docker exec pacs-intranet-db-1 psql -U postgres -d postgres -c "SELECT datname FROM pg_database WHERE datistemplate = false ORDER BY datname;"
```

Após a remoção dos bancos temporários de validação, foram identificados os bancos pacs_db e postgres.

Os comandos de diagnóstico não devem ser confundidos com procedimentos de atualização ou alteração da infraestrutura.

## 8. Backups e recuperação

A estratégia de recuperação utiliza os recursos nativos do PostgreSQL, incluindo pg_dump e pg_restore.

Foram realizados procedimentos de validação de restauração durante a preparação e a implantação da primeira versão operacional.

### 8.1. Diretrizes

- Realizar backup antes de alterações estruturais.
- Armazenar backups fora do repositório Git.
- Restringir o acesso aos arquivos de backup.
- Manter cópias independentes do servidor principal.
- Validar periodicamente a restauração.
- Registrar data, versão da aplicação e identificação do ambiente.
- Não restaurar backups diretamente sobre a produção sem planejamento e autorização.

### 8.2. Pendências

- Definir periodicidade dos backups.
- Definir política de retenção.
- Automatizar a geração de backups.
- Definir armazenamento secundário protegido.
- Estabelecer objetivos de tempo e perda aceitável de dados na recuperação.
- Homologar o procedimento completo de recuperação institucional.

A existência de um backup não garante, isoladamente, a recuperação integral do serviço.

## 9. Procedimento previsto para atualizações

Futuras atualizações institucionais deverão seguir um processo controlado:

1. Aprovação das alterações.
2. Implementação no ambiente de desenvolvimento.
3. Testes funcionais e de regressão.
4. Consolidação da versão estável.
5. Identificação da versão por commit e tag.
6. Construção da imagem Docker correspondente.
7. Preparação do pacote de atualização.
8. Verificação de integridade dos artefatos.
9. Backup do ambiente institucional.
10. Planejamento da janela de manutenção.
11. Aplicação controlada das alterações.
12. Validação funcional após atualização.
13. Registro da versão implantada.

Não utilizar a branch develop como mecanismo de atualização automática da produção.

## 10. Retorno à versão anterior

Antes de cada atualização, deverá ser preparado um procedimento de rollback que considere:

- Imagem Docker anterior.
- Configuração anterior dos serviços.
- Compatibilidade da estrutura do banco de dados.
- Backup anterior à atualização.
- Impacto sobre registros produzidos após a atualização.

A simples substituição da imagem do backend pode não ser suficiente quando existirem alterações incompatíveis no banco de dados.

O procedimento completo de rollback permanece pendente de homologação.

## 11. Infraestrutura e equipe de TI

A disponibilização institucional depende da definição e validação dos seguintes elementos:

- Endereço IP e identificação do servidor.
- Endereçamento estático ou reserva DHCP.
- DNS interno.
- Certificado HTTPS confiável para os computadores institucionais.
- Regras de firewall.
- Comunicação entre as redes das unidades autorizadas.
- Controle de acesso administrativo por SSH.
- Política institucional de backups.
- Monitoramento da disponibilidade.
- Atualizações de segurança do sistema operacional.

As configurações devem ser realizadas em conformidade com as políticas institucionais de segurança e infraestrutura.

## 12. Segurança

- Não publicar credenciais ou chaves privadas.
- Não disponibilizar diretamente o PostgreSQL aos usuários.
- Restringir o acesso administrativo ao servidor.
- Utilizar HTTPS para o acesso institucional.
- Manter as dependências e imagens sob acompanhamento.
- Preservar a separação entre desenvolvimento e produção.
- Revisar os arquivos de configuração antes de seu versionamento.
- Não executar comandos de exclusão de volumes sem autorização e backup validado.

A auditoria abrangente de segurança permanece pendente.

## 13. Situação da primeira implantação

| Item | Situação |
|---|---|
| Preparação do pacote de implantação | Realizada |
| Implantação no servidor Linux | Realizada |
| Inicialização dos serviços | Realizada |
| Validação inicial de funcionamento | Realizada |
| Testes de restauração | Realizados |
| Identificação atual da imagem no servidor | Reconfirmação pendente |
| Configuração de produção versionada e sanitizada | Pendente |
| Acesso institucional entre unidades | Validação pendente |
| DNS e certificados institucionais | Validação pendente |
| Política automatizada de backups | Pendente |
| Procedimento completo de rollback | Homologação pendente |
| Testes de carga e estresse | Pendentes |
| Auditoria abrangente de segurança | Pendente |
| Piloto operacional e homologação institucional | Pendentes |

## 14. Documentação complementar

- [Apresentação geral](README.md)
- [Ambiente de desenvolvimento](DESENVOLVIMENTO.md)
- [Roadmap](ROADMAP.md)
- [Backlog](BACKLOG.MD)
- [Regras de negócio](REGRAS_DE_NEGOCIO.md)

Esta documentação registra a implantação inicial e orienta sua evolução controlada, sem modificar a infraestrutura institucional existente.

## 15. Modelos versionados de configuração de produção

O repositório disponibiliza os seguintes arquivos de referência:

- `compose.production.example.yml`: modelo Docker Compose de produção.
- `nginx/production.example.conf`: modelo de proxy reverso e HTTPS.
- `.env.example`: referência das variáveis de ambiente necessárias.

Os modelos utilizam como referência funcional a imagem
`pacs-intranet:c5ebd91`, correspondente à primeira versão operacional
do SIGMaH.

### 15.1. Características da configuração

- PostgreSQL 16 com volume persistente.
- Backend Node.js executado a partir de imagem versionada.
- Nginx como proxy reverso com HTTPS.
- TLS 1.2 e TLS 1.3.
- Banco de dados e backend sem portas publicadas no host.
- Acesso HTTPS inicialmente restrito ao loopback, na porta 3445.
- Credenciais fornecidas por variáveis de ambiente.
- Verificação de disponibilidade do PostgreSQL por healthcheck.
- Ausência de vinculação com o código-fonte de desenvolvimento.
- Reinicialização automática dos serviços.

### 15.2. Requisitos para utilização

Antes da utilização em um ambiente novo, devem ser providenciados:

- Imagem versionada do backend.
- Credenciais exclusivas do ambiente.
- Estrutura inicial do banco de dados.
- Usuário de banco `pacs_app` e respectivas permissões.
- Certificado e chave privada HTTPS.
- Configuração de domínio, rede e firewall autorizada pela TI.
- Validação operacional em ambiente isolado.

O domínio `sigmah.example.invalid` é ilustrativo e deve ser
substituído pelo domínio autorizado.

O modelo não deve ser executado diretamente sobre uma implantação
existente. O nome do projeto e do volume pode coincidir com os
recursos utilizados pelo ambiente institucional.

### 15.3. Validação dos modelos

A sintaxe do Docker Compose pode ser verificada sem iniciar os
serviços, utilizando o seguinte comando:

    docker compose --env-file .env.example -f compose.production.example.yml config --quiet

Foram verificadas a sintaxe do Compose, a identificação dos serviços,
as imagens e o volume persistente.

A configuração Nginx ainda depende de validação com certificados
adequados e ambiente de rede compatível.

Os modelos constituem referências técnicas sanitizadas e não
representam uma cópia integral ou homologada da configuração
efetivamente instalada no servidor institucional.

### 15.4. Proteção dos arquivos de configuração

O arquivo efetivo `compose.production.yml`, os arquivos de
credenciais, chaves privadas, backups e exportações de dados
devem permanecer fora do controle de versão.

As regras de `.gitignore` e `.dockerignore` foram reforçadas para
reduzir o risco de inclusão acidental de arquivos sensíveis.

O backup histórico anteriormente versionado como `pacs_db.sql`
corresponde, conforme informado pelo responsável pelo projeto,
a uma base fictícia de desenvolvimento, sem utilização operacional
atual.

O histórico de commits foi preservado para manter a rastreabilidade
da evolução do projeto.
