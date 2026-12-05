import { useEffect, useReducer, type Dispatch } from "react";
import { recipes as exampleRecipes } from "../data/recipes";
import { recipesReducer, type RecipesAction } from "../state/recipesReducer";
import { parseRecipes } from "../storage/recipeStorage";
import type { Recipe } from "../types/recipe";
import { readStorage } from "./useLocalStorage";

const STORAGE_KEY = "recipes";

// ═════════════════════════════════════════════════════════════
// FEATURE 9: AS RECEITAS, COM useReducer
//
// Compara os dois tipos de retorno:
//   useLocalStorage → [T, Dispatch<SetStateAction<T>>]
//                     "dá-me o valor NOVO (ou uma função que o calcule)"
//   useRecipes      → [Recipe[], Dispatch<RecipesAction>]
//                     "diz-me O QUE ACONTECEU"
//
// `Dispatch<A>` é só `(value: A) => void`: uma função que recebe um A.
// É o mesmo Dispatch de sempre. Muda o que se lhe pode entregar.
//
// Este hook não é genérico: só serve para receitas, por isso não há nenhum
// tipo a deixar em aberto.
// ═════════════════════════════════════════════════════════════
export function useRecipes(): [Recipe[], Dispatch<RecipesAction>] {
  // Os três argumentos do useReducer:
  //   1. o reducer, que calcula a lista nova;
  //   2. um valor de partida;
  //   3. uma função que recebe esse valor e devolve o estado inicial. É a
  //      inicialização preguiçosa do useState, só que noutro argumento.

  // No 3.º argumento lemos o localStorage, só na primeira renderização.
  // Se não houver nada, ou os dados forem inválidos, usamos as receitas de
  // exemplo (o `examples` é o exampleRecipes do 2.º argumento).
  // O parseRecipes valida os dados e deita fora as receitas estragadas.
  const [recipes, dispatch] = useReducer(
    recipesReducer,
    exampleRecipes,
    (examples) => readStorage(STORAGE_KEY, examples, parseRecipes),
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
  }, [recipes]);

  return [recipes, dispatch];
}
