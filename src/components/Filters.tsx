import { accessibilityFeatures } from "../utils/places";
import { ExploreIcon } from "./ExploreIcon";
interface FiltersProps {
  activeFilters: string[];
  setActiveFilters: (filters: string[]) => void;
}
export function Filters({ activeFilters, setActiveFilters }: FiltersProps) {
  return (
    <fieldset className="explore-filters">
      <legend>
        <ExploreIcon name="filter" />
        Quais recursos você procura?
      </legend>
      <p id="filter-guidance">
        Selecione os recursos que deseja encontrar no mesmo estabelecimento.
      </p>
      <div className="filter-options">
        {accessibilityFeatures.map((feature) => (
          <label
            key={feature}
            className={`filter-chip ${activeFilters.includes(feature) ? "is-active" : ""}`}
          >
            <input
              className="sr-only"
              type="checkbox"
              aria-describedby="filter-guidance"
              checked={activeFilters.includes(feature)}
              onChange={(e) =>
                setActiveFilters(
                  e.target.checked
                    ? [...activeFilters, feature]
                    : activeFilters.filter((item) => item !== feature),
                )
              }
            />
            <span className="filter-chip-mark" aria-hidden="true">
              {activeFilters.includes(feature) ? "✓" : "+"}
            </span>
            {feature}
          </label>
        ))}
        {activeFilters.length > 0 && (
          <button
            type="button"
            className="clear-filters"
            onClick={() => setActiveFilters([])}
          >
            Limpar filtros
          </button>
        )}
      </div>
    </fieldset>
  );
}

