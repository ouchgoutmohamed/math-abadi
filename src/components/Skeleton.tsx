import { cn } from '@/src/lib/utils';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className }) => {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-surface-strong dark:bg-primary-hover",
        className
      )}
    />
  );
};
