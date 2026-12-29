import { Link } from 'react-router-dom';
import { ArrowRight, type LucideIcon } from 'lucide-react';

interface CategoryCardProps {
  title: string;
  description: string;
  to: string;
  icon: LucideIcon;
  schemeCount: number;
}

export function CategoryCard({ title, description, to, icon: Icon, schemeCount }: CategoryCardProps) {
  return (
    <Link
      to={to}
      className="group flex h-full flex-col rounded-2xl border border-mist-border bg-white p-7 transition-all duration-200 hover:border-forest/45 hover:shadow-card focus-visible:border-forest"
    >
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-forest-light text-forest transition-colors group-hover:bg-forest group-hover:text-white">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>

      <h3 className="text-xl font-semibold tracking-tight text-pine">{title}</h3>
      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-pine-muted">{description}</p>

      <div className="mt-6 flex items-center justify-between pt-4 border-t border-mist-border/80">
        <span className="text-xs font-medium text-pine-muted">
          {schemeCount} verified {schemeCount === 1 ? 'scheme' : 'schemes'}
        </span>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest transition-transform group-hover:translate-x-0.5">
          Explore
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
