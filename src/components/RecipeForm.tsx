import { useState, type ChangeEvent, type SubmitEvent } from 'react'
import type { NewRecipe, Recipe, RecipeKind } from '../types/recipe'
import { BimbyStepsField } from './BimbyStepsField'
import { createEmptyStep, fromBimbyStep, toBimbyStep, type BimbyStepFormValues } from './bimbyStepForm'

// ─────────────────────────────────────────────────────────────
// 1. AS PROPS: UMA FUNÇÃO COMO PROP
//
// O formulário não guarda receitas. Só as cria e "entrega" a quem o
// usa (o App). Para isso recebe uma função, a `onAdd`.
//
// `(recipe: NewRecipe) => void` lê-se:
//   "uma função que recebe um NewRecipe e não devolve nada (void)".
//
// PORQUE TIPAR A FUNÇÃO?
// Assim o TS garante os dois lados do "contrato":
//   • aqui dentro, só posso chamar onAdd(...) com um NewRecipe válido;
//   • no App, só posso passar uma função que aceite um NewRecipe.
// ─────────────────────────────────────────────────────────────
//
// ── FEATURE 5 ────────────────────────────────────────────────
// O formulário passa a servir para CRIAR e para EDITAR.
//
// • `onAdd` passou a chamar-se `onSubmit`: já não é só "adicionar".
//   O tipo continua igual: o formulário entrega SEMPRE um NewRecipe
//   (sem id). Quem decide se é uma receita nova ou a atualização de
//   uma existente é o App, que é quem sabe o id.
//
// • `recipeToEdit: Recipe | null` → a receita a editar, ou null se
//   estivermos a criar uma nova.
//   PORQUE `| null` E NÃO `recipeToEdit?: Recipe`?
//     `?`       → "podes nem passar esta prop" (fácil esquecer-te dela)
//     `| null`  → "tens SEMPRE de passar, e dizer explicitamente que
//                  não há nada a editar"
//   Escolhemos `| null` porque o App guarda o estado de edição como
//   `Recipe | null`, e assim passa-o diretamente, sem conversões.
//
// • `onCancel: () => void` → uma função sem parâmetros. Só serve para
//   avisar o App de que o utilizador desistiu de editar.
type RecipeFormProps = {
  recipeToEdit: Recipe | null
  onSubmit: (recipe: NewRecipe) => void
  onCancel: () => void
}

// ─────────────────────────────────────────────────────────────
// 2. PORQUE UM TIPO DIFERENTE PARA OS VALORES DO FORMULÁRIO?
//
// Era tentador usar NewRecipe para o estado do formulário. Mas:
//   • um <input> dá-te SEMPRE uma string, mesmo com type="number".
//     Se o utilizador apagar o campo, o valor é '' (e não um número).
//   • os ingredientes são escritos numa <textarea>, como UM texto
//     com várias linhas, e não como um array.
//
// Ou seja: o que está NO FORMULÁRIO tem uma forma diferente de uma
// receita. Em vez de enganar o TS, criamos um tipo que descreve a
// verdade, e convertemos para NewRecipe só no momento de submeter.
//
// Fica neste ficheiro porque só o formulário precisa dele.
// ─────────────────────────────────────────────────────────────
type RecipeFormValues = {
  title: string
  description: string
  prepTimeMinutes: string // string! vem de um <input>
  servings: string // string! vem de um <input>
  ingredients: string // um texto, uma linha por ingrediente
  notes: string // no formulário existe sempre (pode é estar vazio)

  // ── FEATURE 3 ──────────────────────────────────────────────
  // O tipo da receita escolhido no formulário: 'bimby' | 'traditional'.
  kind: RecipeKind

  // PORQUE DOIS CAMPOS DE PASSOS E NÃO UMA UNIÃO, COMO NA Recipe?
  // Porque no formulário o utilizador pode trocar de Bimby para
  // tradicional e voltar atrás. Guardando os dois, não perde o que já
  // escreveu. Só no submit escolhemos qual deles usar (ver handleSubmit).
  // Ou seja: outra vez, o tipo descreve a realidade DO FORMULÁRIO.
  traditionalSteps: string // um texto, uma linha por passo
  bimbySteps: BimbyStepFormValues[] // uma lista de linhas com vários inputs
}

const emptyValues: RecipeFormValues = {
  title: '',
  description: '',
  prepTimeMinutes: '',
  servings: '',
  ingredients: '',
  notes: '',
  kind: 'bimby',
  traditionalSteps: '',
  bimbySteps: [createEmptyStep()],
}

// ── FEATURE 5 ────────────────────────────────────────────────
// Para EDITAR, temos de fazer o caminho inverso do submit:
// Recipe (números, arrays, união) → RecipeFormValues (strings).
// Repara no narrowing pelo `kind`: só uma receita Bimby tem passos
// para converter com fromBimbyStep.
function toFormValues(recipe: Recipe): RecipeFormValues {
  const common = {
    title: recipe.title,
    description: recipe.description,
    prepTimeMinutes: String(recipe.prepTimeMinutes),
    servings: String(recipe.servings),
    ingredients: recipe.ingredients.join('\n'),
    // notes é `string | undefined` → no formulário é sempre string
    notes: recipe.notes ?? '',
  }

  if (recipe.kind === 'bimby') {
    return { ...common, kind: 'bimby', traditionalSteps: '', bimbySteps: recipe.steps.map(fromBimbyStep) }
  }
  return { ...common, kind: 'traditional', traditionalSteps: recipe.steps.join('\n'), bimbySteps: [createEmptyStep()] }
}

// Pequena função auxiliar: "texto com várias linhas" → string[]
// Os tipos dos parâmetros e do retorno são o "contrato" da função. isto quer dizer que,
// se alguém mudar a função para devolver um número, o TS dá erro AQUI e não lá longe no handleSubmit.
function linesToArray(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
}

export function RecipeForm({ recipeToEdit, onSubmit, onCancel }: RecipeFormProps) {
  const isEditing = recipeToEdit !== null

  // ─────────────────────────────────────────────────────────────
  // 3. useState<T>
  //
  // O `<RecipeFormValues>` diz ao useState que tipo de valor guarda.
  // Neste caso até era opcional: o TS inferia o tipo a partir de
  // `emptyValues` (que já está anotado). Escrevemo-lo para ser explícito.
  //
  // Onde é OBRIGATÓRIO? Quando o valor inicial não chega para o TS
  // perceber o tipo. Exemplo clássico:
  //   useState([])           → never[]  (array de "nada", inútil!)
  //   useState<string[]>([]) → string[] ✅
  // ─────────────────────────────────────────────────────────────
  //
  // ── FEATURE 5 ──────────────────────────────────────────────
  // Agora o valor inicial depende de estarmos a editar ou não. Usamos
  // a forma com FUNÇÃO (a "inicialização preguiçosa" da feature 4):
  // o tipo `S | (() => S)` aceita-a, e o React só a chama uma vez.
  const [values, setValues] = useState<RecipeFormValues>(() =>
    recipeToEdit ? toFormValues(recipeToEdit) : emptyValues,
  )

  // ── FEATURE 5: Partial<T> outra vez ────────────────────────
  // Em vez de escrever `setValues({ ...values, title: ... })` em cada
  // input, passamos só o que mudou: `update({ title: ... })`.
  //
  // E usamos a forma com função do setValues (o lado direito do
  // SetStateAction: `(prevState: S) => S`). `prev` é sempre o estado
  // mais recente, mesmo que haja várias atualizações seguidas.
  function update(changes: Partial<RecipeFormValues>) {
    setValues((prev) => ({ ...prev, ...changes }))
  }

  // ─────────────────────────────────────────────────────────────
  // 4. TIPOS DE EVENTOS
  //
  // Quando a função de onChange está escrita DIRETAMENTE no JSX
  // (como nos inputs mais abaixo), o TS sabe sozinho o tipo do evento.
  //
  // Mas quando a separamos numa função própria, como aqui, o TS já não
  // sabe onde ela vai ser usada, por isso temos de lhe dizer:
  //   ChangeEvent<HTMLTextAreaElement> = "evento de mudança numa <textarea>"
  //
  // O <HTMLTextAreaElement> é importante: diz ao TS que elemento está
  // em `event.target`. Experimenta escrever `event.target.checked` aqui:
  // dá erro, porque uma <textarea> não tem `checked` (um <input> tem).
  //
  // (Na feature 2 este exemplo era a checkbox "Receita Bimby", que na
  // feature 3 deu lugar à escolha do tipo de receita.)
  // ─────────────────────────────────────────────────────────────
  function handleNotesChange(event: ChangeEvent<HTMLTextAreaElement>) {
    update({ notes: event.target.value })
  }

  // SubmitEvent<HTMLFormElement> = "evento de submissão de um <form>"
  // (Em código mais antigo vais ver FormEvent; está obsoleto nas versões
  // recentes do React e o editor mostra-o riscado.)
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault() // impede o browser de recarregar a página

    // ─────────────────────────────────────────────────────────────
    // 5. A CONVERSÃO: RecipeFormValues → NewRecipe
    //
    // Anotar `: NewRecipe` aqui é o que nos protege: se nos esquecermos
    // de converter um campo (ex: deixar servings como string) ou de
    // incluir algum, o TS dá erro AQUI, e não lá longe no RecipeCard.
    // ─────────────────────────────────────────────────────────────

    // Os campos comuns aos dois tipos de receita.
    const common = {
      title: values.title.trim(),
      description: values.description.trim(),
      prepTimeMinutes: Number(values.prepTimeMinutes),
      servings: Number(values.servings),
      ingredients: linesToArray(values.ingredients),
      // Se as notas estiverem vazias, '' || undefined → undefined,
      // ou seja, a receita fica "sem notas" (em vez de notas vazias).
      notes: values.notes.trim() || undefined,
    }

    // ── FEATURE 3: CONSTRUIR UM LADO DA UNIÃO ──────────────────
    // Consoante o `kind`, construímos uma receita Bimby OU tradicional.
    // Em cada ramo, o TS verifica se `kind` e `steps` batem certo:
    // experimenta, no ramo 'bimby', trocar os steps por
    // `linesToArray(values.traditionalSteps)` e lê o erro.
    const newRecipe: NewRecipe =
      values.kind === 'bimby'
        ? { ...common, kind: 'bimby', steps: values.bimbySteps.map(toBimbyStep) }
        : { ...common, kind: 'traditional', steps: linesToArray(values.traditionalSteps) }

    onSubmit(newRecipe) // entrega a receita ao App
    setValues(emptyValues) // limpa o formulário
  }

  const inputClass =
    'w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 focus:border-emerald-500 focus:outline-none'
  const labelClass = 'mb-1 block text-sm font-medium text-stone-700'

  return (
    <form onSubmit={handleSubmit} className="mb-10 space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-stone-900">{isEditing ? 'Editar receita' : 'Nova receita'}</h2>

      <div>
        <label className={labelClass} htmlFor="title">Título</label>
        <input
          id="title"
          required
          className={inputClass}
          value={values.title}
          // Função escrita diretamente no JSX: passa o rato por cima do
          // `event` e vê que o TS já sabe que é ChangeEvent<HTMLInputElement>.
          onChange={(event) => update({ title: event.target.value })}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="description">Descrição</label>
        <input
          id="description"
          required
          className={inputClass}
          value={values.description}
          onChange={(event) => update({ description: event.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="prepTime">Tempo (min)</label>
          <input
            id="prepTime"
            type="number"
            min={1}
            required
            className={inputClass}
            value={values.prepTimeMinutes}
            // Mesmo com type="number", event.target.value é string!
            onChange={(event) => update({ prepTimeMinutes: event.target.value })}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="servings">Pessoas</label>
          <input
            id="servings"
            type="number"
            min={1}
            required
            className={inputClass}
            value={values.servings}
            onChange={(event) => update({ servings: event.target.value })}
          />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="ingredients">Ingredientes (um por linha)</label>
        <textarea
          id="ingredients"
          required
          rows={4}
          className={inputClass}
          value={values.ingredients}
          // Aqui o evento é ChangeEvent<HTMLTextAreaElement> (passa o rato por cima)
          onChange={(event) => update({ ingredients: event.target.value })}
        />
      </div>

      {/* ── FEATURE 3: ESCOLHER O TIPO DE RECEITA ──────────────
          Cada radio põe no estado um valor LITERAL ('bimby' ou
          'traditional'). Experimenta mudar um deles para 'bimbi':
          o TS não deixa, porque `kind` é do tipo RecipeKind. */}
      <fieldset>
        <legend className={labelClass}>Tipo de receita</legend>
        <div className="flex gap-6 text-sm text-stone-700">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="kind"
              checked={values.kind === 'bimby'}
              onChange={() => update({ kind: 'bimby' })}
            />
            Bimby
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="kind"
              checked={values.kind === 'traditional'}
              onChange={() => update({ kind: 'traditional' })}
            />
            Tradicional
          </label>
        </div>
      </fieldset>

      <div>
        {values.kind === 'bimby' ? (
          <>
            <p className={labelClass}>Passos</p>
            {/* O BimbyStepsField recebe os passos e uma função para os
                atualizar. O tipo de `steps` que ele nos devolve é
                BimbyStepFormValues[], o mesmo que o nosso estado guarda. */}
            <BimbyStepsField
              steps={values.bimbySteps}
              onChange={(bimbySteps) => update({ bimbySteps })}
            />
          </>
        ) : (
          <>
            <label className={labelClass} htmlFor="steps">Passos (um por linha)</label>
            <textarea
              id="steps"
              required
              rows={4}
              className={inputClass}
              value={values.traditionalSteps}
              onChange={(event) => update({ traditionalSteps: event.target.value })}
            />
          </>
        )}
      </div>

      <div>
        <label className={labelClass} htmlFor="notes">Notas (opcional)</label>
        <textarea
          id="notes"
          rows={2}
          className={inputClass}
          value={values.notes}
          onChange={handleNotesChange}
        />
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700"
        >
          {isEditing ? 'Guardar alterações' : 'Adicionar receita'}
        </button>
        {isEditing && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-stone-300 px-4 py-2 font-medium text-stone-700 hover:bg-stone-100"
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}
