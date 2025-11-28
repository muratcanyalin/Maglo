import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const WorkingCapitalChart = ({ data }) => {
  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <div className="relative w-full h-64">
        <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-gray-300 font-medium z-10">
          <span>10K</span>
          <span>7K</span>
          <span>5K</span>
          <span>3K</span>
          <span>0K</span>
        </div>
        <div className="absolute left-8 right-0 top-2 bottom-12 flex items-center justify-center text-gray-400">
          <p>Veri yok</p>
        </div>
      </div>
    );
  }

  // Format data for chart
  const chartData = data.map((item) => ({
    date: item.date || '',
    income: item.income || 0,
    expenses: item.expenses || 0,
  }));

  // Calculate max value for Y-axis
  const maxValue = Math.max(
    ...chartData.map((d) => Math.max(d.income || 0, d.expenses || 0))
  );
  const yAxisMax = Math.ceil(maxValue / 1000) * 1000 || 10000;

  return (
    <div className="relative w-full h-64">
      {/* Y-Axis Labels */}
      <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-gray-300 font-medium z-10">
        <span>{yAxisMax >= 10000 ? `${yAxisMax / 1000}K` : yAxisMax}</span>
        <span>{yAxisMax >= 10000 ? `${(yAxisMax * 0.7) / 1000}K` : Math.floor(yAxisMax * 0.7)}</span>
        <span>{yAxisMax >= 10000 ? `${(yAxisMax * 0.5) / 1000}K` : Math.floor(yAxisMax * 0.5)}</span>
        <span>{yAxisMax >= 10000 ? `${(yAxisMax * 0.3) / 1000}K` : Math.floor(yAxisMax * 0.3)}</span>
        <span>0K</span>
      </div>

      {/* Chart Lines Container */}
      <div className="absolute left-8 right-0 top-2 bottom-12">
        {/* Horizontal Grid Lines */} 

        {/* Recharts Chart */}
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 20 }}>
            <defs>
              <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0d9488" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="expensesGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#bef264" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#bef264" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="0" vertical={false} stroke="#f3f4f6" />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              interval="preserveStartEnd"
            />
            <YAxis hide domain={[0, yAxisMax]} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1f2937',
                border: 'none',
                borderRadius: '8px',
                color: '#fff',
                fontSize: '12px',
                padding: '8px 12px',
              }}
              labelStyle={{ color: '#fff', marginBottom: '4px' }}
              itemStyle={{ color: '#fff', padding: '2px 0' }}
              formatter={(value, name) => {
                const formattedValue = typeof value === 'number' ? `$${value.toLocaleString()}` : value;
                return [formattedValue, name === 'income' ? 'Income' : 'Expenses'];
              }}
            />
            <Line
              type="monotone"
              dataKey="income"
              stroke="#0d9488"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: '#581c87', stroke: '#fff', strokeWidth: 1 }}
            />
            <Line
              type="monotone"
              dataKey="expenses"
              stroke="#bef264"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: '#581c87', stroke: '#fff', strokeWidth: 1 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* X-Axis Labels */}
      {chartData.length > 0 && (
        <div className="absolute left-8 right-0 bottom-2 flex justify-between text-xs text-gray-400">
          {chartData.slice(0, 7).map((item, index) => (
            <span key={index} className={index === Math.floor(chartData.length / 2) ? 'font-bold text-gray-800' : ''}>
              {item.date || '-'}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default WorkingCapitalChart;
