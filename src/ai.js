export async function getRecipeFromApi(ingredients) {
  const response = await fetch("/api/recipe", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ingredients }),
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.error || "Recipe generation failed.")
  }

  if (typeof result.recipe !== "string" || !result.recipe.trim()) {
    throw new Error("The recipe service returned an empty recipe.")
  }

  return result.recipe
}
