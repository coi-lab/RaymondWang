import React from 'react';
import { suitFor } from './suits';

// Categories as piles of cards. A pile is as thick as the number of projects in it.
export default function CategoryPiles({ categories, selected, onSelect }) {
  return (
    <div className="piles" role="group" aria-label="Project categories">
      {categories.map(({ name, count }) => {
        const Suit = suitFor(name);
        return (
          <button type="button" className="pile" key={name} aria-pressed={selected === name} onClick={() => onSelect(name)}>
            <span className="pile-cards" aria-hidden="true">
              {Array.from({ length: count }, (_, index) => (
                <span className="pile-card" key={index} style={{ '--depth': count - 1 - index }}>
                  {index === count - 1 && <Suit size={30} strokeWidth={1.6} />}
                </span>
              ))}
            </span>
            <span className="pile-name">{name}</span>
            <span className="pile-count">{count}</span>
          </button>
        );
      })}
    </div>
  );
}
