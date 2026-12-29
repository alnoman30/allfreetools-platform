import { cn } from "@/lib/utils";

export function SectionHeading({
  id,
  title,
  description,
  action,
  className,
}: {
  id: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-5 lg:mb-12", className)}>
      <div>
        <h2 id={id} className="section-title">
          {title}
        </h2>
        {description && <p className="mt-2 max-w-150 text-muted-foreground md:mt-3 md:text-lead">{description}</p>}
      </div>
      {action}
    </div>
  );
}
