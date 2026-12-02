# Arquitetura e Mapa do Código

Este documento descreve a organização interna do projeto e a responsabilidade de cada arquivo.

## Estrutura de Diretórios

```text
projeto-gestao-tccs/
├── manage.py                  # Utilitário CLI do Django (migrations, runserver, etc.)
├── requirements.txt           # Dependências Python com versões fixadas
├── load.py                    # Script standalone para limpar e popular o banco com dados fictícios
├── README.md                  # Documentação principal (visão geral, tecnologias, diagramas e setup)
├── docs/                      # Estrutura interna de consulta técnica
│   ├── README.md              # Índice da documentação interna
│   ├── ARQUITETURA.md         # Este arquivo
│   ├── MODELAGEM_E_BANCO.md   # Detalhamento das entidades e relacionamentos
│   ├── API_E_ENDPOINTS.md     # Contrato completo da API REST
│   └── GUIA_MODIFICACOES.md   # Roteiros práticos para alterações futuras
├── tcc_project/               # Pacote de configuração do projeto Django
│   ├── settings.py            # Configurações globais (apps, middlewares, DB, CORS, media, i18n)
│   ├── urls.py                # Roteamento raiz (/admin/, /api/ e /media/ em DEBUG)
│   ├── wsgi.py                # Entrypoint WSGI para deploy síncrono
│   └── asgi.py                # Entrypoint ASGI para deploy assíncrono
└── core/                      # Aplicação de domínio (Gestão de TCCs)
    ├── models.py              # Entidades do banco de dados (ORM)
    ├── serializers.py         # Serialização/desserialização JSON e campos calculados (DRF)
    ├── views.py               # ViewSets CRUD, SearchFilter e action /estatisticas/
    ├── urls.py                # Registro dos ViewSets no DefaultRouter do DRF
    ├── admin.py               # Configuração do painel administrativo do Django
    ├── apps.py                # Configuração do app CoreConfig
    ├── tests.py               # Testes automatizados (atualmente vazio)
    └── migrations/
        └── 0001_initial.py    # Migração inicial das 6 tabelas do domínio
└── frontend/                  # SPA em Vue 3 + Vite (Consumo da API REST)
    ├── package.json           # Dependências Vue 3, Vue Router, Axios, Chart.js, Lucide
    ├── vite.config.js         # Configuração do Vite e alias '@' -> './src'
    └── src/
        ├── assets/styles/     # Design system global (main.css)
        ├── constants/         # Opções e metadados de Status, Tipo, Idioma e Semestre
        ├── services/          # Camada HTTP (api.js, tccService.js, academicService.js)
        ├── composables/       # Estado e utilitários reativos (useCatalogs, useToast, useDebounce)
        ├── router/            # Rotas SPA com lazy loading
        ├── components/        # Layout, modais, tabelas auxiliares, gráficos e formulário de TCC
        └── views/             # Dashboard, TCCs, Alunos, Professores, Cursos, Departamentos e Unidades
```

## Camadas da Aplicação

1. **Roteamento (`tcc_project/urls.py` → `core/urls.py`)**
   - `/admin/` → Django Admin.
   - `/api/` → Delegado ao `DefaultRouter` em `core/urls.py`, que expõe os 6 recursos REST e a Browsable API na raiz `/api/`.
   - `/media/` → Servido automaticamente pelo Django apenas quando `DEBUG = True`.

2. **Controle / Views (`core/views.py`)**
   - Todos os recursos utilizam `rest_framework.viewsets.ModelViewSet`, fornecendo automaticamente `GET` (list/retrieve), `POST`, `PUT`, `PATCH` e `DELETE`.
   - `AlunoViewSet`, `ProfessorViewSet` e `TCCViewSet` habilitam busca textual via `filters.SearchFilter`.
   - `TCCViewSet` adiciona a rota customizada `@action(detail=False, methods=['get'])` chamada `estatisticas`, que executa agregações diretamente no banco usando `django.db.models.Count`.

3. **Serialização (`core/serializers.py`)**
   - Todos os serializers herdam de `serializers.ModelSerializer` com `fields = '__all__'`.
   - `TCCSerializer` acrescenta três campos somente leitura (`read_only=True`) para facilitar a exibição no frontend sem duplicar tabelas de tradução:
     - `status_display` (`get_status_display`)
     - `tipo_display` (`get_tipo_display`)
     - `idioma_display` (`get_idioma_display`)

4. **Persistência (`core/models.py` + SQLite)**
   - Banco SQLite local (`db.sqlite3` na raiz do projeto, ignorado no `.gitignore`).
   - Arquivos enviados no campo `TCC.arquivo` são gravados em `media/tccs/`.

## Configurações Relevantes (`tcc_project/settings.py`)

| Configuração | Valor Atual | Impacto |
| :--- | :--- | :--- |
| `DEBUG` | `True` | Exibe tracebacks detalhados e habilita entrega de `/media/` pelo Django. |
| `ALLOWED_HOSTS` | `['*']` | Aceita qualquer host (adequado apenas para desenvolvimento). |
| `CORS_ALLOW_ALL_ORIGINS` | `True` | Permite requisições de qualquer frontend (React, Vue, Angular, etc.) via `corsheaders.middleware.CorsMiddleware`. |
| `LANGUAGE_CODE` | `'pt-BR'` | Mensagens padrão do Django/DRF em português do Brasil. |
| `TIME_ZONE` | `'America/Sao_Paulo'` | Fuso horário oficial de Brasília. |
| `MEDIA_URL` / `MEDIA_ROOT` | `'/media/'` / `<BASE_DIR>/media` | Diretório e prefixo de URL para os PDFs de TCC. |

## Pontos de Atenção Técnicos (Dívidas e Observações)

- **`django-filter` instalado mas não ativado:** `django-filter==25.2` consta em `requirements.txt`, mas não está em `INSTALLED_APPS` nem configurado em `REST_FRAMEWORK['DEFAULT_FILTER_BACKENDS']`. Atualmente, apenas `SearchFilter` é usado em 3 ViewSets.
- **Sem paginação configurada:** `REST_FRAMEWORK` não está definido em `settings.py`; listas como `/api/tccs/` e `/api/alunos/` retornam todos os registros de uma vez (100 registros após rodar `load.py`).
- **Validação de upload de arquivo:** O campo `TCC.arquivo` é um `models.FileField(upload_to='tccs/')` sem validador explícito de extensão `.pdf` ou tamanho máximo no backend.
- **Chaves estrangeiras na serialização:** Todos os serializers retornam apenas o `id` das chaves estrangeiras (sem nested objects). O frontend precisa consultar os endpoints auxiliares ou adaptar os serializers caso deseje nomes aninhados.
- **Testes automatizados:** `core/tests.py` ainda não possui casos de teste implementados.
- **Segurança em produção:** `SECRET_KEY` está hardcoded, `DEBUG=True`, `ALLOWED_HOSTS=['*']`, `CORS_ALLOW_ALL_ORIGINS=True` e não há autenticação/autorização (intencional para o escopo acadêmico).
