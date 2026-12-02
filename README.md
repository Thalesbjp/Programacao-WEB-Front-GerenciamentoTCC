# Projeto WEB Gerenciamento de TCC

**Alunos:**
* Marco Antonio Roquini Espudario
* Thales Maia Mendonça Negrão

Este projeto é uma aplicação web para gerenciamento de Trabalhos de Conclusão de Curso (TCC), Alunos, Professores, Cursos, Departamentos e Unidades Acadêmicas. O backend é construído com **Django REST Framework (DRF)** e o frontend utiliza **Vue.js** como tecnologia principal.

## Tecnologias Utilizadas

| Camada / Função | Tecnologia | Versão | Uso no Projeto |
| :--- | :--- | :---: | :--- |
| Frontend | **Vue.js** (Composition API) | `3.5.x` | SPA dinâmica para gestão de TCCs, entidades acadêmicas, upload de PDF e Dashboard |
| Build Tool (Frontend) | Vite | `6.2.x` | Empacotador e servidor de desenvolvimento rápido (`npm run dev`) |
| Roteamento (Frontend) | Vue Router | `4.5.x` | Navegação SPA com lazy loading das telas |
| Cliente HTTP (Frontend) | Axios | `1.8.x` | Consumo da API REST (JSON e `multipart/form-data` com `FormData`) |
| Gráficos (Frontend) | Chart.js + `vue-chartjs` | `4.4.x` / `5.3.x` | Gráficos interativos do Dashboard de Estatísticas |
| Ícones (Frontend) | `lucide-vue-next` | `0.475.x` | Iconografia vetorial leve e consistente |
| Linguagem (Backend) | Python | 3.x | Linguagem base do backend e do script de carga (`load.py`) |
| Framework Web (Backend) | Django | `6.0.3` | ORM, migrações, painel administrativo (`/admin/`) e serviço de mídia |
| API REST (Backend) | **Django REST Framework (DRF)** | `3.16.1` | `ModelViewSet`, `ModelSerializer`, `DefaultRouter`, `SearchFilter` e `@action` |
| CORS | `django-cors-headers` | `4.9.0` | Liberação de requisições cross-origin para integração com o frontend em Vue.js |
| Filtros | `django-filter` | `25.2` | Dependência disponível para filtros estruturados em consultas |
| Banco de Dados | SQLite 3 | Nativo | Persistência local (`db.sqlite3`) |
| Servidor / Protocolos | ASGI (`asgiref`) / WSGI | `3.11.1` | Entrypoints `asgi.py` e `wsgi.py` |
| Parser SQL | `sqlparse` | `0.5.5` | Dependência interna do Django para manipulação de queries SQL |

## Documentação Interna de Consulta

Para facilitar manutenção e modificações futuras, consulte a estrutura interna em [`docs/`](./docs/README.md):

* [Índice da Documentação Interna](./docs/README.md)
* [Arquitetura e Mapa do Código](./docs/ARQUITETURA.md)
* [Modelagem de Dados e Banco](./docs/MODELAGEM_E_BANCO.md)
* [Estrutura Completa do Banco (Tuplas, DER e SQL)](./docs/ESTRUTURA_BANCO_DE_DADOS.md)
* [Catálogo Completo de Endpoints](./docs/API_E_ENDPOINTS.md)
* [Guia Prático de Modificações Futuras](./docs/GUIA_MODIFICACOES.md)

## Diagrama de Classes

```mermaid
classDiagram
    class UnidadeAcademica {
        +int id
        +string nome
        +string sigla
        +__str__() string
    }

    class Departamento {
        +int id
        +string nome
        +string sigla
        +__str__() string
    }

    class Curso {
        +int id
        +string nome
        +string sigla
        +string codigo
        +__str__() string
    }

    class Aluno {
        +int id
        +string nome
        +string matricula
        +__str__() string
    }

    class Professor {
        +int id
        +string nome
        +__str__() string
    }

    class TCC {
        +int id
        +string titulo
        +text resumo
        +string palavras_chave
        +string tipo
        +string idioma
        +string semestre_letivo_defesa
        +string status
        +file arquivo
        +__str__() string
    }

    UnidadeAcademica "1" --> "0..*" Departamento : possui
    Departamento "1" --> "0..*" Professor : lota
    Curso "1" --> "0..*" Aluno : matricula
    Aluno "1" --> "0..*" TCC : autor
    Professor "1" --> "0..*" TCC : orientador
    Professor "0..1" --> "0..*" TCC : coorientador
    Professor "1" --> "0..*" TCC : presidente
    Professor "1" --> "0..*" TCC : primeiro_membro
    Professor "1" --> "0..*" TCC : segundo_membro
```

## Diagramas de Fluxo

### 1. Fluxo Geral de Requisições na API

```mermaid
flowchart LR
    A["Frontend (Vue.js)"] --> B["CorsMiddleware (CORS)"]
    B --> C["tcc_project/urls.py (/api/)"]
    C --> D["DRF DefaultRouter (core/urls.py)"]
    D --> E["ViewSets + SearchFilter (core/views.py)"]
    E --> F["ModelSerializers (core/serializers.py)"]
    F --> G["Django ORM (core/models.py)"]
    G --> H[("SQLite (db.sqlite3)")]
    G --> I[("Storage Local (media/tccs/)")]
    F --> J["Resposta JSON / URL do PDF"]
    J --> A
```

### 2. Ciclo de Vida (Fluxo de Status) do TCC

```mermaid
stateDiagram-v2
    [*] --> EmElaboracao : Cadastro inicial (status = 0)
    EmElaboracao --> Enviado : Submissao / Upload PDF (PATCH status = 1)
    Enviado --> Aprovado : Aprovacao da banca (PATCH status = 2)
    Enviado --> Reprovado : Reprovacao da banca (PATCH status = 3)
    Reprovado --> EmElaboracao : Revisao / Nova versao (PATCH status = 0)
    Aprovado --> [*]

    state "0 - Em Elaboracao" as EmElaboracao
    state "1 - Enviado" as Enviado
    state "2 - Aprovado" as Aprovado
    state "3 - Reprovado" as Reprovado
```

### 3. Fluxo de Cadastro de TCC com Upload de PDF e Dashboard

```mermaid
sequenceDiagram
    actor Usuario as Usuario (Vue.js)
    participant API as TCCViewSet (/api/tccs/)
    participant Ser as TCCSerializer
    participant DB as SQLite (db.sqlite3)
    participant Media as Storage (media/tccs/)

    Usuario->>API: POST /api/tccs/ (multipart/form-data + PDF)
    API->>Ser: Valida campos, FKs e arquivo
    Ser->>Media: Salva PDF em media/tccs/
    Ser->>DB: Persiste registro TCC
    DB-->>Ser: Registro salvo
    Ser-->>API: JSON com campos *_display e URL do arquivo
    API-->>Usuario: 201 Created

    Usuario->>API: GET /api/tccs/estatisticas/
    API->>DB: Executa agregacoes Count (status, tipo, orientador, curso...)
    DB-->>API: Totais agrupados
    API-->>Usuario: 200 OK (JSON para graficos do Dashboard)
```

### 4. Fluxo Interno do Frontend (Vue.js)

```mermaid
flowchart TD
    R["Vue Router (src/router/index.js)"] --> V1["DashboardView (/)"]
    R --> V2["TccsView (/tccs)"]
    R --> V3["Views Academicas (/alunos, /professores, /cursos, /departamentos, /unidades-academicas)"]

    V1 --> S1["tccService.getEstatisticas()"]
    V2 --> C1["useCatalogs() - Cache de FKs"]
    V2 --> C2["useDebounce(350ms)"]
    V2 --> S2["tccService (CRUD + FormData + PATCH status)"]
    V3 --> C1
    V3 --> S3["academicService (CRUD + ?search=)"]

    S1 --> AX["Axios (src/services/api.js)"]
    S2 --> AX
    S3 --> AX
    AX --> API["Django REST API (http://127.0.0.1:8000/api/)"]
    AX --> T["useToast() - Notificacoes globais"]
```

### 5. Fluxo de Pesquisa com Debounce e Alteração Rápida de Status

```mermaid
sequenceDiagram
    actor Usuario as Usuario (Vue.js)
    participant View as TccsView.vue
    participant Deb as useDebounce (350ms)
    participant Svc as tccService.js
    participant API as Django REST (/api/tccs/)

    Usuario->>View: Digita termo na busca
    View->>Deb: Atualiza searchQuery
    Deb-->>View: Emite valor apos 350ms
    View->>Svc: list(debouncedSearch)
    Svc->>API: GET /api/tccs/?search=termo
    API-->>Svc: Lista filtrada de TCCs
    Svc-->>View: Atualiza tabela reativa

    Usuario->>View: Altera dropdown de Status na linha
    View->>Svc: patchStatus(id, novoStatus)
    Svc->>API: PATCH /api/tccs/{id}/ {"status": "2"}
    API-->>Svc: 200 OK (status + status_display)
    Svc-->>View: Atualiza badge e exibe Toast de sucesso
```

## Material de Apoio

### Backend (Python / Django)
* [Django Documentation](https://docs.djangoproject.com/pt-br/stable/)
* [Django REST Framework (DRF)](https://www.django-rest-framework.org/)
* [django-cors-headers](https://github.com/adamchainz/django-cors-headers)

### Frontend (Vue.js e Ecossistema)
* [Vue.js 3 — Documentação Oficial (Guia e Composition API)](https://vuejs.org/guide/introduction.html)
* [Vue.js 3 — Referência de API (`<script setup>`, `ref`, `reactive`, `computed`, `watch`)](https://vuejs.org/api/)
* [Vue Router 4 — Roteamento SPA](https://router.vuejs.org/)
* [Vite — Build Tool e Servidor de Desenvolvimento](https://vite.dev/guide/)
* [Axios — Cliente HTTP e `FormData`](https://axios-http.com/docs/intro)
* [Chart.js](https://www.chartjs.org/docs/latest/) e [vue-chartjs](https://vue-chartjs.org/guide/) — Gráficos do Dashboard
* [Lucide Vue Next](https://lucide.dev/guide/packages/lucide-vue-next) — Biblioteca de ícones SVG

## Requisitos do Trabalho

1. **Tecnologia Frontend:**
    * Tecnologia escolhida: **Vue.js**.
    * Backend: **Django REST Framework**.
2. **Funcionalidades:**
    * Listagem e busca de **Alunos**, **Professores**, **Cursos**, **Departamentos**, **Unidades Acadêmicas** e **TCCs**.
    * Cadastramento de TCCs.
    * Interface para Alterar o Status.
3. **Gestão de Arquivos (Upload):**
    * No cadastro de TCC, o aluno deve ser capaz de fazer o **upload de um arquivo PDF** do trabalho.
    * O frontend deve exibir um link para download/visualização do arquivo na listagem.
4. **Dashboard de Estatísticas:**
    * Implementar uma tela ou seção de **Dashboard** que consuma o endpoint de estatísticas e exiba os dados (preferencialmente usando gráficos).
5. **Não é necessário controle de permissão ou login.**
6. **Entrega:**
    * Enviar o link do GitHub do código Backend e Frontend via **Campus Virtual**.

## Endpoints da API

* **Unidades Acadêmicas:** `http://127.0.0.1:8000/api/unidades-academicas/`
* **Departamentos:** `http://127.0.0.1:8000/api/departamentos/`
* **Cursos:** `http://127.0.0.1:8000/api/cursos/`
* **Alunos:** `http://127.0.0.1:8000/api/alunos/` *(suporta `?search=` por `nome` e `matricula`)*
* **Professores:** `http://127.0.0.1:8000/api/professores/` *(suporta `?search=` por `nome`)*
* **TCCs:** `http://127.0.0.1:8000/api/tccs/` *(suporta `?search=` por `titulo` e `resumo`)*
* **Estatísticas (Dashboard):** `http://127.0.0.1:8000/api/tccs/estatisticas/`

### Detalhes do Endpoint de TCCs

Ao enviar um TCC via `POST`/`PUT`/`PATCH`, utilize `multipart/form-data` para o campo `arquivo`.

Status disponíveis:

* `0`: Em Elaboração
* `1`: Enviado
* `2`: Aprovado
* `3`: Reprovado

### Estrutura do JSON de Estatísticas

O endpoint `/api/tccs/estatisticas/` retorna:

```json
{
    "total_geral": 100,
    "por_status": {
        "Aprovado": 28,
        "Em Elaboração": 25,
        "Enviado": 24,
        "Reprovado": 23
    },
    "por_tipo": {
        "Monografia": 26,
        "Artigo": 25
    },
    "por_idioma": {
        "Português": 52,
        "Inglês": 48
    },
    "por_semestre": {
        "2025/2": 10,
        "2026/1": 8
    },
    "por_orientador": {
        "Ricardo Alves Pereira": 6
    },
    "por_coorientador": {
        "Ana Paula Ribeiro": 3
    },
    "por_curso": {
        "Ciência da Computação": 27
    },
    "por_departamento": {
        "Ciência da Computação": 18
    },
    "por_unidade_academica": {
        "Instituto de Ciências Exatas e Tecnológicas": 70
    }
}
```

## Passo a Passo para Executar e Testar Localmente (Python + Vue.js)

### Pré-requisitos
* **Python 3.10+** instalado e disponível no terminal (`python --version`)
* **Node.js 18+** e **npm** instalados para o frontend Vue.js (`node -v` e `npm -v`)

---

### Passo 1 — Configurar o Ambiente Virtual Python (Backend)

Na raiz do projeto (`projeto-gestao-tccs/`), crie e ative o ambiente virtual:

```bash
python -m venv venv
```

Ative o ambiente virtual conforme o seu sistema operacional:

* **Windows (PowerShell):**
  ```powershell
  .\venv\Scripts\Activate.ps1
  ```
* **Windows (CMD):**
  ```cmd
  venv\Scripts\activate.bat
  ```
* **Linux / macOS:**
  ```bash
  source venv/bin/activate
  ```

Instale as dependências do backend:

```bash
pip install -r requirements.txt
```

---

### Passo 2 — Criar o Banco de Dados e Popular Dados Iniciais

Execute as migrações do Django e rode o script `load.py` para gerar 9 unidades, 7 departamentos, 4 cursos, 20 professores, 100 alunos e 100 TCCs de exemplo:

```bash
python manage.py makemigrations core
python manage.py migrate
python load.py
```

---

### Passo 3 — Validar e Iniciar o Backend com Python

1. Verifique a integridade do projeto Django:
   ```bash
   python manage.py check
   ```
2. Inicie o servidor local de desenvolvimento:
   ```bash
   python manage.py runserver
   ```
3. Com o servidor rodando, você pode validar a API diretamente no navegador em [http://127.0.0.1:8000/api/](http://127.0.0.1:8000/api/) ou testar rapidamente via **Python** em outro terminal:
   ```bash
   python -c "import urllib.request, json; r=urllib.request.urlopen('http://127.0.0.1:8000/api/tccs/estatisticas/'); print(json.dumps(json.loads(r.read()), indent=2, ensure_ascii=False))"
   ```
   Se retornar o JSON com `total_geral: 100` e os agrupamentos por status, curso e orientador, o backend está pronto.

---

### Passo 4 — Executar o Frontend Vue.js

Em um **segundo terminal** (mantendo `python manage.py runserver` ativo no primeiro):

```bash
cd frontend
npm install
npm run dev
```

Acesse a aplicação em: [http://localhost:5173/](http://localhost:5173/).

> **Configuração de URL da API:** caso rode o Django em outra porta, copie `frontend/.env.example` para `frontend/.env` e ajuste `VITE_API_BASE_URL`.

> **Opcional — Testar o build de produção do Vue servido com Python:**
> ```bash
> cd frontend
> npm run build
> python -m http.server 8080 --directory dist
> ```
> Depois acesse [http://127.0.0.1:8080/](http://127.0.0.1:8080/).

---

### Passo 5 — Checklist de Testes Funcionais

Com backend (`:8000`) e frontend (`:5173`) ativos, valide os principais fluxos:

1. **Dashboard (`/`):** conferir se os 5 cards de KPI e os 6 gráficos Chart.js carregam com os dados de `/api/tccs/estatisticas/`.
2. **Pesquisa e Filtros (`/tccs`, `/alunos`, `/professores`):** digitar na caixa de busca e combinar filtros de status, tipo, curso e semestre.
3. **Cadastro de TCC com Upload de PDF (`/tccs` → *Novo TCC*):** preencher os dados, selecionar banca, anexar um arquivo `.pdf` e salvar; confirmar o envio `multipart/form-data`.
4. **Download / Visualização do PDF:** clicar no botão **PDF** na listagem ou na modal de detalhes do TCC recém-criado e verificar se o arquivo abre via `/media/tccs/...`.
5. **Alteração Rápida de Status:** mudar o status diretamente no seletor da coluna *Status* na tabela de TCCs, confirmar a notificação de sucesso e verificar a atualização no Dashboard.
6. **CRUD Acadêmico:** testar criação, edição e exclusão nas telas de Alunos, Professores, Cursos, Departamentos e Unidades Acadêmicas.
