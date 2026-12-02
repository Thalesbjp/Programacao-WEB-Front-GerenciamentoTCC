# Guia Prático de Modificações Futuras

Este guia reúne os procedimentos padrão para evoluir o projeto mantendo consistência com a arquitetura atual.

---

## 1. Adicionar ou Alterar Campos em um Model

1. Edite a classe correspondente em `core/models.py`.
2. Gere e aplique as migrações:
   ```bash
   python manage.py makemigrations core
   python manage.py migrate
   ```
3. Verifique `core/serializers.py`:
   - Como os serializers usam `fields = '__all__'`, o novo campo será exposto automaticamente.
   - Se o novo campo usar `choices`, adicione um campo `*_display = serializers.CharField(source='get_<campo>_display', read_only=True)` no serializer.
4. Atualize `core/admin.py` (`list_display`, `list_filter` ou `search_fields`) se o campo precisar aparecer no Django Admin.
5. Se necessário, atualize `load.py` para popular o novo campo nos dados de exemplo.
6. Atualize `docs/MODELAGEM_E_BANCO.md` e o diagrama de classes no `README.md`.

---

## 2. Adicionar uma Nova Entidade (Recurso REST Completo)

1. **Model (`core/models.py`):** crie a classe herdando de `models.Model` e defina `__str__`.
2. **Migração:** rode `python manage.py makemigrations core` e `python manage.py migrate`.
3. **Serializer (`core/serializers.py`):** crie `<Entidade>Serializer(serializers.ModelSerializer)`.
4. **ViewSet (`core/views.py`):** crie `<Entidade>ViewSet(viewsets.ModelViewSet)` (opcionalmente com `filter_backends` e `search_fields`).
5. **Rota (`core/urls.py`):** registre no `router.register(r'<slug>', <Entidade>ViewSet)`.
6. **Admin (`core/admin.py`):** registre com `@admin.register(<Entidade>)`.

---

## 3. Ativar Filtros Estruturados com `django-filter`

A biblioteca `django-filter==25.2` já está em `requirements.txt`. Para habilitar filtros exatos como `/api/tccs/?status=2&tipo=ARTIGO&aluno__curso=1`:

1. Adicione `'django_filters'` em `INSTALLED_APPS` no `tcc_project/settings.py`.
2. Importe `from django_filters.rest_framework import DjangoFilterBackend` em `core/views.py`.
3. Nos ViewSets desejados, adicione `DjangoFilterBackend` em `filter_backends` e declare `filterset_fields`:
   ```python
   filter_backends = [DjangoFilterBackend, filters.SearchFilter]
   filterset_fields = ['status', 'tipo', 'idioma', 'semestre_letivo_defesa', 'orientador', 'aluno__curso']
   ```
4. Para habilitar busca nos ViewSets que ainda não possuem (`UnidadeAcademica`, `Departamento`, `Curso`), adicione `filter_backends = [filters.SearchFilter]` e `search_fields = ['nome', 'sigla']`.

---

## 4. Retornar Dados Aninhados (Ex.: Nome do Aluno e Orientador no TCC)

Atualmente `TCCSerializer` retorna apenas os IDs das chaves estrangeiras. Para facilitar a exibição na tabela do frontend sem quebrar o `POST`/`PUT` por ID, prefira adicionar campos somente leitura no `TCCSerializer`:

```python
aluno_nome = serializers.CharField(source='aluno.nome', read_only=True)
orientador_nome = serializers.CharField(source='orientador.nome', read_only=True)
```

> **Dica de performance:** ao acessar relações no serializer, otimize o `queryset` em `TCCViewSet` usando `TCC.objects.select_related('aluno', 'aluno__curso', 'orientador', 'coorientador', 'presidente', 'primeiro_membro', 'segundo_membro')` para evitar consultas N+1.

---

## 5. Validar Upload de PDF no Backend

Para garantir que apenas arquivos `.pdf` sejam aceitos no campo `TCC.arquivo`:
- Use `FileExtensionValidator(allowed_extensions=['pdf'])` em `core/models.py`, ou implemente `validate_arquivo(self, value)` em `TCCSerializer` verificando extensão e tamanho máximo.

---

## 6. Adicionar Novos Indicadores no Dashboard (`/api/tccs/estatisticas/`)

1. Edite o método `estatisticas` em `core/views.py`.
2. Adicione a nova query com `.values(...).annotate(total=Count('id'))`.
3. Inclua a nova chave no dicionário de retorno `Response({...})`.
4. Atualize o contrato em `docs/API_E_ENDPOINTS.md` e no `README.md`.

---

## 7. Criar Testes Automatizados

Implemente testes em `core/tests.py` usando `APITestCase` do DRF (`from rest_framework.test import APITestCase`) cobrindo:
- CRUD de cada recurso;
- Busca via `?search=`;
- Upload de arquivo em `/api/tccs/` com `format='multipart'`;
- Transição de status via `PATCH /api/tccs/{id}/`;
- Agregações de `/api/tccs/estatisticas/`.

Execute com:
```bash
python manage.py test
```

---

## 8. Checklist para Ambiente de Produção

Caso o projeto evolua além do ambiente acadêmico local:
- [ ] Mover `SECRET_KEY` para variável de ambiente.
- [ ] Definir `DEBUG = False` e restringir `ALLOWED_HOSTS`.
- [ ] Substituir `CORS_ALLOW_ALL_ORIGINS = True` por `CORS_ALLOWED_ORIGINS = [...]`.
- [ ] Configurar paginação padrão em `REST_FRAMEWORK`.
- [ ] Migrar de SQLite para PostgreSQL/MySQL e configurar storage externo (ex.: S3) ou servidor web (Nginx) para `/media/`.
- [ ] Implementar autenticação (ex.: JWT / SessionAuth) e permissões por perfil (Aluno, Professor, Coordenação).
