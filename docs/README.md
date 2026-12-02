# Documentação Interna de Consulta — Projeto WEB Gerenciamento de TCC

Esta pasta centraliza a referência técnica do projeto **Projeto WEB Gerenciamento de TCC** para facilitar consultas rápidas, manutenção e evolução segura do backend (Django REST) e integração com o frontend (Vue.js).

## Índice de Consulta

| Documento | Quando consultar |
| :--- | :--- |
| [ARQUITETURA.md](./ARQUITETURA.md) | Entender a estrutura de pastas, responsabilidades de cada arquivo, configurações do Django, middlewares, CORS, mídia e pontos de atenção técnicos. |
| [MODELAGEM_E_BANCO.md](./MODELAGEM_E_BANCO.md) | Consultar tabelas, campos, tipos, chaves estrangeiras, `related_name`, comportamentos de `on_delete`, `choices` e estrutura de carga inicial (`load.py`). |
| [ESTRUTURA_BANCO_DE_DADOS.md](./ESTRUTURA_BANCO_DE_DADOS.md) | Consultar o diagrama ER (DER), esquema relacional em notação de tuplas, DDL SQL completo e exemplos reais de tuplas de cada tabela do SQLite. |
| [API_E_ENDPOINTS.md](./API_E_ENDPOINTS.md) | Consultar rotas REST, métodos HTTP, filtros de busca (`?search=`), upload de arquivos (`multipart/form-data`) e contrato completo do endpoint de estatísticas. |
| [GUIA_MODIFICACOES.md](./GUIA_MODIFICACOES.md) | Seguir checklists e roteiros práticos para adicionar novos campos, modelos, filtros, endpoints, regras de validação, testes ou preparar o projeto para produção. |

## Resumo Rápido do Projeto

- **Tipo:** Aplicação Web (Backend API REST + Frontend)
- **Backend:** Django `6.0.3` + Django REST Framework `3.16.1`
- **Frontend:** Vue.js
- **Banco de Dados:** SQLite (`db.sqlite3`)
- **App Principal:** `core/`
- **Configuração Global:** `tcc_project/`
- **Autenticação/Permissão:** Desabilitada por requisito (acesso aberto)
- **Upload de Arquivos:** Armazenamento local em `media/tccs/`
