import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './app/AppLayout';
import { AboutPage } from './features/about/AboutPage';
import { AssistantPage } from './features/assistant/AssistantPage';
import { CropRecommendationPage } from './features/crop-recommendation/CropRecommendationPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { DiseaseDetectionPage } from './features/disease-detection/DiseaseDetectionPage';
import { LandingPage } from './features/landing/LandingPage';
import { MarketPage } from './features/market/MarketPage';
import { ProfilePage } from './features/profile/ProfilePage';
import { ProfitabilityPage } from './features/profitability/ProfitabilityPage';
import { WeatherPage } from './features/weather/WeatherPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/crop-recommendation" element={<CropRecommendationPage />} />
            <Route path="/disease-detection" element={<DiseaseDetectionPage />} />
            <Route path="/weather" element={<WeatherPage />} />
            <Route path="/market" element={<MarketPage />} />
            <Route path="/profitability" element={<ProfitabilityPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/about" element={<AboutPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
