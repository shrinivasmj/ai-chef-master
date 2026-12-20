import ReactMarkdown from "react-markdown"

export default function ClaudeRecipe({ recipe }) {
  return (
    <section className="dashboard-panel dashboard-recipe" aria-label="Generated recipe" aria-live="polite">
      <div className="dashboard-recipe-header">
        <div>
          <span className="dashboard-overline">YOUR PERSONALIZED RECIPE</span>
          <p>Made around the ingredients you have on hand.</p>
        </div>
        <span className="dashboard-recipe-badge"><span aria-hidden="true">✦</span> AI generated</span>
      </div>
      <div className="recipe-content">
        <ReactMarkdown>{recipe}</ReactMarkdown>
      </div>
    </section>
  )
}