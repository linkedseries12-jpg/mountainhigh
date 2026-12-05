import Link from "next/link";
import { ArrowLeft, Eye, ExternalLink } from "lucide-react";
import { Badge } from "@/components/admin/ui/badge";
import { Button } from "@/components/admin/ui/button";

type Props = {
  title: string;
  description?: React.ReactNode;
  back?: { href: string; label: string };
  status?: string;
  /**
   * Where the page lives on the public site: "View on site" when it's
   * published, "Preview" (the saved draft, through draft mode) when it isn't.
   */
  viewHref?: string;
  children?: React.ReactNode;
};

export function PageHeader({ title, description, back, status, viewHref, children }: Props) {
  const isDraft = status !== undefined && status !== "published";
  return (
    <div className="grid gap-3">
      {back && (
        <Link
          href={back.href}
          className="inline-flex w-fit items-center gap-1 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
        <div className="mr-auto grid min-w-0 gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
            {status && <StatusBadge status={status} />}
          </div>
          {description && <p className="max-w-prose text-muted-foreground">{description}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {viewHref && isDraft && (
            <Button asChild variant="outline" size="lg" className="h-10">
              <a href={`/api/admin/draft?path=${encodeURIComponent(viewHref)}`} target="_blank" rel="noopener">
                <Eye data-icon="inline-start" aria-hidden />
                Preview
              </a>
            </Button>
          )}
          {viewHref && !isDraft && (
            <Button asChild variant="outline" size="lg" className="h-10">
              <a href={viewHref} target="_blank" rel="noopener">
                View on site
                <ExternalLink data-icon="inline-end" aria-hidden />
              </a>
            </Button>
          )}
          {children}
        </div>
      </div>
      {viewHref && isDraft && (
        <p className="text-sm text-muted-foreground">
          {status === "scheduled"
            ? "This is scheduled, so it isn’t on the site yet. Preview shows the last saved version."
            : "This is a draft, so it isn’t on the site yet. Preview shows the last saved version; set it to Published and save to show it."}
        </p>
      )}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return status === "published" ? (
    <Badge variant="secondary">Published</Badge>
  ) : (
    <Badge variant="outline">{status === "scheduled" ? "Scheduled" : "Draft"}</Badge>
  );
}
