
'use client';

import { Bar, BarChart, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { ChartContainer, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';

export interface ChartData {
  name: string;
  total: number;
  fill: string;
}

interface CategoryChartProps {
  data: ChartData[];
}

export function CategoryChart({ data }: CategoryChartProps) {
  // The chart config is used by the tooltip to map data keys to labels and colors.
  const chartConfig = {
    total: {
      label: 'Incidents',
    },
    // We also add entries for each category name to be displayed in the tooltip.
    ...Object.fromEntries(
        data.map(item => [item.name, { label: item.name, color: item.fill }])
    )
  } satisfies ChartConfig;

  return (
    <div className="w-full h-[350px]">
        <ChartContainer config={chartConfig} className="h-full w-full">
            <BarChart
                accessibilityLayer
                data={data}
                layout="vertical"
                margin={{
                    left: 10,
                    right: 10,
                }}
            >
                <XAxis type="number" hide />
                <YAxis
                    dataKey="name"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    width={120}
                    interval={0}
                />
                <Tooltip
                    cursor={{ fill: 'hsl(var(--accent))' }}
                    content={<ChartTooltipContent indicator="dot" />}
                />
                <Bar dataKey="total" radius={[4, 4, 4, 4]}>
                    {data.map((entry) => (
                        <Cell key={`cell-${entry.name}`} fill={entry.fill} />
                    ))}
                </Bar>
            </BarChart>
        </ChartContainer>
    </div>
  );
}
