interface SkeletonProps {
  className?: string;
}

export default function Skeleton({
  className = ""
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`bechedaw-skeleton rounded-xl ${className}`}
    />
  );
}