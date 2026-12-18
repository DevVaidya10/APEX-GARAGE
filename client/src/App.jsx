import React, { Suspense, lazy } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { GarageProvider } from './lib/garage.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import { Toast, CompareTray } from './components/Toasts.jsx';
import { PageLoader } from './components/Loading.jsx';
import Home from './pages/Home.jsx';

// Route-level code splitting keeps the initial bundle lean; the 3D engine is
// loaded even later, only when a viewer actually mounts.
const VirtualGarage = lazy(() => import('./pages/VirtualGarage.jsx'));
const Manufacturers = lazy(() => import('./pages/Manufacturers.jsx'));
const BrandDetail = lazy(() => import('./pages/BrandDetail.jsx'));
const Collection = lazy(() => import('./pages/Collection.jsx'));
const CarDetail = lazy(() => import('./pages/CarDetail.jsx'));
const Studio = lazy(() => import('./pages/Studio.jsx'));
const Compare = lazy(() => import('./pages/Compare.jsx'));
const Knowledge = lazy(() => import('./pages/Knowledge.jsx'));
const Article = lazy(() => import('./pages/Article.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Credits = lazy(() => import('./pages/Credits.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const Lab = lazy(() => import('./pages/Lab.jsx'));

function RouteFallback() {
  return (
    <div className="min-h-[70vh]">
      <PageLoader />
    </div>
  );
}

function AppFrame() {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen flex-col bg-ink-950">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:uppercase focus:tracking-wider2 focus:text-ink-950"
      >
        Skip to content
      </a>
      <ScrollToTop />
      <Navbar />
      <main id="main" className="flex-1">
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/garage" element={<VirtualGarage />} />
              <Route path="/manufacturers" element={<Manufacturers />} />
              <Route path="/manufacturers/:brandId" element={<BrandDetail />} />
              <Route path="/collection" element={<Collection />} />
              <Route path="/cars/:carId" element={<CarDetail />} />
              <Route path="/studio" element={<Studio />} />
              <Route path="/studio/:carId" element={<Studio />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="/knowledge" element={<Knowledge />} />
              <Route path="/knowledge/:articleId" element={<Article />} />
              <Route path="/about" element={<About />} />
              <Route path="/credits" element={<Credits />} />
              {import.meta.env.DEV && <Route path="/lab" element={<Lab />} />}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <CompareTray />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GarageProvider>
        <AppFrame />
      </GarageProvider>
    </ErrorBoundary>
  );
}
