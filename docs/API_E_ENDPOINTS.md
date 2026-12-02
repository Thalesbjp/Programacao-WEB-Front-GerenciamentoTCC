# Catálogo de Endpoints e Contratos da API

URL base padrão em desenvolvimento: `http://127.0.0.1:8000/api/`

Todos os recursos abaixo são gerados pelo `DefaultRouter` do Django REST Framework em `core/urls.py` e suportam os métodos padrão:
- `GET /api/<recurso>/` — Listar todos os registros
- `POST /api/<recurso>/` — Criar novo registro
- `GET /api/<recurso>/{id}/` — Detalhar registro por ID
- `PUT /api/<recurso>/{id}/` — Atualização completa
- `PATCH /api/<recurso>/{id}/` — Atualização parcial (recomendado para alterar apenas `status` ou `arquivo`)
- `DELETE /api/<recurso>/{id}/` — Remover registro

---

## Tabela de Recursos

| Recurso | Rota | ViewSet | Busca (`?search=`) |
| :--- | :--- | :--- | :--- |
| Unidades Acadêmicas | `/api/unidades-academicas/` | `UnidadeAcademicaViewSet` | Não habilitada |
| Departamentos | `/api/departamentos/` | `DepartamentoViewSet` | Não habilitada |
| Cursos | `/api/cursos/` | `CursoViewSet` | Não habilitada |
| Alunos | `/api/alunos/` | `AlunoViewSet` | `nome`, `matricula` |
| Professores | `/api/professores/` | `ProfessorViewSet` | `nome` |
| TCCs | `/api/tccs/` | `TCCViewSet` | `titulo`, `resumo` |
| Estatísticas (Dashboard) | `/api/tccs/estatisticas/` | `TCCViewSet.estatisticas` (`GET`) | — |

---

## Detalhes de Uso dos Endpoints Principais

### Busca Textual (`SearchFilter`)
Exemplo de consulta:
```http
GET /api/alunos/?search=Lucas
GET /api/professores/?search=Ricardo
GET /api/tccs/?search=Machine%20Learning
```

### Cadastro / Edição de TCC com Upload de PDF (`POST` / `PUT` / `PATCH`)
Para enviar o campo `arquivo`, a requisição deve usar `Content-Type: multipart/form-data` (no frontend, utilizar `FormData`).

**Campos aceitos em `/api/tccs/`:**
- **Obrigatórios na criação (`POST`):** `titulo`, `resumo`, `palavras_chave`, `tipo`, `idioma`, `aluno` (ID), `orientador` (ID), `presidente` (ID), `primeiro_membro` (ID), `segundo_membro` (ID).
- **Opcionais:** `coorientador` (ID ou `null`), `semestre_letivo_defesa` (ex.: `"2026/1"`), `status` (padrão `"0"`), `arquivo` (binário PDF).
- **Somente leitura retornados pela API:** `id`, `status_display`, `tipo_display`, `idioma_display`.

**Exemplo de alteração rápida de status (`PATCH /api/tccs/{id}/`):**
```json
{
  "status": "2"
}
```

**Download / Visualização do arquivo:**
Quando um arquivo é salvo, o campo `arquivo` no JSON de resposta retorna a URL absoluta (ex.: `http://127.0.0.1:8000/media/tccs/trabalho.pdf`), servida diretamente pelo Django enquanto `DEBUG = True`.

---

## Contrato Completo de Estatísticas (`GET /api/tccs/estatisticas/`)

Implementado em `core/views.py` (`TCCViewSet.estatisticas`), retorna **10 chaves** agregadas via ORM (`Count('id')`):

```json
{
  "total_geral": 100,
  "por_status": {
    "Em Elaboração": 25,
    "Enviado": 24,
    "Aprovado": 28,
    "Reprovado": 23
  },
  "por_tipo": {
    "Monografia": 26,
    "Relatório de Estágio": 24,
    "Relatório Técnico": 25,
    "Artigo": 25
  },
  "por_idioma": {
    "Português": 52,
    "Inglês": 48
  },
  "por_semestre": {
    "2024/1": 8,
    "2025/2": 10
  },
  "por_orientador": {
    "Ricardo Alves Pereira": 6
  },
  "por_coorientador": {
    "Ana Paula Ribeiro": 3
  },
  "por_curso": {
    "Ciência da Computação": 27,
    "Sistemas de Informação": 25
  },
  "por_departamento": {
    "Ciência da Computação": 18
  },
  "por_unidade_academica": {
    "Instituto de Ciências Exatas e Tecnológicas": 70
  }
}
```

### Observações sobre as Agregações
- `por_coorientador` ignora registros onde `coorientador` é `NULL`.
- `por_semestre` ignora registros onde `semestre_letivo_defesa` é `NULL` ou vazio.
- `por_departamento` e `por_unidade_academica` são calculados a partir do **orientador** do TCC (`orientador__departamento__...`), enquanto `por_curso` é calculado a partir do **aluno** (`aluno__curso__nome`).
