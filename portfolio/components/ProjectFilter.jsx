"use client";

export default function ProjectFilter({
  categories,
  activeCategory,
  onSelect,
  counts,
}) {
  return (
    <div
      className="d-flex flex-wrap gap-2 mb-5"
      role="tablist"
      aria-label="Filter projects by category"
    >
      {categories.map((category) => {
        const isActive = activeCategory === category;
        const count = counts[category] ?? 0;
        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(category)}
            className={`filter-pill ${isActive ? "active" : ""}`}
          >
            <span>{category}</span>
            <span className="filter-pill-count">{count}</span>
          </button>
        );
      })}
    </div>
  );
}
