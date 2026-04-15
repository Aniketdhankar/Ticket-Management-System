import './ChatbotCategoryPicker.css';

const ChatbotCategoryPicker = ({ categories, onSelectCategory }) => {
  return (
    <div className="category-picker">
      <p className="picker-label">Select your issue type:</p>
      <div className="category-buttons">
        {categories && categories.length > 0 ? (
          categories.map(category => (
            <button
              key={category.categoryId}
              className="btn-category"
              onClick={() => onSelectCategory(category.categoryId)}
            >
              <span className="category-name">{category.name}</span>
              {category.description && (
                <span className="category-desc">{category.description}</span>
              )}
            </button>
          ))
        ) : (
          <p className="no-categories">No categories available</p>
        )}
      </div>
    </div>
  );
};

export default ChatbotCategoryPicker;
