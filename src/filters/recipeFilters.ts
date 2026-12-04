import type { Recipe, RecipeKind } from '../types/recipe'

// ═════════════════════════════════════════════════════════════
// FEATURE 6: FILTRAR, PESQUISAR E ORDENAR
//
// As secções 1 e 2 fazem quase o mesmo (textos para um <select>), mas em
// direções OPOSTAS. Perceber essa diferença é o mais importante aqui:
//
//   1. Record        → o TIPO já existe, e manda no objeto
//   2. keyof typeof  → o OBJETO é escrito primeiro, e dá origem ao tipo
// ═════════════════════════════════════════════════════════════


// ─────────────────────────────────────────────────────────────
// 1. Record<K, V>: "um objeto com TODAS as chaves K, e valores V"
//
// Os tipos de receita já existem no domínio (RecipeKind). O filtro só
// acrescenta a opção 'all'.
//
// PORQUE Record AQUI?
// Porque obriga a que não falte nenhuma chave. Se um dia criares uma
// receita 'airfryer', o TS dá erro AQUI até lhe dares um texto.
// ─────────────────────────────────────────────────────────────
export type KindFilter = RecipeKind | 'all'

export const KIND_LABELS: Record<KindFilter, string> = {
  all: 'Todas',
  bimby: 'Bimby',
  traditional: 'Tradicional',
}


// ─────────────────────────────────────────────────────────────
// 2. keyof typeof: "as chaves deste objeto"
//
// As opções de ordenação não existem em mais lado nenhum: nascem aqui.
// Por isso escrevemos o objeto e tiramos o tipo dele.
//
//   typeof SORT_LABELS        → { recent: string; title: string; ... }
//   keyof typeof SORT_LABELS  → 'recent' | 'title' | 'prepTimeMinutes' | 'servings'
//
// PORQUE É PRECISO O typeof? O `keyof` só trabalha com TIPOS, e
// SORT_LABELS é um valor. O `typeof` faz a ponte entre os dois mundos.
// ─────────────────────────────────────────────────────────────
export const SORT_LABELS = {
  recent: 'Mais recentes',
  title: 'Nome',
  prepTimeMinutes: 'Tempo',
  servings: 'Pessoas',
}

export type SortKey = keyof typeof SORT_LABELS


// ─────────────────────────────────────────────────────────────
// 3. DE string PARA KindFilter / SortKey
//
// O <select> dá sempre uma string. Como na feature 4, usamos type guards
// em vez de `as`. Object.hasOwn é JavaScript: "este objeto tem esta chave?"
// ─────────────────────────────────────────────────────────────
// o "is" no nome da função é uma convenção: diz ao TS que é um type guard, e não uma função normal.
export function isKindFilter(value: string): value is KindFilter {
  return Object.hasOwn(KIND_LABELS, value)
}

export function isSortKey(value: string): value is SortKey {
  return Object.hasOwn(SORT_LABELS, value)
}

// ── FEATURE 7: AS OPÇÕES PARA O SelectField ──────────────────
// O Object.keys devolve sempre string[], mesmo num objeto com chaves
// conhecidas. Mas o .filter() percebe type guards: se lhe dermos o
// isKindFilter, o resultado já é KindFilter[]. Passa o rato por cima.
export const KIND_OPTIONS = Object.keys(KIND_LABELS).filter(isKindFilter)
export const SORT_OPTIONS = Object.keys(SORT_LABELS).filter(isSortKey)


// ─────────────────────────────────────────────────────────────
// 4. O ESTADO DOS FILTROS
// ─────────────────────────────────────────────────────────────
export type RecipeFilters = {
  search: string
  kind: KindFilter
  maxMinutes: string // string porque vem de um <input>; '' = sem limite
  sortBy: SortKey
}

export const defaultFilters: RecipeFilters = {
  search: '',
  kind: 'all',
  maxMinutes: '',
  sortBy: 'recent',
}


// ─────────────────────────────────────────────────────────────
// 5. APLICAR OS FILTROS
// ─────────────────────────────────────────────────────────────

// Ignora maiúsculas e acentos: "açúcar" encontra-se com "acucar".
function normalize(text: string): string {
  // normalize('NFD') separa os acentos das letras, e o replace remove os acentos. O 'u' do regex é obrigatório para suportar Unicode.
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

function sortRecipes(recipes: Recipe[], sortBy: SortKey): Recipe[] {
  // As receitas novas entram no início da lista, por isso já estão por ordem.
  if (sortBy === 'recent') return recipes

  // [...recipes] cria uma cópia: o .sort() altera o array original, e o
  // estado do React nunca deve ser alterado diretamente porque isso impede o React de detetar mudanças.
  if (sortBy === 'title') {
    return [...recipes].sort((a, b) => a.title.localeCompare(b.title, 'pt'))
  }

  // NARROWING: aqui sortBy só pode ser 'prepTimeMinutes' | 'servings'.
  // São campos da Recipe, e ambos number, por isso o TS aceita a subtração.
  return [...recipes].sort((a, b) => a[sortBy] - b[sortBy])
}

export function applyFilters(recipes: Recipe[], filters: RecipeFilters): Recipe[] {
  const search = normalize(filters.search.trim())

  const filtered = recipes.filter((recipe) => {
    const matchesKind = filters.kind === 'all' || recipe.kind === filters.kind
    const matchesTime = filters.maxMinutes === '' || recipe.prepTimeMinutes <= Number(filters.maxMinutes)
    const matchesSearch = [recipe.title, recipe.description, ...recipe.ingredients].some((text) =>
      normalize(text).includes(search),
    )
    return matchesKind && matchesTime && matchesSearch
  })

  return sortRecipes(filtered, filters.sortBy)
}


// ─────────────────────────────────────────────────────────────
// 6. FEATURE 8: VALIDAR OS FILTROS GUARDADOS
//
// O mesmo que o parseRecipes, mas para filtros. O isKindFilter e o
// isSortKey da feature 6 servem outra vez. Como só aceitam strings,
// primeiro provamos que o valor é uma string.
// ─────────────────────────────────────────────────────────────
function isRecipeFilters(value: unknown): value is RecipeFilters {
  return (
    typeof value === 'object' &&
    value !== null &&
    'search' in value && typeof value.search === 'string' &&
    'kind' in value && typeof value.kind === 'string' && isKindFilter(value.kind) &&
    'maxMinutes' in value && typeof value.maxMinutes === 'string' &&
    'sortBy' in value && typeof value.sortBy === 'string' && isSortKey(value.sortBy)
  )
}

export function parseFilters(data: unknown): RecipeFilters | undefined {
  return isRecipeFilters(data) ? data : undefined
}
