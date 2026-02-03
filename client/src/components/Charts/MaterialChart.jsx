import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const MaterialChart = ({ data }) => {
  const chartData = data.map((item) => ({
    name: item.name,
    usage: item.monthlyUsage || 0,
    stock: item.stockLevel || 0,
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-sm">
          <p className="font-medium text-gray-900">{label}</p>
          <p className="text-sm text-blue-600">
            Monthly Usage: {payload[0].value}
          </p>
          <p className="text-sm text-green-600">
            Current Stock: {payload[1]?.value || 0}
          </p>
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
        <YAxis />
        <Tooltip content={<CustomTooltip />} />
        <Bar
          dataKey="usage"
          fill="#3b82f6"
          name="Monthly Usage"
          radius={[2, 2, 0, 0]}
        />
        <Bar
          dataKey="stock"
          fill="#10b981"
          name="Current Stock"
          radius={[2, 2, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default MaterialChart;
