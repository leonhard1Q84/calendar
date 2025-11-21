import React from 'react';
import { Search, RotateCcw } from 'lucide-react';

interface FilterBarProps {
  onSearch: () => void;
  onReset: () => void;
}

const FilterBar: React.FC<FilterBarProps> = ({ onSearch, onReset }) => {
  return (
    <div className="bg-white p-4 border-b border-gray-200 shadow-sm">
      <div className="mb-4 font-semibold text-gray-700 text-lg">Filter Conditions</div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 items-end">
        {/* Store Selection */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-600">Store</label>
          <select className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="">All Stores</option>
            <option value="store1">Asakusa Bridge</option>
            <option value="store2">Shinjuku</option>
          </select>
        </div>

        {/* Car Group */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-600">Vehicle Group</label>
          <select className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="">All Groups</option>
            <option value="A">Group A</option>
            <option value="B">Group B</option>
          </select>
        </div>

        {/* SIPP Code */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-600">SIPP Code</label>
          <select className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="">All SIPP</option>
            <option value="MBMN">MBMN</option>
            <option value="ECMR">ECMR</option>
          </select>
        </div>

        {/* Model Name */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-600">Model Name</label>
          <select className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="">All Models</option>
            <option value="i10">Hyundai i10</option>
            <option value="explorer">Ford Explorer</option>
          </select>
        </div>

        {/* Date Range (Mock input for visual fidelity) */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-600">Time Range</label>
          <div className="flex items-center gap-1">
            <input 
              type="date" 
              className="border border-gray-300 rounded px-2 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-gray-400">-</span>
            <input 
              type="date" 
              className="border border-gray-300 rounded px-2 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button 
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded text-gray-600 hover:bg-gray-50 transition-colors text-sm"
        >
          <RotateCcw size={16} />
          Reset
        </button>
        <button 
          onClick={onSearch}
          className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          <Search size={16} />
          Search
        </button>
      </div>
    </div>
  );
};

export default FilterBar;
