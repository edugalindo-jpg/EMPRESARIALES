import React from 'react';

export default function CategoryFilter({ categories, selected, onSelect }) {
  return (
    <div className="filters">
      <button
        type="button"
        className={selected === '' ? 'active' : ''}
        onClick={() => onSelect('')}
      >
        Todas
      </button>
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          className={String(selected) === String(category.id) ? 'active' : ''}
          onClick={() => onSelect(category.id)}
        >
          {category.name}
        </button>
      ))}
    </div>
  );
}
