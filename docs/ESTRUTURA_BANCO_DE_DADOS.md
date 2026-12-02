# Estrutura Completa do Banco de Dados (Tabelas, Campos e Tuplas)

Este documento apresenta a estrutura física e relacional completa do banco de dados SQLite (`db.sqlite3`) definido em `core/models.py` e `core/migrations/0001_initial.py`, incluindo **esquema relacional**, **diagrama ER**, **DDL SQL** e **exemplos de tuplas reais** geradas pelo script `load.py`.

---

## 1. Diagrama Entidade-Relacionamento (DER)

```mermaid
erDiagram
    core_unidadeacademica {
        bigint id PK
        varchar(255) nome
        varchar(10) sigla UK
    }

    core_departamento {
        bigint id PK
        varchar(255) nome
        varchar(10) sigla UK
        bigint unidade_academica_id FK
    }

    core_curso {
        bigint id PK
        varchar(255) nome
        varchar(10) sigla UK
        varchar(50) codigo UK
    }

    core_aluno {
        bigint id PK
        varchar(255) nome
        varchar(50) matricula UK
        bigint curso_id FK
    }

    core_professor {
        bigint id PK
        varchar(255) nome
        bigint departamento_id FK
    }

    core_tcc {
        bigint id PK
        varchar(255) titulo
        text resumo
        varchar(255) palavras_chave
        varchar(20) tipo
        varchar(2) idioma
        varchar(10) semestre_letivo_defesa
        varchar(1) status
        varchar(100) arquivo
        bigint aluno_id FK
        bigint orientador_id FK
        bigint coorientador_id FK
        bigint presidente_id FK
        bigint primeiro_membro_id FK
        bigint segundo_membro_id FK
    }

    core_unidadeacademica ||--o{ core_departamento : "unidade_academica_id"
    core_departamento ||--o{ core_professor : "departamento_id"
    core_curso ||--o{ core_aluno : "curso_id"
    core_aluno ||--o{ core_tcc : "aluno_id"
    core_professor ||--o{ core_tcc : "orientador_id"
    core_professor |o--o{ core_tcc : "coorientador_id"
    core_professor ||--o{ core_tcc : "presidente_id"
    core_professor ||--o{ core_tcc : "primeiro_membro_id"
    core_professor ||--o{ core_tcc : "segundo_membro_id"
```

---

## 2. Esquema Relacional (Notação de Tuplas)

- **UnidadeAcademica**(`id` [PK], `nome`, `sigla` [UNIQUE])
- **Departamento**(`id` [PK], `nome`, `sigla` [UNIQUE], `unidade_academica_id` [FK → UnidadeAcademica.id])
- **Curso**(`id` [PK], `nome`, `sigla` [UNIQUE], `codigo` [UNIQUE])
- **Aluno**(`id` [PK], `nome`, `matricula` [UNIQUE], `curso_id` [FK → Curso.id])
- **Professor**(`id` [PK], `nome`, `departamento_id` [FK → Departamento.id])
- **TCC**(`id` [PK], `titulo`, `resumo`, `palavras_chave`, `tipo`, `idioma`, `semestre_letivo_defesa` [NULL], `status`, `arquivo` [NULL], `aluno_id` [FK → Aluno.id], `orientador_id` [FK → Professor.id], `coorientador_id` [FK NULL → Professor.id], `presidente_id` [FK → Professor.id], `primeiro_membro_id` [FK → Professor.id], `segundo_membro_id` [FK → Professor.id])

---

## 3. Detalhamento de Cada Entidade e Tuplas

### Entidade 1: `UnidadeAcademica` (Tabela `core_unidadeacademica`)

Armazena as escolas, faculdades e institutos da instituição.

**Atributos:**
| Coluna SQL | Tipo SQLite | Tipo Django | Restrições |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `BigAutoField` | `PRIMARY KEY AUTOINCREMENT` |
| `nome` | `VARCHAR(255)` | `CharField(max_length=255)` | `NOT NULL` |
| `sigla` | `VARCHAR(10)` | `CharField(max_length=10)` | `NOT NULL UNIQUE` |

**Tuplas populadas por `load.py` (todas as 9 tuplas):**
| `id` | `nome` | `sigla` |
| :---: | :--- | :---: |
| 1 | Escola de Ciências Agrárias de Lavras | `ESAL` |
| 2 | Escola de Engenharia | `EENG` |
| 3 | Faculdade de Ciências da Saúde | `FCS` |
| 4 | Faculdade de Ciências Sociais Aplicadas | `FCSA` |
| 5 | Faculdade de Filosofia, Ciências Humanas, Educação e Letras | `FAELCH` |
| 6 | Faculdade de Zootecnia e Medicina Veterinária | `FZMV` |
| 7 | Instituto de Ciência,Tecnologia e Inovação | `ICTIN` |
| 8 | Instituto de Ciências Exatas e Tecnológicas | `ICET` |
| 9 | Instituto de Ciências Naturais | `ICN` |

---

### Entidade 2: `Departamento` (Tabela `core_departamento`)

Armazena os departamentos vinculados a uma `UnidadeAcademica`.

**Atributos:**
| Coluna SQL | Tipo SQLite | Tipo Django | Restrições |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `BigAutoField` | `PRIMARY KEY AUTOINCREMENT` |
| `nome` | `VARCHAR(255)` | `CharField(max_length=255)` | `NOT NULL` |
| `sigla` | `VARCHAR(10)` | `CharField(max_length=10)` | `NOT NULL UNIQUE` |
| `unidade_academica_id` | `BIGINT` | `ForeignKey(UnidadeAcademica)` | `NOT NULL`, `ON DELETE CASCADE` |

**Tuplas populadas por `load.py` (todas as 7 tuplas):**
| `id` | `nome` | `sigla` | `unidade_academica_id` |
| :---: | :--- | :---: | :---: |
| 1 | Computação Aplicada | `DAC` | 8 (`ICET`) |
| 2 | Ciência da Computação | `DCC` | 8 (`ICET`) |
| 3 | Estatística | `DES` | 8 (`ICET`) |
| 4 | Matemática e Matemática Aplicada | `DMM` | 8 (`ICET`) |
| 5 | Educação em Ciências Físicas e Matemática | `DFM` | 8 (`ICET`) |
| 6 | Ciências Humanas | `DCH` | 5 (`FAELCH`) |
| 7 | Biologia | `DBI` | 9 (`ICN`) |

---

### Entidade 3: `Curso` (Tabela `core_curso`)

Armazena os cursos de graduação aos quais os alunos estão matriculados.

**Atributos:**
| Coluna SQL | Tipo SQLite | Tipo Django | Restrições |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `BigAutoField` | `PRIMARY KEY AUTOINCREMENT` |
| `nome` | `VARCHAR(255)` | `CharField(max_length=255)` | `NOT NULL` |
| `sigla` | `VARCHAR(10)` | `CharField(max_length=10)` | `NOT NULL UNIQUE` |
| `codigo` | `VARCHAR(50)` | `CharField(max_length=50)` | `NOT NULL UNIQUE` |

**Tuplas populadas por `load.py` (todas as 4 tuplas):**
| `id` | `nome` | `sigla` | `codigo` |
| :---: | :--- | :---: | :---: |
| 1 | Ciência da Computação | `BCC` | `G010` |
| 2 | Sistemas de Informação | `BSI` | `G014` |
| 3 | Matemática | `MAT` | `G015` |
| 4 | Física | `FIS` | `G018` |

---

### Entidade 4: `Aluno` (Tabela `core_aluno`)

Armazena os estudantes autores de TCCs.

**Atributos:**
| Coluna SQL | Tipo SQLite | Tipo Django | Restrições |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `BigAutoField` | `PRIMARY KEY AUTOINCREMENT` |
| `nome` | `VARCHAR(255)` | `CharField(max_length=255)` | `NOT NULL` |
| `matricula` | `VARCHAR(50)` | `CharField(max_length=50)` | `NOT NULL UNIQUE` |
| `curso_id` | `BIGINT` | `ForeignKey(Curso)` | `NOT NULL`, `ON DELETE CASCADE` |

**Exemplos de tuplas populadas por `load.py` (total: 100 tuplas, matrículas `20231000` a `20231099`):**
| `id` | `nome` | `matricula` | `curso_id` *(sorteado entre 1 e 4)* |
| :---: | :--- | :---: | :---: |
| 1 | Lucas Almeida Santos | `20231000` | 1 (`BCC`) |
| 2 | Maria Clara Ferreira | `20231001` | 2 (`BSI`) |
| 3 | João Pedro Costa | `20231002` | 1 (`BCC`) |
| 4 | Ana Beatriz Martins | `20231003` | 3 (`MAT`) |
| 5 | Pedro Henrique Oliveira | `20231004` | 4 (`FIS`) |
| ... | *(mais 95 alunos até `Fernando Rocha`)* | `20231099` | 1..4 |

---

### Entidade 5: `Professor` (Tabela `core_professor`)

Armazena os docentes lotados em departamentos, que podem atuar como orientadores, coorientadores e membros de banca em TCCs.

**Atributos:**
| Coluna SQL | Tipo SQLite | Tipo Django | Restrições |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `BigAutoField` | `PRIMARY KEY AUTOINCREMENT` |
| `nome` | `VARCHAR(255)` | `CharField(max_length=255)` | `NOT NULL` |
| `departamento_id` | `BIGINT` | `ForeignKey(Departamento)` | `NOT NULL`, `ON DELETE CASCADE` |

**Exemplos de tuplas populadas por `load.py` (total: 20 tuplas):**
| `id` | `nome` | `departamento_id` *(sorteado entre 1 e 7)* |
| :---: | :--- | :---: |
| 1 | Ana Paula Ribeiro | 2 (`DCC`) |
| 2 | Carlos Eduardo Mendes | 1 (`DAC`) |
| 3 | Fernanda Oliveira Souza | 3 (`DES`) |
| 4 | Ricardo Alves Pereira | 2 (`DCC`) |
| 5 | Juliana Martins Costa | 4 (`DMM`) |
| ... | *(mais 15 docentes até `Leonardo Torres Nascimento`)* | 1..7 |

---

### Entidade 6: `TCC` (Tabela `core_tcc`)

Entidade central do sistema. Relaciona o trabalho ao aluno autor, aos docentes da orientação/banca, ao status do processo e ao arquivo PDF armazenado em disco.

**Atributos:**
| Coluna SQL | Tipo SQLite | Tipo Django | Restrições / Padrão |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `BigAutoField` | `PRIMARY KEY AUTOINCREMENT` |
| `titulo` | `VARCHAR(255)` | `CharField(max_length=255)` | `NOT NULL` |
| `resumo` | `TEXT` | `TextField()` | `NOT NULL` |
| `palavras_chave` | `VARCHAR(255)` | `CharField(max_length=255)` | `NOT NULL` |
| `tipo` | `VARCHAR(20)` | `CharField(max_length=20)` | `NOT NULL` (`MONOGRAFIA`, `RELATORIO_ESTAGIO`, `RELATORIO_TECNICO`, `ARTIGO`) |
| `idioma` | `VARCHAR(2)` | `CharField(max_length=2)` | `NOT NULL` (`PT`, `EN`) |
| `semestre_letivo_defesa` | `VARCHAR(10)` | `CharField(max_length=10)` | `NULL` (`2020/1` até `2026/1`) |
| `status` | `VARCHAR(1)` | `CharField(max_length=1)` | `NOT NULL DEFAULT '0'` (`'0'`, `'1'`, `'2'`, `'3'`) |
| `arquivo` | `VARCHAR(100)` | `FileField(upload_to='tccs/')` | `NULL` (armazena o caminho relativo ex.: `tccs/meu_tcc.pdf`) |
| `aluno_id` | `BIGINT` | `ForeignKey(Aluno)` | `NOT NULL`, `ON DELETE CASCADE` |
| `orientador_id` | `BIGINT` | `ForeignKey(Professor)` | `NOT NULL`, `ON DELETE CASCADE` |
| `coorientador_id` | `BIGINT` | `ForeignKey(Professor)` | `NULL`, `ON DELETE SET NULL` |
| `presidente_id` | `BIGINT` | `ForeignKey(Professor)` | `NOT NULL`, `ON DELETE CASCADE` |
| `primeiro_membro_id` | `BIGINT` | `ForeignKey(Professor)` | `NOT NULL`, `ON DELETE CASCADE` |
| `segundo_membro_id` | `BIGINT` | `ForeignKey(Professor)` | `NOT NULL`, `ON DELETE CASCADE` |

**Exemplos de tuplas populadas por `load.py` (total: 100 tuplas):**

| `id` | `titulo` | `tipo` | `idioma` | `semestre_letivo_defesa` | `status` | `arquivo` | `aluno_id` | `orientador_id` | `coorientador_id` | `presidente_id` | `primeiro_membro_id` | `segundo_membro_id` |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | Sistema Web para Gestão Acadêmica | `MONOGRAFIA` | `PT` | `2025/2` | `'2'` | `NULL` | 1 | 4 | `NULL` | 4 | 1 | 7 |
| 2 | Machine Learning na Previsão de Desempenho Escolar | `ARTIGO` | `EN` | `2026/1` | `'1'` | `tccs/ml_escola.pdf` *(após upload)* | 2 | 1 | 3 | 1 | 2 | 5 |
| 3 | Sistema de Recomendação de Livros com Inteligência Artificial | `RELATORIO_TECNICO` | `PT` | `2024/2` | `'0'` | `NULL` | 3 | 2 | 4 | 2 | 6 | 9 |

*(Os campos `resumo` e `palavras_chave` também compõem cada tupla de `core_tcc`, contendo respectivamente o texto descritivo e os termos separados por vírgula, ex.: `"inteligência artificial, aprendizado de máquina, análise de dados"`.)*

---

## 4. Domínios de Valores (`choices` em `core_tcc`)

| Campo | Valores Permitidos no Banco | Significado |
| :--- | :--- | :--- |
| `status` | `'0'`, `'1'`, `'2'`, `'3'` | `0`: Em Elaboração \| `1`: Enviado \| `2`: Aprovado \| `3`: Reprovado |
| `tipo` | `'MONOGRAFIA'`, `'RELATORIO_ESTAGIO'`, `'RELATORIO_TECNICO'`, `'ARTIGO'` | Modalidade do trabalho |
| `idioma` | `'PT'`, `'EN'` | `PT`: Português \| `EN`: Inglês |
| `semestre_letivo_defesa` | `'2020/1'` .. `'2026/1'` (ou `NULL`) | Semestre letivo da defesa |

---

## 5. DDL SQL Equivalente (SQLite)

```sql
CREATE TABLE core_unidadeacademica (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(255) NOT NULL,
    sigla VARCHAR(10) NOT NULL UNIQUE
);

CREATE TABLE core_departamento (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(255) NOT NULL,
    sigla VARCHAR(10) NOT NULL UNIQUE,
    unidade_academica_id BIGINT NOT NULL REFERENCES core_unidadeacademica(id) ON DELETE CASCADE
);

CREATE TABLE core_curso (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(255) NOT NULL,
    sigla VARCHAR(10) NOT NULL UNIQUE,
    codigo VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE core_aluno (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(255) NOT NULL,
    matricula VARCHAR(50) NOT NULL UNIQUE,
    curso_id BIGINT NOT NULL REFERENCES core_curso(id) ON DELETE CASCADE
);

CREATE TABLE core_professor (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(255) NOT NULL,
    departamento_id BIGINT NOT NULL REFERENCES core_departamento(id) ON DELETE CASCADE
);

CREATE TABLE core_tcc (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo VARCHAR(255) NOT NULL,
    resumo TEXT NOT NULL,
    palavras_chave VARCHAR(255) NOT NULL,
    tipo VARCHAR(20) NOT NULL,
    idioma VARCHAR(2) NOT NULL,
    semestre_letivo_defesa VARCHAR(10) NULL,
    status VARCHAR(1) NOT NULL DEFAULT '0',
    arquivo VARCHAR(100) NULL,
    aluno_id BIGINT NOT NULL REFERENCES core_aluno(id) ON DELETE CASCADE,
    orientador_id BIGINT NOT NULL REFERENCES core_professor(id) ON DELETE CASCADE,
    coorientador_id BIGINT NULL REFERENCES core_professor(id) ON DELETE SET NULL,
    presidente_id BIGINT NOT NULL REFERENCES core_professor(id) ON DELETE CASCADE,
    primeiro_membro_id BIGINT NOT NULL REFERENCES core_professor(id) ON DELETE CASCADE,
    segundo_membro_id BIGINT NOT NULL REFERENCES core_professor(id) ON DELETE CASCADE
);
```

---

## 6. Tabelas Internas do Django (Criadas pelo `migrate`)

Além das 6 tabelas de negócio acima (`core_*`), o comando `python manage.py migrate` cria automaticamente as tabelas administrativas do Django no `db.sqlite3`:
- `django_migrations` (controle de versões de migração)
- `django_content_type`, `auth_permission`, `auth_group`, `auth_group_permissions`, `auth_user`, `auth_user_groups`, `auth_user_user_permissions` (autenticação/Django Admin)
- `django_admin_log` (histórico de ações no `/admin/`)
- `django_session` (sessões do Django Admin)
