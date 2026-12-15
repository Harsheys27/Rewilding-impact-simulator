import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';

import type { Region } from '@/lib/regionsData';
import { getRegionSpeciesCount } from '@/lib/regionsData';

export const RegionCard = ({
  region,
  index,
}: {
  region: Region;
  index: number;
}) => {
  const counts = getRegionSpeciesCount(region);

  return (
    <Link
      to={`/region/${region.id}`}
      className="cinematic-atlas-card group relative isolate flex min-h-[320px] flex-col overflow-hidden border border-border bg-card"
    >
      <div
        aria-hidden="true"
        className={`absolute inset-0 -z-10 bg-gradient-to-br ${region.gradient} opacity-30`}
      />

      <div className="atlas-atmosphere" aria-hidden="true" />
      <div className="atlas-contours" aria-hidden="true" />
      <div className="atlas-light" aria-hidden="true" />

      <div className="relative z-10 flex items-center justify-between border-b border-border/60 p-5">
        <span className="font-data text-xs text-muted-foreground">
          ATLAS / {String(index + 1).padStart(2, '0')}
        </span>

        <ArrowUpRight className="atlas-arrow h-5 w-5 text-primary" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-end p-6">
        <p className="mb-3 text-[10px] uppercase tracking-[0.2em] text-primary">
          {region.subtitle}
        </p>

        <h2 className="mb-3 font-editorial text-3xl font-normal tracking-tight">
          {region.name}
        </h2>

        <p className="mb-6 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {region.description}
        </p>

        <div className="flex flex-wrap items-center gap-4 border-t border-border pt-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5" />
            {region.locations.length} locations
          </span>

          <span>{counts.existing} existing</span>
          <span>{counts.extinct} extinct</span>
        </div>
      </div>
    </Link>
  );
};
