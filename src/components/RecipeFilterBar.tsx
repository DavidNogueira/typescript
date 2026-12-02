import { isKindFilter, isSortKey, KIND_LABELS, SORT_LABELS, type RecipeFilters } from '../filters/recipeFilters'

// FEATURE 6: a barra de filtros. Não guarda estado: recebe os filtros e
// avisa o App do que mudou. `Partial` outra vez, como na feature 5.
type RecipeFilterBarProps = {
  filters: RecipeFilters
  onChange: (changes: Partial<RecipeFilters>) => void
}

export function RecipeFilterBar({ filters, onChange }: RecipeFilterBarProps) {
  const inputClass =
    'w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-emerald-500 focus:outline-none'
  const labelClass = 'mb-1 block text-sm font-medium text-stone-700'

  return (
    <section aria-label="Filtros" className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <label className={labelClass} htmlFor="filter-search">Pesquisar</label>
        <input
          id="filter-search"
          type="search"
          placeholder="Nome ou ingrediente"
          className={inputClass}
          value={filters.search}
          onChange={(event) => onChange({ search: event.target.value })}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="filter-kind">Tipo</label>
        <select
          id="filter-kind"
          className={inputClass}
          value={filters.kind}
          onChange={(event) => {
            // Antes do `if`, `kind` é string. Dentro dele, é KindFilter.
            // Experimenta apagar o `if` e lê o erro.
            const kind = event.target.value
            if (isKindFilter(kind)) onChange({ kind })
          }}
        >
          {/* Object.entries transforma o objeto em pares [chave, texto].
              As <option> são geradas a partir dos dados, não escritas à mão. */}
          {Object.entries(KIND_LABELS).map(([kind, label]) => (
            <option key={kind} value={kind}>{label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelClass} htmlFor="filter-time">Tempo máximo (min)</label>
        <input
          id="filter-time"
          type="number"
          min={1}
          placeholder="Sem limite"
          className={inputClass}
          value={filters.maxMinutes}
          onChange={(event) => onChange({ maxMinutes: event.target.value })}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="filter-sort">Ordenar por</label>
        <select
          id="filter-sort"
          className={inputClass}
          value={filters.sortBy}
          onChange={(event) => {
            const sortBy = event.target.value
            if (isSortKey(sortBy)) onChange({ sortBy })
          }}
        >
          {Object.entries(SORT_LABELS).map(([sortBy, label]) => (
            <option key={sortBy} value={sortBy}>{label}</option>
          ))}
        </select>
      </div>
    </section>
  )
}
