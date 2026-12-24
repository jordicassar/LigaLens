const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
];

const format = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export function timeAgo(date: Date | string, now = new Date()): string {
    const seconds = Math.round((now.getTime() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return "just now";
    
    const [units, size] = UNITS.find(([, s]) => seconds >= s)!;
    return format.format(-Math.floor(seconds / size), units);
}
