import { KIND_LABELS, KIND_OPTIONS, SORT_LABELS, SORT_OPTIONS, type RecipeFilters } from '../filters/recipeFilters'
import { SelectField } from './SelectField'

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
// const bla = filters.kind === ''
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

      {/* ── FEATURE 7 ──────────────────────────────────────────
          Não escrevemos o T em lado nenhum: o TS deduz-o das props.
          Passa o rato por cima de `SelectField` e depois de `kind`:
          aqui T = KindFilter, no de baixo T = SortKey. */}
      <SelectField
        label="Tipo"
        value={filters.kind} //ele consegue deduzir que o T é KindFilter, porque o value é do tipo KindFilter.
        options={KIND_OPTIONS}
        getLabel={(kind) => KIND_LABELS[kind]}
        onChange={(kind) => onChange({ kind })}
      />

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

      <SelectField
        label="Ordenar por"
        value={filters.sortBy}
        options={SORT_OPTIONS}
        getLabel={(sortBy) => SORT_LABELS[sortBy]}
        onChange={(sortBy) => onChange({ sortBy })}
      />
    </section>
  )
}
