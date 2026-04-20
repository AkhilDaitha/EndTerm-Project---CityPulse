import "./CategoryFilter.css";

const categories = [
  { key: "all", label: "All", icon: "🔥" },
  { key: "event", label: "Events", icon: "🎉" },
  { key: "place", label: "Places", icon: "📍" },
  { key: "restaurant", label: "Restaurants", icon: "🍴" },
];

function CategoryFilter({ activeCategory, onCategoryChange }) {
  return (
    <div className="category-filter">
      {categories.map((cat) => (
        <button
          key={cat.key}
          className={`cat-btn ${activeCategory === cat.key ? "active" : ""}`}
          onClick={() => onCategoryChange(cat.key)}
        >
          <span className="cat-icon">{cat.icon}</span>
          <span>{cat.label}</span>
        </button>
      ))}
    </div>
  );
}

export default CategoryFilter;
