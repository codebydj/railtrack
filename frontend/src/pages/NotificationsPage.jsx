import { Bell } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

export function NotificationsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Train delay alerts, platform changes, and PNR status updates."
      />

      <EmptyState
        icon={Bell}
        title="No Notifications"
        description="Real-time train alerts and journey notifications will be delivered here once the alert engine is implemented in a later phase."
      />
    </div>
  );
}
