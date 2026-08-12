import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

function SpendingChart({ data }) {
  const formattedData = data.map((item) => ({
    ...item,
    label: new Date(`${item.month}-01`).toLocaleDateString("en-IN", {
      month: "short",
    }),
  }));

  return (
    <div className="spending-chart">
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart
          data={formattedData}
          margin={{
            top: 10,
            right: 10,
            left: 0,
            bottom: 0,
          }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#eeeeea"
          />

          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{
              fontSize: 11,
              fill: "#96958e",
            }}
            dy={8}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{
              fontSize: 11,
              fill: "#96958e",
            }}
            tickFormatter={(value) =>
              `₹${Number(value).toLocaleString("en-IN")}`
            }
            width={55}
          />

          <Tooltip
            cursor={{
              stroke: "#d9d9d3",
              strokeWidth: 1,
            }}
            contentStyle={{
              border: "1px solid #e5e5df",
              borderRadius: "6px",
              background: "#ffffff",
              boxShadow: "0 4px 14px rgba(0, 0, 0, 0.06)",
              fontSize: "12px",
            }}
            labelStyle={{
              color: "#777771",
              marginBottom: "4px",
            }}
            formatter={(value) => [
              `₹${Number(value).toLocaleString("en-IN")}`,
              "Spent",
            ]}
          />

          <Area
            type="monotone"
            dataKey="amount"
            stroke="#2f5d50"
            fill="#2f5d50"
            fillOpacity={0.08}
            strokeWidth={2}
            dot={false}
            activeDot={{
              r: 4,
              strokeWidth: 2,
              stroke: "#2f5d50",
              fill: "#ffffff",
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default SpendingChart;
