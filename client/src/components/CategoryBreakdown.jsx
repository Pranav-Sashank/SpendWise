function CategoryBreakdown({ data }) {
  const entries = Object.entries(data);

  if (entries.length === 0) {
    return <div className="empty-state">No spending recorded yet.</div>;
  }

  const sortedEntries = [...entries].sort(
    ([, amountA], [, amountB]) => amountB - amountA,
  );

  const maxAmount = Math.max(...sortedEntries.map(([, amount]) => amount));

  return (
    <div className="category-list">
      {sortedEntries.map(([category, amount]) => {
        const percentage = maxAmount > 0 ? (amount / maxAmount) * 100 : 0;

        return (
          <div className="category-item" key={category}>
            <div className="category-row">
              <span>{category}</span>

              <strong>₹{Number(amount).toLocaleString("en-IN")}</strong>
            </div>

            <div className="category-bar">
              <div
                className="category-bar-fill"
                style={{
                  width: `${percentage}%`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default CategoryBreakdown;
