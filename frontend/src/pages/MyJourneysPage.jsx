import { Briefcase } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

export function MyJourneysPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="My Journeys"
        description="Manage your upcoming trips, saved PNRs, and past rail travel history."
      />

      <EmptyState
        icon={Briefcase}
        title="No Saved Journeys Yet"
        description="Personal journey management and Firestore trip synchronization will be introduced in a future phase. Your upcoming and past trips will appear here."
      />
    </div>
  );
}
