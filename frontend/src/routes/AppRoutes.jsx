import { Route, Routes } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { HomePage } from '../pages/HomePage';
import { LiveMapPage } from '../pages/LiveMapPage';
import { SearchTrainsPage } from '../pages/SearchTrainsPage';
import { StationsPage } from '../pages/StationsPage';
import { PnrStatusPage } from '../pages/PnrStatusPage';
import { JourneyPlannerPage } from '../pages/JourneyPlannerPage';
import { MyJourneysPage } from '../pages/MyJourneysPage';
import { FavouritesPage } from '../pages/FavouritesPage';
import { NotificationsPage } from '../pages/NotificationsPage';
import { RailwayInsightsPage } from '../pages/RailwayInsightsPage';
import { SettingsPage } from '../pages/SettingsPage';
import { NotFoundPage } from '../pages/NotFoundPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/map" element={<LiveMapPage />} />
        <Route path="/trains" element={<SearchTrainsPage />} />
        <Route path="/stations" element={<StationsPage />} />
        <Route path="/pnr" element={<PnrStatusPage />} />
        <Route path="/journey-planner" element={<JourneyPlannerPage />} />
        <Route path="/my-journeys" element={<MyJourneysPage />} />
        <Route path="/favourites" element={<FavouritesPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/insights" element={<RailwayInsightsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
