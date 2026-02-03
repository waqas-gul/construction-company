import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const CostChart = ({ data }) => {
  const chartData = data.map((item) => ({
    name: item.name,
    budget: item.budget || 0,
    spent: item.spent || 0,
    remaining: item.remaining || 0,
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-sm">
          <p className="font-medium text-gray-900">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: ${entry.value?.toLocaleString()}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={chartData}
        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey="name"
          angle={-45}
          textAnchor="end"
          height={80}
          tick={{ fontSize: 12 }}
        />
        <YAxis tickFormatter={(value) => `$${value / 1000}k`} />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        <Bar
          dataKey="budget"
          fill="#3b82f6"
          name="Budget"
          radius={[2, 2, 0, 0]}
        />
        <Bar
          dataKey="spent"
          fill="#10b981"
          name="Spent"
          radius={[2, 2, 0, 0]}
        />
        <Bar
          dataKey="remaining"
          fill="#f59e0b"
          name="Remaining"
          radius={[2, 2, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default CostChart;
