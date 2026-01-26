import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Download, ChevronDown, ChevronRight as ChevronRightIcon, Store, CarFront, Percent, Hash } from 'lucide-react';
import { VehicleGroup, ViewMode, DailyStats } from '../types';
import { fetchVehicleData } from '../services/mockDataService';
import { formatDate, getDatesInRange, getWeekStart, getMonthStart, getMonthEnd, getStatusColor } from '../utils';

const CELL_WIDTH = 54; // Reduced from 100 for tighter view

interface HoverState {
  x: number;
  y: number;
  data: DailyStats;
  title: string;
  subtitle?: string;
}

const InventoryCalendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [displayMode, setDisplayMode] = useState<'absolute' | 'percent'>('absolute'); // New toggle state
  const [data, setData] = useState<VehicleGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const [hoverTooltip, setHoverTooltip] = useState<HoverState | null>(null);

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

  // Calculate Grand Totals across all data
  const grandTotals = useMemo(() => {
    const totals: Record<string, DailyStats> = {};
    if (data.length === 0) return totals;

    dateColumns.forEach(date => {
        const dateStr = formatDate(date);
        let dTotal = 0, dBooked = 0, dPartial = 0, dAvail = 0;

        data.forEach(group => {
            group.models.forEach(model => {
                const stat = model.dailyInventory[dateStr];
                if (stat) {
                    dTotal += stat.total;
                    dBooked += stat.booked;
                    dPartial += stat.partialBooked;
                    dAvail += stat.available;
                }
            });
        });
        totals[dateStr] = { 
            date: dateStr, 
            total: dTotal, 
            booked: dBooked, 
            partialBooked: dPartial, 
            available: dAvail 
        };
    });
    return totals;
  }, [data, dateColumns]);

  const grandTotalUnits = useMemo(() => {
     // Snapshot of today's total fleet size for the left column
     const todayStr = formatDate(new Date());
     return data.reduce((acc, group) => {
         return acc + group.models.reduce((mAcc, m) => mAcc + (m.dailyInventory[todayStr]?.total || 0), 0);
     }, 0);
  }, [data]);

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

  const handleMouseEnterCell = (e: React.MouseEvent, stats: DailyStats, title: string, subtitle?: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHoverTooltip({
      x: rect.left + rect.width / 2,
      y: rect.top, 
      data: stats,
      title,
      subtitle
    });
  };

  const handleMouseLeaveCell = () => {
    setHoverTooltip(null);
  };

  const exportData = () => {
    alert("Exporting displayed data to Excel...");
  };

  // Tooltip
  const renderTooltip = () => {
    if (!hoverTooltip) return null;
    const { x, y, data, title, subtitle } = hoverTooltip;
    
    // Utilization % = Booked / Total
    const utilization = data.total > 0 ? Math.round((data.booked / data.total) * 100) : 0;
    const fullDayBooked = Math.max(0, data.booked - data.partialBooked);

    return (
      <div 
        className="fixed z-50 bg-slate-800 text-white text-xs rounded shadow-xl p-3 pointer-events-none border border-slate-700 w-60"
        style={{ 
          left: x, 
          top: y, 
          transform: 'translate(-50%, -100%)',
          marginTop: '-8px' // Gap above cell
        }}
      >
        <div className="flex justify-between items-start mb-2 pb-2 border-b border-slate-600">
           <div className="flex flex-col">
              <span className="font-bold text-sm">{title}</span>
              {subtitle && <span className="text-[10px] text-slate-400">{subtitle}</span>}
           </div>
           <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${utilization >= 100 ? 'bg-red-500' : utilization >= 50 ? 'bg-orange-500' : 'bg-green-600'}`}>
             {utilization}% Util
           </span>
        </div>
        
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Total Fleet:</span>
            <span className="font-mono font-medium">{data.total}</span>
          </div>
          
          <div className="flex justify-between items-center text-green-400 font-bold bg-slate-700/50 -mx-3 px-3 py-1">
            <span>Available:</span>
            <span className="font-mono text-base">{data.available}</span>
          </div>
          
          <div className="flex justify-between items-center mt-1">
            <span className="text-slate-400">Total Booked:</span>
            <span className="font-mono">{data.booked}</span>
          </div>
          
          <div className="flex justify-between items-center text-[10px] pl-2 text-slate-400">
            <span>↳ Full Day Booked:</span>
            <span className="font-mono text-slate-200">{fullDayBooked}</span>
          </div>
          <div className="flex justify-between items-center text-[10px] pl-2 text-slate-400">
            <span>↳ Partial Day Booked:</span>
            <span className="font-mono text-slate-200">{data.partialBooked}</span>
          </div>
        </div>
        
        {/* Tooltip Arrow */}
        <div className="absolute left-1/2 bottom-0 -mb-1 w-2 h-2 bg-slate-800 transform rotate-45 border-r border-b border-slate-700 translate-x-[-50%]"></div>
      </div>
    );
  };

  const renderCellContent = (stats: DailyStats) => {
      if (displayMode === 'percent') {
          const util = stats.total > 0 ? Math.round((stats.booked / stats.total) * 100) : 0;
          return (
              <span className="text-[10px] font-bold">{util}%</span>
          );
      }
      return (
        <span className="text-sm font-bold">{stats.available}</span>
      );
  }

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Tooltip Portal */}
      {renderTooltip()}

      {/* Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50 gap-4">
        <div className="flex items-center gap-2">
          <button 
            onClick={handleToday}
            className="px-3 py-1.5 bg-white border border-gray-300 rounded text-xs font-medium text-gray-700 hover:bg-gray-50 shadow-sm"
          >
            Today
          </button>
          <div className="flex items-center bg-white border border-gray-300 rounded shadow-sm">
            <button onClick={() => handleNavigate('prev')} className="p-1.5 hover:bg-gray-100 border-r border-gray-300">
              <ChevronLeft size={14} className="text-gray-600" />
            </button>
            <button onClick={() => handleNavigate('next')} className="p-1.5 hover:bg-gray-100">
              <ChevronRight size={14} className="text-gray-600" />
            </button>
          </div>
          <span className="text-xs font-medium text-gray-600 ml-2">
             {formatDate(dateColumns[0])} ~ {formatDate(dateColumns[dateColumns.length - 1])}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Toggle (Absolute vs Percent) */}
          <div className="flex bg-gray-200 p-1 rounded text-[10px] font-medium items-center">
             <button
               onClick={() => setDisplayMode('absolute')}
               className={`flex items-center gap-1 px-2 py-1 rounded transition-all ${displayMode === 'absolute' ? 'bg-white shadow text-blue-700' : 'text-gray-500 hover:text-gray-700'}`}
               title="Show Available Count"
             >
               <Hash size={10} />
               Value
             </button>
             <button
               onClick={() => setDisplayMode('percent')}
               className={`flex items-center gap-1 px-2 py-1 rounded transition-all ${displayMode === 'percent' ? 'bg-white shadow text-blue-700' : 'text-gray-500 hover:text-gray-700'}`}
               title="Show Utilization %"
             >
               <Percent size={10} />
               Util%
             </button>
          </div>

          <div className="h-4 w-px bg-gray-300 mx-1"></div>

          <div className="flex bg-gray-200 p-1 rounded text-[10px] font-medium">
            <button 
              onClick={() => setViewMode('week')}
              className={`px-3 py-1 rounded ${viewMode === 'week' ? 'bg-white shadow text-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
            >
              Week
            </button>
            <button 
              onClick={() => setViewMode('month')}
              className={`px-3 py-1 rounded ${viewMode === 'month' ? 'bg-white shadow text-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
            >
              Month
            </button>
          </div>
          <button onClick={exportData} className="text-gray-500 hover:text-blue-600 transition-colors" title="Export">
            <Download size={16} />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="px-4 py-2 flex gap-4 text-[10px] text-gray-500 border-b border-gray-200 items-center overflow-x-auto whitespace-nowrap">
        <span className="font-semibold text-gray-700">Status:</span>
        <div className="flex items-center gap-1">
          <div className="w-2.5 h-2.5 bg-red-400 rounded-sm"></div>
          <span>Full</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2.5 h-2.5 bg-orange-300 rounded-sm"></div>
          <span>High Demand</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2.5 h-2.5 bg-green-300 rounded-sm"></div>
          <span>Sufficient</span>
        </div>
        <div className="ml-auto flex gap-3 text-gray-400 items-center">
           <span className="italic">
             Current View: <strong className="text-gray-600">{displayMode === 'absolute' ? 'Available Units' : 'Utilization %'}</strong>
           </span>
           <span><strong className="text-gray-600">U:</strong> Total Units</span>
        </div>
      </div>

      {/* Main Grid Area */}
      <div className="flex-1 overflow-auto relative">
        {loading ? (
          <div className="flex h-full items-center justify-center text-gray-400">Loading inventory...</div>
        ) : (
          <table className="border-collapse w-full text-xs">
            <thead className="bg-gray-50 text-gray-600 sticky top-0 z-20 shadow-sm">
              <tr>
                <th className="sticky left-0 z-30 bg-gray-100 border-r border-b border-gray-300 p-2 text-left font-semibold w-[200px] min-w-[200px]">
                  Vehicle / Store
                </th>
                {dateColumns.map(date => {
                  const isWknd = isWeekend(date);
                  const isCurrent = isToday(date);
                  return (
                    <th 
                      key={date.toISOString()} 
                      className={`border-r border-b border-gray-300 p-1 font-medium text-center ${isWknd ? 'bg-gray-100' : 'bg-white'}`}
                      style={{ width: CELL_WIDTH, minWidth: CELL_WIDTH }}
                    >
                      <div className={`flex flex-col items-center ${isCurrent ? 'text-blue-600' : ''}`}>
                        <span>{date.getDate()}</span>
                        <span className="text-[10px] uppercase">{getDayLabel(date)}</span>
                        {isCurrent && <div className="h-1 w-1 rounded-full bg-blue-600 mt-0.5"></div>}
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
                        <div className="flex items-center gap-1 overflow-hidden">
                           <button onClick={() => toggleGroup(group.id)} className="p-0.5 text-gray-500 hover:bg-gray-200 rounded">
                            {group.isExpanded ? <ChevronDown size={12} /> : <ChevronRightIcon size={12} />}
                          </button>
                          <span className="truncate" title={group.name}>{group.name}</span>
                        </div>
                        <div className="flex items-center gap-0.5 bg-gray-200 px-1.5 py-0.5 rounded text-[10px] text-gray-700 shrink-0" title="Total Units in Group">
                           <CarFront size={10} />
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
                        <td 
                          key={`g-${group.id}-${dateStr}`} 
                          className="border-r border-b border-gray-300 p-0.5 text-center align-top cursor-help"
                          onMouseEnter={(e) => handleMouseEnterCell(e, stats, `${group.name} (Summary)`, dateStr)}
                          onMouseLeave={handleMouseLeaveCell}
                        >
                          <div className={`w-full h-full rounded-sm min-h-[40px] flex flex-col justify-center items-center border ${colorClass}`}>
                             {renderCellContent(stats)}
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
                        <td className="sticky left-0 z-10 bg-white group-hover:bg-blue-50 border-r border-b border-gray-300 p-2 pl-6 border-l-4 border-l-transparent">
                          <div className="flex justify-between items-center">
                             <div className="flex flex-col min-w-0 mr-1">
                               <div className="flex items-center gap-1">
                                 <span className="font-medium text-gray-700 truncate" title={model.name}>{model.name}</span>
                               </div>
                               <div className="flex items-center gap-1 text-[10px] text-gray-500 mt-0.5">
                                 <Store size={10} />
                                 <span className="truncate" title={model.storeName}>{model.storeName}</span>
                               </div>
                             </div>
                             {/* Total Units (U) */}
                             <div className="flex flex-col items-end justify-center shrink-0">
                                <span className="text-[10px] font-bold text-gray-600 bg-gray-100 px-1 py-0.5 rounded" title="Total Inventory Units">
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
                            <td 
                              key={`${model.id}-${dateStr}`} 
                              className="border-r border-b border-gray-300 p-0.5 align-top h-12 cursor-help"
                              onMouseEnter={(e) => handleMouseEnterCell(e, stats, model.name, dateStr)}
                              onMouseLeave={handleMouseLeaveCell}
                            >
                              <div className={`w-full h-full rounded text-xs flex flex-col justify-center items-center border shadow-sm ${colorClass}`}>
                                {renderCellContent(stats)}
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
            {/* Grand Total Footer */}
            <tfoot className="sticky bottom-0 z-30 bg-gray-100 border-t-2 border-gray-300 shadow-[0_-2px_4px_rgba(0,0,0,0.05)]">
               <tr>
                 <td className="sticky left-0 z-30 bg-gray-100 border-r border-gray-300 p-2 font-bold text-gray-800">
                    <div className="flex justify-between items-center">
                       <span>Grand Total</span>
                       <span className="bg-gray-300 px-1.5 py-0.5 rounded text-[10px]">U:{grandTotalUnits}</span>
                    </div>
                 </td>
                 {dateColumns.map(date => {
                    const dateStr = formatDate(date);
                    const stats = grandTotals[dateStr];
                    if (!stats) return <td key={`total-${dateStr}`} className="border-r border-gray-300"></td>;

                    // Grand total formatting logic (similar to cells but maybe inverted or just bold)
                    // We reuse color logic for consistency
                    const colorClass = getStatusColor(stats.available, stats.total);

                    return (
                      <td 
                        key={`total-${dateStr}`} 
                        className="border-r border-b border-gray-300 p-0.5 text-center cursor-help"
                        onMouseEnter={(e) => handleMouseEnterCell(e, stats, "Grand Total", dateStr)}
                        onMouseLeave={handleMouseLeaveCell}
                      >
                         <div className={`w-full py-2 flex items-center justify-center font-bold text-xs rounded-sm border ${colorClass}`}>
                            {renderCellContent(stats)}
                         </div>
                      </td>
                    );
                 })}
               </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  );
};

export default InventoryCalendar;