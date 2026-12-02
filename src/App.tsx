import { useEffect, useState } from 'react'
import { Modal } from './components/Modal'
import { RecipeCard } from './components/RecipeCard'
import { RecipeFilterBar } from './components/RecipeFilterBar'
import { RecipeForm } from './components/RecipeForm'
import { RecipeList } from './components/RecipeList'
import { applyFilters, defaultFilters, type RecipeFilters } from './filters/recipeFilters'
import { loadRecipes, saveRecipes } from './storage/recipeStorage'
import type { NewRecipe, Recipe } from './types/recipe'

// ═════════════════════════════════════════════════════════════
// FEATURE 6.1: O ESTADO DO MODAL É UMA UNIÃO DISCRIMINADA
//
// A primeira ideia seria ter vários estados soltos:
//   const [isFormOpen, setIsFormOpen] = useState(false)
//   const [isDetailsOpen, setIsDetailsOpen] = useState(false)
//   const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null)
//
// Mas isso permite combinações sem sentido: os dois modais abertos ao
// mesmo tempo, ou "a ver os detalhes" de uma receita que é null.
//
// Assim, o modal está SEMPRE numa destas quatro situações, e só existe
// `recipe` nas situações em que faz sentido haver uma. É a mesma técnica
// da Recipe (feature 3), mas o discriminante aqui chama-se `type`.
//
// Vive aqui, e não em types/, porque só o App precisa dele.
// ═════════════════════════════════════════════════════════════
type ModalState =
  | { type: 'closed' }
  | { type: 'create' }
  | { type: 'edit'; recipe: Recipe }
  | { type: 'details'; recipe: Recipe }

function App() {
  // ── NOVO NA FEATURE 2 ──────────────────────────────────────
  // As receitas passam a ser ESTADO (podem mudar: vamos adicionar).
  // `<Recipe[]>`: "este estado é sempre um array de receitas".
  // Agora o TS impede-te de fazer, por exemplo, setRecipes('olá').
  //
  // ── FEATURE 4 ──────────────────────────────────────────────
  // Repara: passamos `loadRecipes` (a FUNÇÃO), não `loadRecipes()`.
  // O useState aceita as duas coisas. O tipo do parâmetro é, de forma
  // simplificada, `T | (() => T)`: "um valor do tipo T, OU uma função
  // que devolve um T". Uma union, mais uma vez!
  // Com a função, o React só a chama na primeira renderização, em vez
  // de ler o localStorage sempre que o componente renderiza.
  // loadRecipes without "()" is called (lazy initialization)
  const [recipes, setRecipes] = useState<Recipe[]>(loadRecipes) 

  // Sempre que `recipes` muda, guardamos no localStorage.
  // `saveRecipes` só aceita Recipe[], por isso nunca guardamos lixo.
  useEffect(() => {
    saveRecipes(recipes)
  }, [recipes])

  // ── FEATURE 6.1 (substitui o `editingRecipe` da feature 5) ──
  // O `<ModalState>` é OBRIGATÓRIO. Sem ele, o TS inferia o tipo
  // `{ type: string }` a partir do valor inicial, e nunca mais
  // poderíamos lá pôr uma receita. É o mesmo problema do `useState([])`
  // → `never[]` da feature 2: o valor inicial não chega para adivinhar.
  const [modal, setModal] = useState<ModalState>({ type: 'closed' })

  function closeModal() {
    setModal({ type: 'closed' })
  }

  // ── FEATURE 6: FILTROS ─────────────────────────────────────
  const [filters, setFilters] = useState<RecipeFilters>(defaultFilters)

  // As receitas visíveis NÃO são estado: calculam-se a partir de `recipes`
  // e `filters`. É a mesma ideia de derivar tipos, agora com valores:
  // uma só fonte de verdade. O `recipes` continua completo, por isso
  // filtrar nunca apaga nada do localStorage.
  const visibleRecipes = applyFilters(recipes, filters)

  // Esta função tem de "encaixar" no tipo da prop `onSubmit` do formulário:
  //   (recipe: NewRecipe) => void
  // Se mudares o parâmetro para `(recipe: Recipe)`, o TS dá erro no
  // <RecipeForm onSubmit={...}>, porque o formulário não tem id para dar.
  function handleSubmit(newRecipe: NewRecipe) {
    // ── FEATURE 5: CRIAR OU ATUALIZAR? ───────────────────────
    // O formulário entrega sempre um NewRecipe (sem id). É aqui que
    // decidimos que id ele recebe:
    //   • a editar → o id da receita original (é a MESMA receita);
    //   • a criar  → um id novo.
    //
    // Narrowing: depois do `if (modal.type === 'edit')`, o TS sabe que
    // existe uma receita, por isso deixa-nos ler `modal.recipe.id`.
    // Experimenta ler `modal.recipe` fora do `if`.
    if (modal.type === 'edit') {
      const updated: Recipe = { ...newRecipe, id: modal.recipe.id }
      // Forma com função do setRecipes (o `(prevState: S) => S` do
      // SetStateAction, como prometido na feature 4).
      setRecipes((prev) => prev.map((recipe) => (recipe.id === updated.id ? updated : recipe)))
      closeModal()
      return
    }

    // Aqui é o único sítio onde um NewRecipe "ganha" um id NOVO.
    // "dá-me uma receita sem id, eu transformo-a numa receita com id".
    const recipe: Recipe = { ...newRecipe, id: crypto.randomUUID() }
    setRecipes((prev) => [recipe, ...prev])
    closeModal()
  }

  // Estas três têm de encaixar em RecipeRowProps['onOpen'], ['onEdit'] e ['onDelete']:
  //   (recipe: Recipe) => void
  function handleOpen(recipe: Recipe) {
    setModal({ type: 'details', recipe })
  }

  function handleEdit(recipe: Recipe) {
    setModal({ type: 'edit', recipe })
  }

  function handleDelete(recipe: Recipe) {
    if (!window.confirm(`Apagar "${recipe.title}"?`)) return

    setRecipes((prev) => prev.filter((r) => r.id !== recipe.id))
    closeModal() // podemos ter apagado a partir do modal de detalhes
  }

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-stone-900">As minhas receitas</h1>
          <button
            type="button"
            onClick={() => setModal({ type: 'create' })}
            className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700"
          >
            Nova receita
          </button>
        </header>
        <RecipeFilterBar
          filters={filters}
          onChange={(changes) => setFilters((prev) => ({ ...prev, ...changes }))}
        />
        {recipes.length > 0 && visibleRecipes.length === 0 ? (
          <p className="text-stone-500">Nenhuma receita corresponde aos filtros.</p>
        ) : (
          <RecipeList recipes={visibleRecipes} onOpen={handleOpen} onEdit={handleEdit} onDelete={handleDelete} />
        )}
      </div>

      {/* ── FEATURE 6.1 ──────────────────────────────────────────
          Cada `modal.type === '...'` faz narrowing: em 'edit' e 'details'
          podemos usar `modal.recipe`; em 'create' essa propriedade nem
          existe. Experimenta usá-la lá e lê o erro.

          Cada abertura cria um formulário novo, por isso já não precisamos
          da `key` que tínhamos no RecipeForm na feature 5. */}
      {modal.type === 'create' && (
        <Modal title="Nova receita" onClose={closeModal}>
          <RecipeForm recipeToEdit={null} onSubmit={handleSubmit} onCancel={closeModal} />
        </Modal>
      )}
      {modal.type === 'edit' && (
        <Modal title="Editar receita" onClose={closeModal}>
          <RecipeForm recipeToEdit={modal.recipe} onSubmit={handleSubmit} onCancel={closeModal} />
        </Modal>
      )}
      {modal.type === 'details' && (
        <Modal title={modal.recipe.title} onClose={closeModal}>
          <RecipeCard recipe={modal.recipe} onEdit={handleEdit} onDelete={handleDelete} />
        </Modal>
      )}
    </main>
  )
}

export default App
