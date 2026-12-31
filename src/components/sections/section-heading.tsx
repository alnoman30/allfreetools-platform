import { cn } from "@/lib/utils";

/** The title of a homepage section, in the middle of the page. */
export function SectionHeading({ id, title, description, className }: { id: string; title: string; description?: string; className?: string }) {
  return (
    <div className={cn("mx-auto mb-8 max-w-190 text-center lg:mb-11", className)}>
      <h2 id={id} className="section-title">
        {title}
      </h2>
      {description && <p className="mt-3 text-pretty text-muted-foreground md:text-lead">{description}</p>}
    </div>
  );
}
