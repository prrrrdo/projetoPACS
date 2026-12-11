# PACS-Intranet — Backlog de melhorias

## Objetivo

Registrar as melhorias previstas para versões futuras da aplicação, priorizando a implantação e homologação da versão atual.

## 1. Segurança

- [ ] BL-001 — Implementação do Helmet e cabeçalhos de segurança HTTP.
- [ ] BL-002 — Adequação dos scripts inline à política CSP.
- [ ] BL-003 — Limitação de tentativas de login.
- [ ] BL-004 — Limitação de requisições de cadastro.
- [ ] BL-005 — Complementação das validações de autenticação.
- [ ] BL-006 — Redução da enumeração de usuários por tempo de resposta.
- [ ] BL-007 — Remoção do cabeçalho X-Powered-By.
- [ ] BL-008 — Execução do backend Docker sem privilégios de root.

## 2. Estabilidade e confiabilidade

- [ ] BL-009 — Complementação da validação das variáveis de ambiente.
- [ ] BL-010 — Tratamento de falhas de comunicação com o PostgreSQL.
- [ ] BL-011 — Aprimoramento do tratamento global de erros HTTP.
- [ ] BL-012 — Implementação do encerramento gracioso do servidor.

## 3. Funcionalidades

- [ ] BL-013 — Implementação do perfil Supervisor.
- [ ] BL-014 — Vinculação dos supervisores às empresas contratadas e restrição de acesso aos respectivos contratos e ordens de serviço.
- [ ] BL-015 — Obrigatoriedade de vinculação de contrato às ordens de serviço.
- [ ] BL-016 — Cadastro padrão de empresa e contrato para serviços executados pela equipe interna.
- [ ] BL-017 — Upload de documentos e imagens nas ordens de serviço.
- [ ] BL-018 — Controle de vigência dos contratos.
- [ ] BL-019 — Auditoria individual dos campos alterados nas ordens de serviço.
- [ ] BL-020 — Revisão das regras de transição de status das ordens de serviço.
- [ ] BL-021 — Registro da data e do responsável pelo aceite fiscal.

## 4. Diretrizes

- Priorizar a estabilidade e a homologação da versão atual.
- Preservar a compatibilidade com os dados existentes.
- Realizar testes antes de incorporar novas funcionalidades.
- Versionar as alterações no Git e sincronizar com o GitHub.
- Reavaliar as melhorias de segurança adiadas antes de disponibilizar a aplicação pela internet.
- Manter este documento atualizado conforme as decisões do projeto.

## Histórico

- 11/12/2026 — Criação do backlog e adiamento das melhorias complementares de segurança e estabilidade, priorizando a implantação da versão atual na rede institucional.
