import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface PollutionCardProps {
  title: string;
  value: number | string;
  unit: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "stable";
}

export function PollutionCard({ title, value, unit, icon: Icon, trend }: PollutionCardProps) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {typeof value === "number" ? value.toFixed(1) : value}
          <span className="text-sm font-normal text-muted-foreground ml-1">{unit}</span>
        </div>
        {trend && (
          <p className="text-xs text-muted-foreground mt-1">
            {trend === "up" && "↑ Increasing"}
            {trend === "down" && "↓ Decreasing"}
            {trend === "stable" && "→ Stable"}
          </p>
        )}
      </CardContent>
    </Card>
  );
}