import React from 'react';
import { ICON_NAMES, getLucideIconByName } from './IconRegistry';

type IconPickerProps = {
  value: string | null;
  onChange: (icon: string | null) => void;
  iconNames?: string[];
};

const IconPicker: React.FC<IconPickerProps> = ({ value, onChange, iconNames }) => {
  const names = iconNames && iconNames.length > 0 ? iconNames : ICON_NAMES;
  return (
    <div className="border rounded-md bg-white dark:bg-gray-800">
      <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 xl:grid-cols-14 gap-3 max-h-[40vh] sm:max-h-[60vh] overflow-y-auto p-3">
        {names.map((name) => {
          const Icon = getLucideIconByName(name);
          const isActive = value === name;
          return (
            <button
              key={name}
              type="button"
              onClick={() => onChange(name)}
              className={`
                flex items-center justify-center h-10 rounded-md border transition-colors
                ${isActive ? 'border-primary bg-primary/10 text-primary' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'}
              `}
              title={name}
            >
              <Icon className="w-5 h-5" />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default IconPicker;


