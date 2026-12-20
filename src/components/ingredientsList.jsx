export default function IngredientsList(props) {
  const ingredientsListItem = props.ingredients.map((ingredient, index) => (
    <li key={`${ingredient}-${index}`}>
      <span className="dashboard-ingredient-dot" aria-hidden="true" />
      <span>{ingredient}</span>
    </li>
  ))
  const progress = Math.min(props.ingredients.length, 4)

  return (
    <section className="dashboard-ingredients" aria-labelledby="ingredients-heading">
      <div className="dashboard-ingredients-heading">
        <div>
          <h3 id="ingredients-heading">Ingredients on hand</h3>
          <p>Everything you add can inspire your next meal.</p>
        </div>
        <span className="dashboard-ingredient-total">{props.ingredients.length} {props.ingredients.length === 1 ? "item" : "items"}</span>
      </div>
      <ul className="dashboard-ingredients-list" aria-live="polite">{ingredientsListItem}</ul>
      <div className="dashboard-progress">
        <div className="dashboard-progress-label">
          <span>{progress < 4 ? `Add ${4 - progress} more to unlock recipes` : "You’re ready to find a recipe"}</span>
          <span>{progress}/4</span>
        </div>
        <div
          className="dashboard-progress-track"
          role="progressbar"
          aria-label="Ingredients added toward the four ingredient minimum"
          aria-valuemin={0}
          aria-valuemax={4}
          aria-valuenow={progress}
        >
          <span style={{ width: `${(progress / 4) * 100}%` }} />
        </div>
      </div>
      {props.ingredients.length > 3 && (
        <div className="dashboard-recipe-prompt">
          <div>
            <h3>Ready for a recipe?</h3>
            <p>We’ll create a practical recipe using the ingredients you added.</p>
          </div>
          <button type="button" onClick={props.getRecipe} disabled={props.isLoading}>
            {props.isLoading ? "Generating..." : "Get a recipe"} <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </section>
  )
}