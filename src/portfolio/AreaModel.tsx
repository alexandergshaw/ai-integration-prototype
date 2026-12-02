import { learningGoal } from '../../shared/evidence'

export function AreaModel() {
  return <div className="portfolio-model" role="img" aria-label={learningGoal}>
    {Array.from({ length: 100 }, (_, index) => {
      const column = index % 10 < 3
      const row = index < 40
      return <span key={index} data-shading={column && row ? 'overlap' : column ? 'columns' : row ? 'rows' : undefined} />
    })}
  </div>
}
