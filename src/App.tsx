import { useEffect, useState } from 'react'
import { RecipeFilterBar } from './components/RecipeFilterBar'
import { RecipeForm } from './components/RecipeForm'
import { RecipeList } from './components/RecipeList'
import { applyFilters, defaultFilters, type RecipeFilters } from './filters/recipeFilters'
import { loadRecipes, saveRecipes } from './storage/recipeStorage'
import type { NewRecipe, Recipe } from './types/recipe'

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

  // ── FEATURE 5: A RECEITA QUE ESTÁ A SER EDITADA ─────────────
  // `Recipe | null`: ou estamos a editar uma receita, ou não (null).
  //
  // Aqui o `<Recipe | null>` é OBRIGATÓRIO. Sem ele, `useState(null)`
  // faria o TS inferir o tipo `null`, e nunca mais poderíamos lá pôr
  // uma receita. É o mesmo problema do `useState([])` → `never[]`
  // da feature 2: o valor inicial não chega para o TS adivinhar.
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null)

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
    // Narrowing de null: depois do `if (editingRecipe)`, o TS sabe que
    // não é null, por isso deixa-nos ler `editingRecipe.id`.
    if (editingRecipe) {
      const updated: Recipe = { ...newRecipe, id: editingRecipe.id }
      // Forma com função do setRecipes (o `(prevState: S) => S` do
      // SetStateAction, como prometido na feature 4).
      setRecipes((prev) => prev.map((recipe) => (recipe.id === updated.id ? updated : recipe)))
      setEditingRecipe(null)
      return
    }

    // Aqui é o único sítio onde um NewRecipe "ganha" um id NOVO.
    // "dá-me uma receita sem id, eu transformo-a numa receita com id".
    const recipe: Recipe = { ...newRecipe, id: crypto.randomUUID() }
    setRecipes((prev) => [recipe, ...prev])
  }

  // Estas duas têm de encaixar em RecipeCardProps['onEdit'] e ['onDelete']:
  //   (recipe: Recipe) => void
  function handleEdit(recipe: Recipe) {
    setEditingRecipe(recipe)
    window.scrollTo({ top: 0, behavior: 'smooth' }) // o formulário está no topo
  }

  function handleDelete(recipe: Recipe) {
    if (!window.confirm(`Apagar "${recipe.title}"?`)) return

    setRecipes((prev) => prev.filter((r) => r.id !== recipe.id))

    // `?.` (optional chaining): "se editingRecipe for null, não tentes
    // ler o .id; o resultado é simplesmente undefined". Sem o `?.`, o TS
    // dava erro: editingRecipe pode ser null.
    if (editingRecipe?.id === recipe.id) {
      setEditingRecipe(null)
    }
  }

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-8 text-3xl font-bold text-stone-900">As minhas receitas</h1>
        {/* `key`: quando a receita a editar muda, o React cria um formulário
            NOVO (com os valores dessa receita), em vez de reaproveitar o
            antigo. Isto é React, não TypeScript. `?.` e `??` outra vez:
            "o id da receita a editar, ou 'new' se não houver nenhuma". */}
        <RecipeForm
          key={editingRecipe?.id ?? 'new'}
          recipeToEdit={editingRecipe}
          onSubmit={handleSubmit}
          onCancel={() => setEditingRecipe(null)}
        />
        <RecipeFilterBar
          filters={filters}
          onChange={(changes) => setFilters((prev) => ({ ...prev, ...changes }))}
        />
        {recipes.length > 0 && visibleRecipes.length === 0 ? (
          <p className="text-stone-500">Nenhuma receita corresponde aos filtros.</p>
        ) : (
          <RecipeList recipes={visibleRecipes} onEdit={handleEdit} onDelete={handleDelete} />
        )}
      </div>
    </main>
  )
}

export default App
