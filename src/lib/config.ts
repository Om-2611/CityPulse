
export const BENGALURU_CENTER = { lat: 12.9716, lng: 77.5946 };

export const categoryConfig: { [key: string]: { color: string } } = {
    'Traffic': { color: 'hsl(var(--chart-1))' },
    'Civic Issue': { color: 'hsl(var(--chart-2))' },
    'Public Transport': { color: 'hsl(var(--chart-3))' },
    'Community Event': { color: 'hsl(var(--chart-4))' },
    'Weather Alert': { color: 'hsl(var(--chart-5))' },
    'Public Event': { color: 'hsl(var(--chart-4))' }, // Alias for user reports
    'Other': { color: 'hsl(var(--muted-foreground))' },
};
