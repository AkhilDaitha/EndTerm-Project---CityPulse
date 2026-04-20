import "./SearchBar.css";

const sortOptions = [
  { value: "date-asc", label: "Date (Soonest)" },
  { value: "date-desc", label: "Date (Latest)" },
  { value: "popularity", label: "Popularity" },
];

function SearchBar({ searchQuery, onSearchChange, sortBy, onSortChange }) {
  return (
    <div className="search-bar">
      <div className="search-input-wrap">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          className="search-input"
          placeholder="Search events, places, restaurants..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {searchQuery && (
          <button className="search-clear" onClick={() => onSearchChange("")}>
            ✕
          </button>
        )}
      </div>

      <select
        className="sort-select"
        value={sortBy}
        onChange={(e) => onSortChange(e.target.value)}
      >
        <option value="">Sort by...</option>
        {sortOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default SearchBar;
