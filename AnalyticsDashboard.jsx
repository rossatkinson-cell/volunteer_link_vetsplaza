import React, { useMemo } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Users, Clock, CheckCircle, Truck } from 'lucide-react';

export default function AnalyticsDashboard({ allShifts }) {
  const analytics = useMemo(() => {
    // Basic counts
    const uniqueVolunteers = new Set(allShifts.map(s => s.volunteer_id)).size;
    const totalHours = allShifts.reduce((sum, s) => sum + (s.hours || 0), 0);
    const checkedInCount = allShifts.filter(s => s.checked_in).length;
    const truckYesCount = allShifts.filter(s => s.has_truck === 'Yes').length;

    // By role
    const byRole = {};
    allShifts.forEach(s => {
      if (!byRole[s.role]) byRole[s.role] = { count: 0, hours: 0 };
      byRole[s.role].count++;
      byRole[s.role].hours += s.hours || 0;
    });
    const roleData = Object.entries(byRole).map(([name, { count, hours }]) => ({
      name,
      shifts: count,
      hours: parseFloat(hours.toFixed(1))
    })).sort((a, b) => b.shifts - a.shifts);

    // By day
    const byDay = {};
    allShifts.forEach(s => {
      if (!byDay[s.date]) byDay[s.date] = { count: 0, hours: 0 };
      byDay[s.date].count++;
      byDay[s.date].hours += s.hours || 0;
    });
    const dayOrder = ["Thursday, May 21", "Friday, May 22", "Saturday, May 23", "Sunday, May 24", "Monday, May 25"];
    const dayData = dayOrder
      .filter(d => byDay[d])
      .map(d => ({
        name: d.replace(' ', '\n'),
        shifts: byDay[d].count,
        hours: parseFloat(byDay[d].hours.toFixed(1))
      }));

    // Truck distribution
    const truckCounts = {
      'Yes': allShifts.filter(s => s.has_truck === 'Yes').length,
      'No': allShifts.filter(s => s.has_truck === 'No').length,
      'N/A': allShifts.filter(s => s.has_truck === 'N/A').length
    };
    const truckData = [
      { name: 'Has Truck', value: truckCounts['Yes'], color: '#059669' },
      { name: 'No Truck', value: truckCounts['No'], color: '#dc2626' },
      { name: 'N/A', value: truckCounts['N/A'], color: '#94a3b8' }
    ].filter(t => t.value > 0);

    // Check-in rate
    const checkInRate = allShifts.length > 0 ? ((checkedInCount / allShifts.length) * 100).toFixed(1) : 0;

    return {
      uniqueVolunteers,
      totalShifts: allShifts.length,
      totalHours: parseFloat(totalHours.toFixed(1)),
      checkedInCount,
      checkInRate,
      truckYesCount,
      roleData,
      dayData,
      truckData
    };
  }, [allShifts]);

  const StatCard = ({ icon: Icon, label, value, subtext, color }) => (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-slate-500 font-medium mb-1">{label}</p>
          <p className={`text-3xl font-bold ${color}`}>{value}</p>
          {subtext && <p className="text-xs text-slate-500 mt-1">{subtext}</p>}
        </div>
        <div className={`p-2.5 rounded-lg ${color.replace('text-', 'bg-').replace('900', '100')}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Top Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Total Volunteers"
          value={analytics.uniqueVolunteers}
          subtext={`${analytics.totalShifts} shifts booked`}
          color="text-blue-900"
        />
        <StatCard
          icon={Clock}
          label="Total Hours"
          value={analytics.totalHours}
          subtext={`${analytics.totalShifts} shifts`}
          color="text-emerald-700"
        />
        <StatCard
          icon={CheckCircle}
          label="Check-In Rate"
          value={`${analytics.checkInRate}%`}
          subtext={`${analytics.checkedInCount} checked in`}
          color="text-purple-700"
        />
        <StatCard
          icon={Truck}
          label="Trucks Available"
          value={analytics.truckYesCount}
          subtext="Volunteers with trucks"
          color="text-amber-700"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Shifts by Role */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <h3 className="font-bold text-slate-800 mb-4 text-sm uppercase tracking-wide">Shifts by Role</h3>
          {analytics.roleData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={analytics.roleData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip formatter={(value) => value} />
                <Bar dataKey="shifts" fill="#1e40af" name="Shifts" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-400 text-sm text-center py-12">No data yet</p>
          )}
        </div>

        {/* Shifts by Day */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <h3 className="font-bold text-slate-800 mb-4 text-sm uppercase tracking-wide">Shifts by Day</h3>
          {analytics.dayData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={analytics.dayData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip formatter={(value) => value} />
                <Legend />
                <Line type="monotone" dataKey="shifts" stroke="#059669" strokeWidth={2} name="Shifts" dot={{ fill: '#059669', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-400 text-sm text-center py-12">No data yet</p>
          )}
        </div>

        {/* Truck Distribution */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <h3 className="font-bold text-slate-800 mb-4 text-sm uppercase tracking-wide">Truck Status</h3>
          {analytics.truckData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={analytics.truckData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value, percent }) => `${name} ${value} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analytics.truckData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => value} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-400 text-sm text-center py-12">No data yet</p>
          )}
        </div>

        {/* Hours by Role */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <h3 className="font-bold text-slate-800 mb-4 text-sm uppercase tracking-wide">Hours by Role</h3>
          {analytics.roleData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={analytics.roleData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="hours" fill="#7c3aed" name="Hours" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-400 text-sm text-center py-12">No data yet</p>
          )}
        </div>
      </div>

      {/* Role Details Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <h3 className="font-bold text-slate-800 mb-4 text-sm uppercase tracking-wide">Role Summary</h3>
        {analytics.roleData.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200">
                <tr className="text-left">
                  <th className="font-semibold text-slate-700 pb-2 px-2">Role</th>
                  <th className="font-semibold text-slate-700 pb-2 px-2 text-right">Shifts</th>
                  <th className="font-semibold text-slate-700 pb-2 px-2 text-right">Total Hours</th>
                  <th className="font-semibold text-slate-700 pb-2 px-2 text-right">Avg Hours/Shift</th>
                </tr>
              </thead>
              <tbody>
                {analytics.roleData.map((role, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-slate-50' : ''}>
                    <td className="py-3 px-2 text-slate-700 font-medium">{role.name}</td>
                    <td className="py-3 px-2 text-right text-slate-600">{role.shifts}</td>
                    <td className="py-3 px-2 text-right text-slate-600">{role.hours}</td>
                    <td className="py-3 px-2 text-right text-slate-600">{(role.hours / role.shifts).toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-slate-400 text-sm text-center py-8">No data yet</p>
        )}
      </div>
    </div>
  );
}