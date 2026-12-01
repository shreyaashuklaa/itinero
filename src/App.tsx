import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from '@/contexts/AuthContext';
import { RegionAccentProvider } from '@/contexts/RegionAccentContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { I18nProvider } from '@/i18n';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { HomePage } from '@/pages/HomePage';
import { DestinationsPage } from '@/pages/DestinationsPage';
import { StatePage } from '@/pages/StatePage';
import { PlaceDetailPage } from '@/pages/PlaceDetailPage';
import { SavedPlacesPage } from '@/pages/SavedPlacesPage';
import { LoginPage } from '@/pages/LoginPage';
import { SignupPage } from '@/pages/SignupPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { AuthCallbackPage } from '@/pages/AuthCallbackPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { ComingSoonPage } from '@/pages/ComingSoonPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <RegionAccentProvider>
            <I18nProvider>
              <AuthProvider>
                <BrowserRouter>
                  <ScrollToTop />
                  <Routes>
                    <Route element={<AppLayout />}>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/destinations" element={<DestinationsPage />} />
                      <Route path="/states/:slug" element={<StatePage />} />
                      <Route path="/places/:slug" element={<PlaceDetailPage />} />
                      <Route path="/saved" element={<SavedPlacesPage />} />

                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/signup" element={<SignupPage />} />
                      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                      <Route path="/reset-password" element={<ResetPasswordPage />} />
                      <Route path="/auth/callback" element={<AuthCallbackPage />} />

                      {/* Subsequent Stages (5-8) will replace these routed previews with full pages */}
                      <Route
                        path="/planner"
                        element={
                          <ComingSoonPage
                            title="Interactive Trip Planner & Map"
                            phase="Planner Stage"
                            description="Drag-and-drop day timelines, OSRM transit chips, meal & buffer slots, and sticky Leaflet route map."
                          />
                        }
                      />
                      <Route
                        path="/budget"
                        element={
                          <ComingSoonPage
                            title="Trip Budget Engine & Tracker"
                            phase="Budget Stage"
                            description="Per-person INR breakdown, stay/transport/food/ticket charts, Budget vs Premium comparison, and expense log."
                          />
                        }
                      />
                      <Route
                        path="/offline"
                        element={
                          <ComingSoonPage
                            title="Offline Manager & Tile Downloader"
                            phase="Offline / PWA Stage"
                            description="Download places, WebP imagery, and OpenStreetMap bounding-box tiles into IndexedDB with progress bars and sync queue."
                          />
                        }
                      />
                      <Route
                        path="/emergency"
                        element={
                          <ComingSoonPage
                            title="India Emergency & Helplines"
                            phase="Travel Essentials"
                            description="112 national emergency, tourist helpline 1363, railway 139, medical & state helpline numbers available offline."
                          />
                        }
                      />

                      <Route element={<ProtectedRoute />}>
                        <Route path="/profile" element={<ProfilePage />} />
                        <Route
                          path="/trips"
                          element={
                            <ComingSoonPage
                              title="My Trips"
                              phase="Planner & Offline Stage"
                              description="Manage saved itineraries, notes, packing checklists, shareable links, and PDF exports."
                            />
                          }
                        />
                      </Route>

                      <Route path="*" element={<NotFoundPage />} />
                    </Route>
                  </Routes>
                </BrowserRouter>
              </AuthProvider>
            </I18nProvider>
          </RegionAccentProvider>
        </ThemeProvider>
      </MotionConfig>
    </QueryClientProvider>
  );
}

export default App;
