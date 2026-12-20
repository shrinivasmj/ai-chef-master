import React from "react"
import IngredientsList from "./ingredientsList.jsx"
import ClaudeRecipe from "./claudeRecipe.jsx"
import RecipeChat from "./RecipeChat.jsx"
import { getRecipeFromApi } from "../ai.js"


export default function Main(){
   
  const [ingredients, setIngredients] = React.useState([])
  const [recipe, setRecipe] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState("")
  const recipeSection = React.useRef(null)

  React.useEffect(() => {
    if (!recipe || !recipeSection.current) return undefined

    const recipeElement = recipeSection.current
    const animationFrame = window.requestAnimationFrame(() => {
      const header = document.querySelector(".dashboard-header")
      const headerHeight = header?.getBoundingClientRect().height ?? 0
      const top =
        window.scrollY +
        recipeElement.getBoundingClientRect().top -
        headerHeight -
        20

      window.scrollTo({ top, behavior: "smooth" })
    })

    return () => window.cancelAnimationFrame(animationFrame)
  }, [recipe])

  async function getRecipe() {
    setIsLoading(true)
    setError("")
    try {
      const recipeMarkdown = await getRecipeFromApi(ingredients)
      setRecipe(recipeMarkdown)
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to generate a recipe. Please try again.",
      )
    } finally {
      setIsLoading(false)
    }
  }

  function addIngredient(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const ingredientValue = formData.get("ingredient")
    if (typeof ingredientValue !== "string") return

    const newIngredient = ingredientValue.trim()

    if (!newIngredient) return

    setIngredients((previousIngredients) => [...previousIngredients, newIngredient])
    setRecipe("")
    setError("")
    event.currentTarget.reset()
  }

  return (
    <main className="dashboard-main">
      <div className="dashboard-shell">
        <section className="dashboard-intro">
          <p className="dashboard-eyebrow"><span /> Your personal cooking studio</p>
          <h1>Make something <em>delicious.</em></h1>
          <p>Tell us what’s in your kitchen. We’ll find a recipe idea and guide you through every step.</p>
        </section>

        <div className="dashboard-content-grid">
          <section className="dashboard-panel dashboard-ingredient-panel" aria-labelledby="ingredient-panel-title">
            <div className="dashboard-panel-heading">
              <div>
                <span className="dashboard-overline">START WITH WHAT YOU HAVE</span>
                <h2 id="ingredient-panel-title">Your ingredients</h2>
              </div>
              <span className="dashboard-count"><span />{ingredients.length} added</span>
            </div>

            <form onSubmit={addIngredient} className="add-ingredient-form">
              <label htmlFor="ingredient-input">Add an ingredient</label>
              <div className="dashboard-input-row">
                <input
                  id="ingredient-input"
                  type="text"
                  placeholder="e.g. ripe tomatoes"
                  name="ingredient"
                  required
                  disabled={isLoading}
                />
                <button type="submit" disabled={isLoading}>
                  <span aria-hidden="true">+</span> Add ingredient
                </button>
              </div>
            </form>

            {ingredients.length > 0 ? (
              <IngredientsList
                ingredients={ingredients}
                getRecipe={getRecipe}
                isLoading={isLoading}
              />
            ) : (
              <div className="dashboard-empty-state">
                <span className="dashboard-empty-mark" aria-hidden="true">01</span>
                <div>
                  <h3>Your list starts here</h3>
                  <p>Add the ingredients you already have. You’ll need at least four to get a recipe.</p>
                </div>
              </div>
            )}

            {error && <p className="dashboard-error" role="alert">{error}</p>}
            {isLoading && (
              <div className="dashboard-loading" role="status">
                <span className="dashboard-spinner" aria-hidden="true" />
                <span><strong>Finding your recipe</strong><small>Our AI chef is putting your ingredients together.</small></span>
              </div>
            )}
          </section>

          <aside className="dashboard-side-panel">
            <p className="dashboard-overline">A SIMPLE WAY TO START</p>
            <h2>Good meals begin with what’s on hand.</h2>
            <ol className="dashboard-guide-list">
              <li><span>01</span><div><strong>Share what you have</strong><small>Add ingredients from your kitchen.</small></div></li>
              <li><span>02</span><div><strong>Get inspired</strong><small>Receive a recipe made for your list.</small></div></li>
              <li><span>03</span><div><strong>Enjoy the process</strong><small>Cook along with clear instructions.</small></div></li>
            </ol>
            <div className="dashboard-minimum-note">
              <span className="dashboard-minimum-icon" aria-hidden="true">4</span>
              <span><strong>A small starting point</strong><small>Add at least four ingredients to unlock recipe ideas.</small></span>
            </div>
          </aside>
        </div>

        {recipe && (
          <div className="dashboard-recipe-layout" ref={recipeSection}>
            <ClaudeRecipe recipe={recipe} />
            <RecipeChat recipe={recipe} />
          </div>
        )}
      </div>
    </main>
  )
}