import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AppProvider } from './context/AppContext';
import { About } from './pages/About';
import { DisabilitySupport } from './pages/DisabilitySupport';
import { Home } from './pages/Home';
import { HowItWorks } from './pages/HowItWorks';
import { PrivacyAccessibility } from './pages/PrivacyAccessibility';
import { Schemes } from './pages/Schemes';
import { SeniorCitizens } from './pages/SeniorCitizens';
import { VoiceAssistantPage } from './pages/VoiceAssistantPage';
import { Women } from './pages/Women';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/talk" element={<VoiceAssistantPage />} />
            <Route path="/schemes" element={<Schemes />} />
            <Route path="/senior-citizens" element={<SeniorCitizens />} />
            <Route path="/women" element={<Women />} />
            <Route
              path="/children-with-disabilities"
              element={<DisabilitySupport focus="children" />}
            />
            <Route
              path="/persons-with-disabilities"
              element={<DisabilitySupport focus="adults" />}
            />
            <Route
              path="/disability-support"
              element={<DisabilitySupport focus="adults" />}
            />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/about" element={<About />} />
            <Route path="/privacy" element={<PrivacyAccessibility />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
}
