# Modelagem de Dados e Banco de Dados

Todas as entidades do domínio estão definidas em `core/models.py` e refletidas na migração `core/migrations/0001_initial.py`.

## Visão Geral das Entidades

O banco possui **6 tabelas** principais divididas em dois grupos:
- **Estrutura Acadêmica:** `UnidadeAcademica`, `Departamento`, `Curso`, `Aluno`, `Professor`.
- **Núcleo de Negócio:** `TCC` (relaciona aluno, orientação e banca avaliadora).

---

## Dicionário de Entidades

### 1. `UnidadeAcademica`
Representa faculdades, escolas ou institutos da universidade (ex.: `ICET`, `EENG`).

| Campo | Tipo Django | Restrições | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | `BigAutoField` | PK | Identificador automático |
| `nome` | `CharField(255)` | Obrigatório | Nome completo da unidade |
| `sigla` | `CharField(10)` | Obrigatório, `unique=True` | Sigla única da unidade |

- `__str__`: `"{nome} ({sigla})"`

### 2. `Departamento`
Departamentos vinculados a uma `UnidadeAcademica` (ex.: `DCC`, `DAC`).

| Campo | Tipo Django | Restrições | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | `BigAutoField` | PK | Identificador automático |
| `nome` | `CharField(255)` | Obrigatório | Nome do departamento |
| `sigla` | `CharField(10)` | Obrigatório, `unique=True` | Sigla única do departamento |
| `unidade_academica` | `ForeignKey(UnidadeAcademica)` | `on_delete=CASCADE`, `related_name='departamentos'` | Unidade acadêmica à qual pertence |

- `__str__`: `"{nome} ({sigla})"`

### 3. `Curso`
Cursos de graduação/pós (ex.: `BCC`, `BSI`).

| Campo | Tipo Django | Restrições | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | `BigAutoField` | PK | Identificador automático |
| `nome` | `CharField(255)` | Obrigatório | Nome do curso |
| `sigla` | `CharField(10)` | Obrigatório, `unique=True` | Sigla única do curso |
| `codigo` | `CharField(50)` | Obrigatório, `unique=True` | Código institucional único (ex.: `G010`) |

- `__str__`: `"{nome} ({codigo})"`

### 4. `Aluno`
Estudantes vinculados a um `Curso`.

| Campo | Tipo Django | Restrições | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | `BigAutoField` | PK | Identificador automático |
| `nome` | `CharField(255)` | Obrigatório | Nome completo do aluno |
| `matricula` | `CharField(50)` | Obrigatório, `unique=True` | Número de matrícula único |
| `curso` | `ForeignKey(Curso)` | `on_delete=CASCADE`, `related_name='alunos'` | Curso do aluno |

- `__str__`: `"{nome} ({matricula})"`

### 5. `Professor`
Docentes vinculados a um `Departamento`. Podem atuar em até 5 papéis distintos em um `TCC`.

| Campo | Tipo Django | Restrições | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | `BigAutoField` | PK | Identificador automático |
| `nome` | `CharField(255)` | Obrigatório | Nome completo do professor |
| `departamento` | `ForeignKey(Departamento)` | `on_delete=CASCADE`, `related_name='professores'` | Departamento de lotação |

- `__str__`: `"{nome} ({departamento.sigla})"`

### 6. `TCC`
Entidade central que registra o trabalho, autoria, orientação, banca, status e arquivo PDF.

| Campo | Tipo Django | Restrições / Opções | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | `BigAutoField` | PK | Identificador automático |
| `titulo` | `CharField(255)` | Obrigatório | Título do trabalho |
| `resumo` | `TextField` | Obrigatório | Resumo textual |
| `palavras_chave` | `CharField(255)` | Obrigatório | Palavras-chave separadas por vírgula |
| `tipo` | `CharField(20)` | `choices=TIPO_CHOICES` | Modalidade do trabalho |
| `idioma` | `CharField(2)` | `choices=IDIOMA_CHOICES` | Idioma do documento |
| `aluno` | `ForeignKey(Aluno)` | `CASCADE`, `related_name='tccs'` | Autor do TCC |
| `orientador` | `ForeignKey(Professor)` | `CASCADE`, `related_name='tccs_orientados'` | Professor orientador |
| `coorientador` | `ForeignKey(Professor)` | `SET_NULL`, `null=True, blank=True`, `related_name='tccs_coorientados'` | Professor coorientador (opcional) |
| `presidente` | `ForeignKey(Professor)` | `CASCADE`, `related_name='tccs_presididos'` | Presidente da banca |
| `primeiro_membro` | `ForeignKey(Professor)` | `CASCADE`, `related_name='tccs_membro1'` | 1º membro da banca |
| `segundo_membro` | `ForeignKey(Professor)` | `CASCADE`, `related_name='tccs_membro2'` | 2º membro da banca |
| `semestre_letivo_defesa` | `CharField(10)` | `choices=SEMESTRE_CHOICES`, `null=True, blank=True` | Semestre previsto/realizado da defesa |
| `status` | `CharField(1)` | `choices=STATUS_CHOICES`, `default='0'` | Situação atual do TCC |
| `arquivo` | `FileField` | `upload_to='tccs/'`, `null=True, blank=True` | Arquivo PDF do trabalho |

- `__str__`: `"{titulo}"`

---

## Enumerações (`choices`) de `TCC`

### `STATUS_CHOICES`
| Valor armazenado | Rótulo (`status_display`) |
| :---: | :--- |
| `'0'` | Em Elaboração *(padrão)* |
| `'1'` | Enviado |
| `'2'` | Aprovado |
| `'3'` | Reprovado |

### `TIPO_CHOICES`
| Valor armazenado | Rótulo (`tipo_display`) |
| :--- | :--- |
| `'MONOGRAFIA'` | Monografia |
| `'RELATORIO_ESTAGIO'` | Relatório de Estágio |
| `'RELATORIO_TECNICO'` | Relatório Técnico |
| `'ARTIGO'` | Artigo |

### `IDIOMA_CHOICES`
| Valor armazenado | Rótulo (`idioma_display`) |
| :---: | :--- |
| `'PT'` | Português |
| `'EN'` | Inglês |

### `SEMESTRE_CHOICES`
Valores válidos: `'2020/1'`, `'2020/2'`, `'2021/1'`, `'2021/2'`, `'2022/1'`, `'2022/2'`, `'2023/1'`, `'2023/2'`, `'2024/1'`, `'2024/2'`, `'2025/1'`, `'2025/2'`, `'2026/1'`.

---

## Comportamento de Exclusão em Cascata (`on_delete`)

> **Atenção para futuras modificações:** Quase todas as chaves estrangeiras usam `models.CASCADE`.
> - Excluir uma `UnidadeAcademica` apaga seus `Departamento`s → `Professor`es → todos os `TCC`s em que esses professores sejam `orientador`, `presidente`, `primeiro_membro` ou `segundo_membro`.
> - Excluir um `Curso` apaga seus `Aluno`s → todos os `TCC`s desses alunos.
> - Apenas `TCC.coorientador` usa `models.SET_NULL` (preserva o TCC e zera o campo).

---

## Carga Inicial (`load.py`)

O script `load.py`:
1. **Apaga todos os dados existentes** na ordem reversa de dependência (`TCC` → `Aluno` → `Professor` → `Curso` → `Departamento` → `UnidadeAcademica`).
2. Cria:
   - **9** Unidades Acadêmicas
   - **7** Departamentos
   - **4** Cursos (`BCC`, `BSI`, `MAT`, `FIS`)
   - **20** Professores (alocados aleatoriamente nos departamentos)
   - **100** Alunos (matrículas `20231000` a `20231099`)
   - **100** TCCs (1 por aluno, com ~50% de chance de ter `coorientador`, `presidente = orientador`, membros, status, tipo, idioma e semestre sorteados; sem arquivo anexado).
