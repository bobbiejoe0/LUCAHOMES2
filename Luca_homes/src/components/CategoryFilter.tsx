import { Home, Building2, Hotel, TreePine, Waves, Mountain, Palmtree, Castle } from 'lucide-react';

const categories = [
  { id: 'all', name: 'All', icon: Home },
  { id: 'apartment', name: 'Apartments', icon: Building2 },
  { id: 'house', name: 'Houses', icon: Hotel },
  { id: 'cabin', name: 'Cabins', icon: TreePine },
  { id: 'beachfront', name: 'Beachfront', icon: Waves },
  { id: 'mountain', name: 'Mountains', icon: Mountain },
  { id: 'tropical', name: 'Tropical', icon: Palmtree },
  { id: 'castle', name: 'Castles', icon: Castle },
];

type CategoryFilterProps = {
  selected: string;
  onSelect: (category: string) => void;
};

export default function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  return (
    <div className="border-b border-gray-200 bg-white sticky top-20 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8 py-4 overflow-x-auto hide-scrollbar">
          {categories.map((category) => {
            const Icon = category.icon;
            const isSelected = selected === category.id;

            return (
              <button
                key={category.id}
                onClick={() => onSelect(category.id)}
                className={`flex flex-col items-center gap-2 pb-2 border-b-2 transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'border-gray-900 text-gray-900'
                    : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
                }`}
              >
                <Icon className="w-6 h-6" />
                <span className="text-xs font-medium">{category.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
