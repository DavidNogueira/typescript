import { useState } from 'react'
import { scaleIngredient } from '../scaling/scaleIngredient'
import type { BimbySpeed, BimbyStep, Recipe } from '../types/recipe'
import { assertNever } from '../utils/assertNever'

// ─────────────────────────────────────────────────────────────
// PORQUE UM TIPO PARA AS PROPS?
//
// Um componente React é só uma função que recebe UM objeto (as "props").
// Sem tipo, o TypeScript não sabe o que vem lá dentro, por isso não
// te avisa se escreveres `<RecipeCard receita={...} />` (nome errado)
// ou se te esqueceres de passar a receita.
//
// PORQUE AQUI E NÃO EM types/recipe.ts?
// `Recipe` é usado na app toda, por isso vive num ficheiro próprio.
// `RecipeCardProps` só interessa a ESTE componente, por isso fica ao
// lado dele. Regra prática: o tipo vive junto de quem o usa. Só sai
// para um ficheiro partilhado quando mais de um sítio precisa dele.
// ─────────────────────────────────────────────────────────────
//
// ── FEATURE 5: `export` ──────────────────────────────────────
// O RecipeRow reutiliza estas props (feature 6.1: ver o `&` lá).
// Exportar um TIPO de um ficheiro de componente não incomoda o Vite:
// os tipos desaparecem na compilação.
export type RecipeCardProps = {
  // O cartão recebe a receita INTEIRA, por isso reutilizamos o tipo
  // Recipe em vez de repetir id, title, description...
  recipe: Recipe
  // ── FEATURE 5 ──────────────────────────────────────────────
  // O cartão não sabe editar nem apagar: só AVISA o pai de que o
  // utilizador clicou, e entrega-lhe a receita.
  onEdit: (recipe: Recipe) => void
  onDelete: (recipe: Recipe) => void
}

// ── NOVO NA FEATURE 3 ────────────────────────────────────────
// Funções auxiliares para mostrar um passo de Bimby.
// Ficam aqui porque só o cartão as usa.

// 125 → "2 min 5 seg"
function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  if (minutes === 0) return `${seconds} seg`
  if (seconds === 0) return `${minutes} min`
  return `${minutes} min ${seconds} seg`
}

// NARROWING COM `typeof`:
// BimbySpeed é `'colher' | 1 | 2 | ... | 10 | 'turbo'`.
// Depois de `typeof speed === 'number'`, o TS sabe que dentro do `if`
// é um número (1 a 10). Fora dele, só sobram as strings 'colher' | 'turbo'.
// Passa o rato por cima do `speed` em cada linha e vê o tipo a "encolher".
function formatSpeed(speed: BimbySpeed): string {
  if (typeof speed === 'number') {
    return `vel ${speed}`
  }
  // Aqui o speed já só pode ser 'colher' | 'turbo'.
  //
  // ── FEATURE 9 ──────────────────────────────────────────────
  // ANTES: return speed === 'colher' ? 'vel colher' : 'turbo'
  // Se acrescentasses 'amassar' às BIMBY_SPEEDS, aparecia "turbo", sem
  // nenhum erro. Agora o TS avisa AQUI que falta tratar 'amassar'.
  if (speed === 'colher') return 'vel colher'
  if (speed === 'turbo') return 'turbo'
  return assertNever(speed)
}

// Um pequeno componente só para um passo de Bimby.
// Repara: recebe um BimbyStep, por isso NUNCA vai receber um passo
// tradicional (string) por engano. O TS não deixava.
function BimbyStepItem({ step }: { step: BimbyStep }) {
  const badge = 'rounded bg-stone-100 px-2 py-0.5 text-xs text-stone-600'
  return (
    <li>
      <p>{step.description}</p>
      <div className="mt-1 flex flex-wrap gap-1">
        <span className={badge}>⏱ {formatDuration(step.durationSeconds)}</span>
        {/* temperature é opcional: `number | undefined`.
            Usamos `!== undefined` em vez de só `step.temperature &&`
            porque uma temperatura 0 seria tratada como "não existe". */}
        {step.temperature !== undefined && <span className={badge}>🌡 {step.temperature}°C</span>}
        <span className={badge}>⚙ {formatSpeed(step.speed)}</span>
        {step.reverse && <span className={badge}>↺ inversa</span>}
      </div>
    </li>
  )
}

// `{ recipe }: RecipeCardProps` = "o objeto das props tem o tipo
// RecipeCardProps, e eu tiro logo de lá o `recipe` (destructuring)".
// Podemos usar `export function RecipeCard({ recipe }: {recipe: Recipe})`
// se o tipo não for usado noutro lado e tiver apenas um ou dois campos,
// mas é mais limpo criar um tipo próprio.
export function RecipeCard({ recipe, onEdit, onDelete }: RecipeCardProps) {
  // A partir daqui o editor SABE o que é `recipe`. Escreve `recipe.` e
  // vê o autocomplete. Escreve `recipe.titel` e vê o erro.

  // ── FEATURE 10 ─────────────────────────────────────────────
  // As pessoas escolhidas aqui NÃO alteram a receita guardada: são só para
  // ver as quantidades. Por isso é um useState local, e não um dispatch.
  const [servings, setServings] = useState(recipe.servings)
  const factor = servings / recipe.servings

  return (
    // Feature 6.1: o título e a moldura passaram para o Modal.
    <article>
      {recipe.kind === 'bimby' && (
        <span className="mb-3 inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
          Bimby
        </span>
      )}

      <p className="mb-4 text-stone-600">{recipe.description}</p>

      <div className="mb-4 flex gap-4 text-sm text-stone-500">
        <span>⏱ {recipe.prepTimeMinutes} min</span>
      </div>

      {/* FEATURE 10: escolher o número de pessoas */}
      <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-stone-700">
        <span>🍽</span>
        <button
          type="button"
          aria-label="Menos pessoas"
          disabled={servings <= 1}
          onClick={() => setServings(servings - 1)}
          className="h-8 w-8 rounded-lg border border-stone-300 hover:bg-stone-100 disabled:opacity-40"
        >
          −
        </button>
        <span className="min-w-20 text-center font-medium">{servings} {servings === 1 ? 'pessoa' : 'pessoas'}</span>
        <button
          type="button"
          aria-label="Mais pessoas"
          onClick={() => setServings(servings + 1)}
          className="h-8 w-8 rounded-lg border border-stone-300 hover:bg-stone-100"
        >
          +
        </button>
        {servings !== recipe.servings && (
          <button type="button" onClick={() => setServings(recipe.servings)} className="text-emerald-700 hover:underline">
            Repor ({recipe.servings})
          </button>
        )}
      </div>

      <h3 className="mb-1 font-medium text-stone-800">Ingredientes</h3>
      <ul className="mb-4 list-inside list-disc text-sm text-stone-700">
        {recipe.ingredients.map((ingredient) => (
          // A `key` continua a ser o texto ORIGINAL: é a mesma linha da
          // receita, só a mostramos de outra maneira.
          <li key={ingredient}>{scaleIngredient(ingredient, factor)}</li>
        ))}
      </ul>

      <h3 className="mb-1 font-medium text-stone-800">Preparação</h3>
      {factor !== 1 && (
        <p className="mb-2 text-xs text-amber-700">
          Os passos estão escritos para {recipe.servings} pessoas: ajusta as quantidades e os tempos à mão.
        </p>
      )}
      {/* ═══════════════════════════════════════════════════════
          FEATURE 3: NARROWING PELA UNIÃO DISCRIMINADA

          Antes deste `if`, `recipe.steps` é `BimbyStep[] | string[]`
          (passa o rato por cima). Não podes usá-lo como nenhum dos dois.

          Depois de `recipe.kind === 'bimby'`, o TS sabe que a receita é
          uma BimbyRecipe, logo `recipe.steps` é BimbyStep[].
          No outro lado do `? :`, só pode ser TraditionalRecipe → string[].

          Experimenta: no lado tradicional, tenta usar `step.speed`.
          ═══════════════════════════════════════════════════════ */}
      {recipe.kind === 'bimby' ? (
        <ol className="list-inside list-decimal space-y-3 text-sm text-stone-700">
          {recipe.steps.map((step, index) => (
            <BimbyStepItem key={index} step={step} />
          ))}
        </ol>
      ) : (
        <ol className="list-inside list-decimal space-y-1 text-sm text-stone-700">
          {recipe.steps.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ol>
      )}

      {/* `recipe.notes` é `string | undefined` (campo opcional).
          O `&&` garante que só mostramos o parágrafo quando existem. */}
      {recipe.notes && (
        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">💡 {recipe.notes}</p>
      )}

      {/* FEATURE 5: o cartão entrega a receita inteira ao pai. */}
      <footer className="mt-6 flex gap-4 border-t border-stone-100 pt-4 text-sm font-medium">
        <button type="button" onClick={() => onEdit(recipe)} className="text-emerald-700 hover:underline">
          Editar
        </button>
        <button type="button" onClick={() => onDelete(recipe)} className="text-red-600 hover:underline">
          Apagar
        </button>
      </footer>
    </article>
  )
}
