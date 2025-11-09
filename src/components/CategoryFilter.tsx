import { FaLayerGroup, FaCarSide, FaBuilding, FaShip, FaUmbrellaBeach, FaHammer, FaCouch } from 'react-icons/fa';

const categories = [
  { id: 'all', name: 'All', icon: FaLayerGroup },
  { id: 'Car', name: 'Car', icon: FaCarSide },
  { id: 'Apartment', name: 'Apartment', icon: FaBuilding },
  { id: 'Boat', name: 'Boat', icon: FaShip },
  { id: 'Beach House', name: 'Beach House', icon: FaUmbrellaBeach },
  { id: 'Building & Selling', name: 'Building & Selling', icon: FaHammer },
  { id: 'Furniture', name: 'Furniture', icon: FaCouch },
];

type CategoryFilterProps = {
  selected: string;
  onSelect: (category: string) => void;
};

export default function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  return (
-    <div className="border-b border-gray-200 bg-white sticky top-20 z-40">
+    <div className="bg-gradient-to-r from-orange-50 to-blue-50 sticky top-20 z-40 border-b border-orange-100">
      <div className="max-w-[1760px] mx-auto px-3 sm:px-4 md:px-6 lg:px-8 xl:px-12">
-        <div className="flex items-center gap-6 sm:gap-8 py-3 sm:py-4 overflow-x-auto scrollbar-hide">
+        <div className="flex items-center gap-3 sm:gap-4 py-3 sm:py-4 overflow-x-auto scrollbar-hide">
          {categories.map((category) => {
            const Icon = category.icon;
            const isSelected = selected === category.id;

            return (
              <button
                key={category.id}
                onClick={() => onSelect(category.id)}
-                className={`flex flex-col items-center gap-2 pb-2 border-b-2 transition-colors whitespace-nowrap ${
-                  isSelected
-                    ? 'border-orange-500 text-orange-600'
-                    : 'border-transparent text-gray-500 hover:text-orange-600 hover:border-orange-300'
-                }`}
+                className={`flex items-center gap-2 px-3 py-2 rounded-full transition-colors whitespace-nowrap shadow-sm ${
+                  isSelected
+                    ? 'bg-gradient-to-r from-orange-500 to-blue-600 text-white'
+                    : 'bg-white text-gray-700 border border-orange-200 hover:border-orange-300 hover:text-orange-700'
+                }`}
              >
-                <Icon size={22} className="text-current" />
-                <span className="text-xs font-medium">{category.name}</span>
+                <Icon size={18} className="text-current" />
+                <span className="text-xs sm:text-sm font-semibold">{category.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}