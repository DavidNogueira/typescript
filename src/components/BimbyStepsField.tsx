import { BIMBY_SPEEDS } from '../types/recipe'
import { createEmptyStep, type BimbyStepFormValues } from './bimbyStepForm'
import { SelectField } from './SelectField'

// ═════════════════════════════════════════════════════════════
// FEATURE 3: o "pedaço" do formulário para editar passos de Bimby.
//
// Separei-o do RecipeForm porque é uma parte autónoma (uma lista de
// linhas que se podem adicionar e remover) e o formulário já era grande.
//
// O tipo BimbyStepFormValues e as funções auxiliares estão em
// bimbyStepForm.ts (lê esse ficheiro primeiro).
// ═════════════════════════════════════════════════════════════


// ─────────────────────────────────────────────────────────────
// 1. AS VELOCIDADES PARA O <select>
//
// Feature 6: o array que estava aqui repetido mudou-se para
// types/recipe.ts, e é dele que o tipo BimbySpeed é derivado.
// Repara no import: BIMBY_SPEEDS é um VALOR (existe quando a app corre),
// por isso não leva `type` à frente, ao contrário de BimbyStepFormValues.
// ─────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────
// 2. DE string PARA BimbySpeed, SEM MENTIR AO TS
//
// O <select> dá-nos SEMPRE uma string: '5', 'colher'...
// Mas BimbySpeed tem o NÚMERO 5, não a string '5'.
//
// A tentação seria escrever:  event.target.value as BimbySpeed
// O `as` diz ao TS "confia em mim, isto é um BimbySpeed". Ele confia,
// e deixa de verificar. Mas seria MENTIRA: o valor real era a string '5'.
// Depois, no RecipeCard, `typeof speed === 'number'` daria false para
// '5', e a velocidade apareceria mal. Um bug que o TS não apanhava,
// porque nós o mandámos calar.
//
// Em vez disso, procuramos o valor verdadeiro na lista.
//
// Feature 7: a função parseSpeed que fazia isto aqui desapareceu. O
// SelectField faz o mesmo, para qualquer tipo de opções (ver handleChange).
// ─────────────────────────────────────────────────────────────


// ─────────────────────────────────────────────────────────────
// 3. AS PROPS
//
// Este componente não guarda estado: recebe os passos e avisa quem o
// usa quando mudam (outra vez uma função como prop, como o onAdd).
// ─────────────────────────────────────────────────────────────
type BimbyStepsFieldProps = {
  steps: BimbyStepFormValues[]
  onChange: (steps: BimbyStepFormValues[]) => void
}

export function BimbyStepsField({ steps, onChange }: BimbyStepsFieldProps) {
  // ── FEATURE 5: Partial<T> ──────────────────────────────────
  // ANTES: updateStep(index, updated: BimbyStepFormValues)
  //   → tínhamos de passar o passo INTEIRO, mesmo para mudar um campo:
  //     updateStep(index, { ...step, description: event.target.value })
  //
  // AGORA: `changes: Partial<BimbyStepFormValues>`
  //   Partial<T> = "o mesmo tipo T, mas com TODOS os campos opcionais".
  //   Ou seja, podemos passar só o que mudou:
  //     updateStep(index, { description: event.target.value })
  //
  // E continua seguro: `{ descripton: '...' }` (typo) ou
  // `{ minutes: 5 }` (número em vez de string) dão erro na mesma.
  // Partial deixa omitir campos, não deixa inventar campos nem tipos.
  // Passa o rato por cima de `changes` para veres o tipo "expandido".
  function updateStep(index: number, changes: Partial<BimbyStepFormValues>) {
    onChange(steps.map((step, i) => (i === index ? { ...step, ...changes } : step)))
  }

  function removeStep(index: number) {
    onChange(steps.filter((_, i) => i !== index))
  }

  const inputClass =
    'w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 focus:border-emerald-500 focus:outline-none'
  const smallLabel = 'mb-1 block text-xs text-stone-500'

  return (
    <div className="space-y-3">
      {steps.map((step, index) => (
        <fieldset key={step.key} className="space-y-2 rounded-lg border border-stone-200 p-3">
          <div className="flex items-center justify-between">
            <legend className="text-sm font-medium text-stone-700">Passo {index + 1}</legend>
            {steps.length > 1 && (
              <button type="button" onClick={() => removeStep(index)} className="text-xs text-red-600 hover:underline">
                Remover
              </button>
            )}
          </div>

          <input
            required
            placeholder="O que fazer (ex: Picar a cebola)"
            className={inputClass}
            value={step.description}
            onChange={(event) => updateStep(index, { description: event.target.value })}
          />

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div>
              <label className={smallLabel}>Min</label>
              <input type="number" min={0} className={inputClass} value={step.minutes}
                onChange={(event) => updateStep(index, { minutes: event.target.value })} />
            </div>
            <div>
              <label className={smallLabel}>Seg</label>
              <input type="number" min={0} max={59} className={inputClass} value={step.seconds}
                onChange={(event) => updateStep(index, { seconds: event.target.value })} />
            </div>
            <div>
              <label className={smallLabel}>Temp (°C)</label>
              <input type="number" min={0} max={120} className={inputClass} value={step.temperature}
                onChange={(event) => updateStep(index, { temperature: event.target.value })} />
            </div>
            {/* FEATURE 7: T = BimbySpeed, uma mistura de números e strings.
                O `speed` chega já com o tipo certo: 5, e não '5'. */}
            <SelectField
              small
              label="Velocidade"
              value={step.speed}
              options={BIMBY_SPEEDS}
              //este getLabel é só para mostrar a velocidade no select. O speed é um BimbySpeed, que é um número ou uma string. O getLabel tem de devolver uma string, por isso fazemos um cast para string.
              getLabel={(speed) => String(speed)}// temos que fazer um cast para string, porque o getLabel tem de devolver uma string. O speed é um BimbySpeed, que é um número ou uma string.
              onChange={(speed) => updateStep(index, { speed })}
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-stone-600">
            <input type="checkbox" checked={step.reverse}
              onChange={(event) => updateStep(index, { reverse: event.target.checked })} />
            Rotação inversa
          </label>
        </fieldset>
      ))}

      <button
        type="button"
        onClick={() => onChange([...steps, createEmptyStep()])}
        className="text-sm font-medium text-emerald-700 hover:underline"
      >
        + Adicionar passo
      </button>
    </div>
  )
}
