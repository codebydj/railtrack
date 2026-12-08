import { Star } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

export function FavouritesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Favourites"
        description="Quickly access your starred trains, stations, and frequent routes."
      />

      <EmptyState
        icon={Star}
        title="No Favourites Added"
        description="Once train and station lookup features are active, you can bookmark your frequently used trains and stations here."
      />
    </div>
  );
}
