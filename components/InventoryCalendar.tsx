import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Download, ChevronDown, ChevronRight as ChevronRightIcon, Store, CarFront } from 'lucide-react';
import { VehicleGroup, ViewMode, DailyStats } from '../types';
import { fetchVehicleData } from '../services/mockDataService';
import { formatDate, getDatesInRange, getWeekStart, getMonthStart, getMonthEnd, getStatusColor } from '../utils';

const CELL_WIDTH = 100;

const InventoryCalendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [data, setData] = useState<VehicleGroup[]>([]);
  const [loading, setLoading] = useState(false);

  // Load Initial Data
  useEffect(() => {
    setLoading(true);
    // Simulate API delay
    setTimeout(() => {
      const fetchedData = fetchVehicleData(new Date(), 90);
      setData(fetchedData);
      setLoading(false);
    }, 500);
  }, []);

  // Navigation Logic
  const handleNavigate = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    } else {
      newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
    }
    setCurrentDate(newDate);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Calculate date columns based on view mode
  const dateColumns = useMemo(() => {
    if (viewMode === 'week') {
      const start = getWeekStart(currentDate);
      return getDatesInRange(start, 7);
    } else {
      const start = getMonthStart(currentDate);
      const end = getMonthEnd(currentDate);
      const days = (end.getTime() - start.getTime()) / (1000 * 3600 * 24) + 1;
      return getDatesInRange(start, Math.round(days));
    }
  }, [currentDate, viewMode]);

  // Toggle Group Expansion
  const toggleGroup = (groupId: string) => {
    setData(prev => prev.map(g => 
      g.id === groupId ? { ...g, isExpanded: !g.isExpanded } : g
    ));
  };

  // Render Helpers
  const getDayLabel = (date: Date) => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[date.getDay()];
  };

  const isWeekend = (date: Date) => {
    const d = date.getDay();
    return d === 0 || d === 6;
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return formatDate(date) === formatDate(today);
  };

  // Helper to get a "Current Total" for the left column (snapshot of today or average)
  // Per PRD: "Vehicle quantity is based on current moment"
  const getCurrentTotal = (inventory: Record<string, DailyStats>) => {
    const todayStr = formatDate(new Date());
    return inventory[todayStr]?.total || 0;
  };

  // Summary Calculation for Groups
  const getGroupSummary = (group: VehicleGroup, dateStr: string): DailyStats => {
    let total = 0;
    let booked = 0;
    let partial = 0;
    let avail = 0;

    group.models.forEach(m => {
      const stat = m.dailyInventory[dateStr];
      if (stat) {
        total += stat.total;
        booked += stat.booked;
        partial += stat.partialBooked;
        avail += stat.available;
      }
    });

    return { date: dateStr, total, booked, partialBooked: partial, available: avail };
  };

  // Get Total Fleet count for the entire group
  const getGroupTotalCount = (group: VehicleGroup): number => {
    const todayStr = formatDate(new Date());
    return group.models.reduce((sum, m) => sum + (m.dailyInventory[todayStr]?.total || 0), 0);
  };

  const exportData = () => {
    alert("Exporting displayed data to Excel...");
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50 gap-4">
        <div className="flex items-center gap-2">
          <button 
            onClick={handleToday}
            className="px-3 py-1.5 bg-white border border-gray-300 rounded text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm"
          >
            Today
          </button>
          <div className="flex items-center bg-white border border-gray-300 rounded shadow-sm">
            <button onClick={() => handleNavigate('prev')} className="p-1.5 hover:bg-gray-100 border-r border-gray-300">
              <ChevronLeft size={16} className="text-gray-600" />
            </button>
            <button onClick={() => handleNavigate('next')} className="p-1.5 hover:bg-gray-100">
              <ChevronRight size={16} className="text-gray-600" />
            </button>
          </div>
          <span className="text-sm font-medium text-gray-600 ml-2">
             {formatDate(dateColumns[0])} ~ {formatDate(dateColumns[dateColumns.length - 1])}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-gray-200 p-1 rounded text-xs font-medium">
            <button 
              onClick={() => setViewMode('week')}
              className={`px-4 py-1 rounded ${viewMode === 'week' ? 'bg-white shadow text-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
            >
              Week
            </button>
            <button 
              onClick={() => setViewMode('month')}
              className={`px-4 py-1 rounded ${viewMode === 'month' ? 'bg-white shadow text-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
            >
              Month
            </button>
          </div>
          <button onClick={exportData} className="text-gray-500 hover:text-blue-600 transition-colors" title="Export">
            <Download size={18} />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="px-4 py-2 flex gap-6 text-xs text-gray-500 border-b border-gray-200 items-center">
        <span className="font-semibold text-gray-700 mr-2">Status:</span>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-red-400 rounded-sm"></div>
          <span>Full (Avail ≤ 0)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-orange-300 rounded-sm"></div>
          <span>Busy (Avail &lt; 50%)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-green-300 rounded-sm"></div>
          <span>Available (Avail ≥ 50%)</span>
        </div>
        <div className="ml-auto flex gap-3 text-gray-400">
           <span><strong className="text-gray-600">U:</strong> Total Units</span>
           <span><strong className="text-gray-600">A:</strong> Available</span>
           <span><strong className="text-gray-600">B:</strong> Booked</span>
        </div>
      </div>

      {/* Main Grid Area */}
      <div className="flex-1 overflow-auto relative">
        {loading ? (
          <div className="flex h-full items-center justify-center text-gray-400">Loading inventory...</div>
        ) : (
          <table className="border-collapse w-full text-sm">
            <thead className="bg-gray-50 text-gray-600 sticky top-0 z-20 shadow-sm">
              <tr>
                <th className="sticky left-0 z-30 bg-gray-100 border-r border-b border-gray-300 p-3 w-72 text-left font-semibold min-w-[280px]">
                  Vehicle / Store
                </th>
                {dateColumns.map(date => {
                  const isWknd = isWeekend(date);
                  const isCurrent = isToday(date);
                  return (
                    <th 
                      key={date.toISOString()} 
                      className={`border-r border-b border-gray-300 p-2 min-w-[90px] font-medium text-center ${isWknd ? 'bg-gray-100' : 'bg-white'}`}
                      style={{ width: CELL_WIDTH }}
                    >
                      <div className={`flex flex-col items-center ${isCurrent ? 'text-blue-600' : ''}`}>
                        <span>{date.getDate()}</span>
                        <span className="text-xs uppercase mt-0.5">{getDayLabel(date)}</span>
                        {isCurrent && <div className="h-1 w-1 rounded-full bg-blue-600 mt-1"></div>}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {data.map(group => (
                <React.Fragment key={group.id}>
                  {/* Group Header Row */}
                  <tr className="bg-gray-50 hover:bg-gray-100 transition-colors">
                    <td className="sticky left-0 z-10 bg-gray-100 border-r border-b border-gray-300 p-2 font-semibold text-gray-800">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                           <button onClick={() => toggleGroup(group.id)} className="p-1 text-gray-500 hover:bg-gray-200 rounded">
                            {group.isExpanded ? <ChevronDown size={14} /> : <ChevronRightIcon size={14} />}
                          </button>
                          <span className="truncate">{group.name}</span>
                        </div>
                        <div className="flex items-center gap-1 bg-gray-200 px-2 py-0.5 rounded text-xs text-gray-700" title="Total Units in Group">
                           <CarFront size={12} />
                           <span>U:{getGroupTotalCount(group)}</span>
                        </div>
                      </div>
                    </td>
                    {/* Group Summary Cells - Same Logic as Detail Rows */}
                    {dateColumns.map(date => {
                      const dateStr = formatDate(date);
                      const stats = getGroupSummary(group, dateStr);
                      const colorClass = getStatusColor(stats.available, stats.total);
                      
                      return (
                        <td key={`g-${group.id}-${dateStr}`} className="border-r border-b border-gray-300 p-1 text-center align-top">
                          <div className={`w-full h-full rounded-sm p-1 min-h-[48px] flex flex-col justify-center border ${colorClass}`}>
                            {/* Aggregated Stats */}
                            <div className="flex items-center justify-center font-bold text-sm mb-0.5">
                               A: {stats.available}
                            </div>
                            <div className="text-[10px] opacity-80 border-t border-black/10 pt-0.5">
                               B: {stats.booked} / {stats.partialBooked}
                            </div>
                          </div>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Vehicle Model Rows */}
                  {group.isExpanded && group.models.map(model => {
                     // Calculate static Total Unit count for the left column
                     const totalUnits = getCurrentTotal(model.dailyInventory);
                     
                     return (
                      <tr key={model.id} className="bg-white hover:bg-blue-50 transition-colors group">
                        <td className="sticky left-0 z-10 bg-white group-hover:bg-blue-50 border-r border-b border-gray-300 p-2 pl-8 border-l-4 border-l-transparent">
                          <div className="flex justify-between items-center">
                             <div className="flex flex-col">
                               <div className="flex items-center gap-2">
                                 <span className="font-medium text-gray-700">{model.name}</span>
                                 <span className="text-[10px] bg-gray-100 border border-gray-200 px-1 rounded text-gray-500">{model.sipp}</span>
                               </div>
                               <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                                 <Store size={12} />
                                 <span>{model.storeName}</span>
                               </div>
                             </div>
                             {/* Total Units (U) moved to left column */}
                             <div className="flex flex-col items-end justify-center ml-2 min-w-[30px]">
                                <span className="text-xs font-bold text-gray-600 bg-gray-100 px-1.5 py-0.5 rounded" title="Total Inventory Units">
                                  U:{totalUnits}
                                </span>
                             </div>
                          </div>
                        </td>
                        {dateColumns.map(date => {
                          const dateStr = formatDate(date);
                          const stats = model.dailyInventory[dateStr] || { total: 0, available: 0, booked: 0, partialBooked: 0 };
                          const colorClass = getStatusColor(stats.available, stats.total);
                          
                          return (
                            <td key={`${model.id}-${dateStr}`} className="border-r border-b border-gray-300 p-1 align-top h-14">
                              <div className={`w-full h-full rounded text-xs p-1 flex flex-col justify-center items-center border shadow-sm ${colorClass}`}>
                                {/* Only Show Available (A) and Booked (B) */}
                                <div className="font-bold text-sm">
                                  A: {stats.available}
                                </div>
                                <div className="text-[10px] mt-0.5 opacity-90 border-t border-black/10 w-full text-center pt-0.5">
                                  B: {stats.booked} <span className="opacity-60">({stats.partialBooked})</span>
                                </div>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default InventoryCalendar;