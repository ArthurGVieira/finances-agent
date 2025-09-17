import React, { ReactNode, useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

interface CollapsibleSectionProps {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}

const CollapsibleSection = ({ title, icon, children, defaultOpen = true }: CollapsibleSectionProps) => {
  const [isOpen, setIsOpen] = useState<boolean>(defaultOpen);
  const isMobile = useIsMobile();

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-md hover:shadow-lg transition-all p-4 sm:p-5 mb-6 sm:mb-8">
      <div 
        className="flex items-center gap-2 cursor-pointer" 
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className={`p-2 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-500 ${isMobile ? 'text-sm' : ''}`}>
          {icon}
        </div>
        <h2 className={`font-semibold ${isMobile ? 'text-lg' : 'text-xl'}`}>{title}</h2>
        <div className="ml-auto">
          <div className={`transition-transform duration-300 ${isOpen ? 'rotate-0' : '-rotate-90'}`}>
            <ChevronDown className={`${isMobile ? 'h-4 w-4' : 'h-5 w-5'} text-gray-500`} strokeWidth={1.5} />
          </div>
        </div>
      </div>

      <div 
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        {isMobile ? (
          <div className="pt-4 pb-1 px-1">
            <div className="max-h-[70vh] overflow-y-auto scrollbar-hide rounded-lg">
              {children}
            </div>
          </div>
        ) : (
          <div className="pt-4">
            {children}
          </div>
        )}
      </div>
    </div>
  );
};

export default CollapsibleSection; 