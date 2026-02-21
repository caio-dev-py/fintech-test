export default function Skeleton({
    className = '',
    width,
    height,
}: {
    className?: string;
    width?: string;
    height?: string;
}) {
    return (
        <div
            className={`animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-700/50 ${className}`}
            style={{ width, height }}
        />
    );
}
