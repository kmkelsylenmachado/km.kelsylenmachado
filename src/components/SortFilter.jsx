import React from 'react';
import DrawerSelect from './DrawerSelect';

const sortOptions = [
  { value: 'recentes', label: 'Mais recentes' },
  { value: 'antigos', label: 'Mais antigos' },
  { value: 'menor-valor', label: 'Menor valor' },
  { value: 'maior-valor', label: 'Maior valor' },
  { value: 'alfabetica', label: 'Ordem alfabética' },
];

export default function SortFilter({ value, onChange }) {
  return (
    <div className="flex justify-center mb-10">
      <DrawerSelect
        value={value}
        onChange={onChange}
        options={sortOptions}
      />
    </div>
  );
}

export function sortItems(items, sortValue) {
  const sorted = [...items];
  switch (sortValue) {
    case 'recentes':
      return sorted.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    case 'antigos':
      return sorted.sort((a, b) => new Date(a.created_date) - new Date(b.created_date));
    case 'menor-valor':
      return sorted.sort((a, b) => (a.price || 0) - (b.price || 0));
    case 'maior-valor':
      return sorted.sort((a, b) => (b.price || 0) - (a.price || 0));
    case 'alfabetica':
      return sorted.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    default:
      return sorted;
  }
}