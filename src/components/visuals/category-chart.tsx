
'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { ChartTooltipContent } from '@/components/ui/chart';

export interface ChartData {
  name: string;
  total: number;
  fill: string;
}

interface CategoryChartProps {
  data: ChartData[];
}

export function CategoryChart({ data }: CategoryChartProps) {
  return (
    <div className="w-full h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ left: 10, right: 10 }}>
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
                <Bar dataKey="total" radius={[4, 4, 4, 4]} />
            </BarChart>
        </ResponsiveContainer>
    </div>
  );
}
