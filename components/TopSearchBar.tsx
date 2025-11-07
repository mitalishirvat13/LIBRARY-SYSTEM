import React, { useState, useRef, useEffect } from 'react';
import SearchIcon from './icons/SearchIcon';
import AdminIcon from './icons/AdminIcon';

const CloseIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      {...props}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  );

interface TopSearchBarProps {
  searchQuery: string;
  onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onAdminClick: () => void;
}

const TopSearchBar: React.FC<TopSearchBarProps> = ({ searchQuery, onSearchChange, onAdminClick }) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isSearchOpen]);

  const handleCloseSearch = () => {
    if (searchQuery) {
        onSearchChange({ target: { value: '' } } as React.ChangeEvent<HTMLInputElement>);
    }
    setIsSearchOpen(false);
  };

  return (
    <div className="flex items-center justify-between p-4 h-16 relative">
      {/* Logo - visible when search is closed */}
      <div className={`transition-opacity duration-300 ${isSearchOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
          Digital <span className="text-[#D1AC62]">Library</span>
        </h1>
      </div>

      {/* Search Input - visible when search is open */}
      <div className={`absolute top-0 left-0 w-full h-full flex items-center px-4 transition-opacity duration-300 bg-[#F8F8F8] ${isSearchOpen ? 'opacity-100 z-20' : 'opacity-0 pointer-events-none'}`}>
        <div className="w-full relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <SearchIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
                ref={inputRef}
                type="text"
                placeholder="Search for books..."
                value={searchQuery}
                onChange={onSearchChange}
                className="w-full bg-[#EBEBEB] text-gray-700 rounded-full py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-[#D1AC62]"
            />
        </div>
        <button onClick={handleCloseSearch} className="ml-2 p-2 rounded-full hover:bg-gray-200 flex-shrink-0">
          <CloseIcon className="w-6 h-6 text-gray-600" />
        </button>
      </div>
      
      {/* Right side icons - visible when search is closed */}
      <div className={`flex items-center gap-2 transition-opacity duration-300 ${isSearchOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <button onClick={() => setIsSearchOpen(true)} className="p-2 rounded-full hover:bg-gray-200">
            <SearchIcon className="h-6 w-6 text-gray-600" />
        </button>
        <button onClick={onAdminClick} className="p-2 rounded-full hover:bg-gray-200" aria-label="Admin Login">
            <AdminIcon className="h-6 w-6 text-gray-600" />
        </button>
        <div className="flex-shrink-0">
          <img
            src="https://picsum.photos/seed/avatar/50/50"
            alt="Profile"
            className="w-10 h-10 rounded-full border-2 border-gray-300"
          />
        </div>
      </div>
    </div>
  );
};

export default TopSearchBar;
