import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip } from "@/components/ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend } from "recharts";
import type { PollutionData } from "@/utils/pollutionUtils";

interface PollutionChartProps {
  data: PollutionData[];
  title: string;
  description?: string;
}

export function PollutionChart({ data, title, description }: PollutionChartProps) {
  const chartData = data.map((item) => ({
    time: new Date(item.timestamp).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    PM2_5: item.PM2_5,
    PM10: item.PM10,
    CO: item.CO * 10, // Scale CO for visibility
    NO2: item.NO2,
  }));

  const chartConfig = {
    PM2_5: {
      label: "PM2.5",
      color: "hsl(var(--chart-1))",
    },
    PM10: {
      label: "PM10",
      color: "hsl(var(--chart-2))",
    },
    CO: {
      label: "CO (×10)",
      color: "hsl(var(--chart-3))",
    },
    NO2: {
      label: "NO2",
      color: "hsl(var(--chart-4))",
    },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 12 }}
                className="text-muted-foreground"
              />
              <YAxis tick={{ fontSize: 12 }} className="text-muted-foreground" />
              <ChartTooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="PM2_5"
                stroke="hsl(var(--chart-1))"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="PM10"
                stroke="hsl(var(--chart-2))"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="CO"
                stroke="hsl(var(--chart-3))"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="NO2"
                stroke="hsl(var(--chart-4))"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}