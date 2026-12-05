 // ═════════════════════════════════════════════════════════════
// FEATURE 9: never, "isto nunca acontece"
//
// `never` é o tipo que não aceita NENHUM valor. É o que sobra de uma union
// depois de já termos tratado todas as opções, uma a uma.
//
// Como o parâmetro é `never`, só se pode chamar esta função num sítio onde
// já não sobra nada. Se te esqueceres de uma opção, ela ainda lá está, não
// cabe em `never`, e o TS dá erro com o nome dela.
//
// O tipo de RETORNO também é never: "esta função nunca chega a devolver
// nada", porque acaba sempre num erro. O `throw` é só uma rede de
// segurança, para o caso de chegarem dados errados quando a app corre.
//
// Vive em utils/ porque não sabe nada de receitas, e já é usada em dois
// sítios: no recipesReducer e no formatSpeed do RecipeCard.
// ═════════════════════════════════════════════════════════════
export function assertNever(value: never): never {
  throw new Error(`Caso não tratado: ${JSON.stringify(value)}`)
}
