import { Compass, Image, PlayCircle, Newspaper, MapPin } from 'lucide-react';

export const SEARCH_CATEGORIES = [
  { id: 'All', label: 'All', Icon: Compass },
  { id: 'Images', label: 'Images', Icon: Image },
  { id: 'Videos', label: 'Videos', Icon: PlayCircle },
  { id: 'News', label: 'News', Icon: Newspaper },
  { id: 'Places', label: 'Places', Icon: MapPin },
];

/**
 * Filter chips for switching search categories (All, Images, Videos, News, Places).
 */
export default function CategoryChips({
  activeCategory,
  onSelectCategory,
  align = 'center',
}) {
  return (
    <div
      role="group"
      aria-label="Search categories"
      className={`flex flex-wrap items-center gap-gutter-sm ${
        align === 'start' ? 'justify-start' : 'justify-center'
      }`}
    >
      {SEARCH_CATEGORIES.map(({ id, label, Icon }) => {
        const isSelected = activeCategory === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelectCategory(id)}
            className={
              isSelected
                ? 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full border border-light-primary bg-light-primary-container text-light-on-primary-container font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change'
                : 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface-variant font-label text-label-md hover:bg-light-surface-container-low hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change'
            }
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
