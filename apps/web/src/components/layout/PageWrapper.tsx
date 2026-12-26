import { cn } from "@/lib/utils";

interface PageWrapperProps {
  children: React.ReactNode;
  className?: string;
}

export default function PageWrapper({ children, className }: PageWrapperProps) {
  return (
    <main className={cn("mx-auto max-w-7xl px-4 pt-36 pb-16 sm:px-6 md:pt-24 lg:px-8", className)}>
      {children}
    </main>
  );
}
