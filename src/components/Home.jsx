import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import Hero from './Hero';
import Features from './Features';
import HowItWorks from './HowItWorks';
import TemplateShowcase from './TemplateShowcase';
import About from './About';
import CallToAction from './CallToAction';
import Footer from './Footer';

/**
 * Home Page (Module 1) composing all reusable sections and routing
 * Login, Get Started, and Create My Resume to the integrated workflow.
 */
export default function Home() {
  const navigate = useNavigate();

  const handleAction = (actionName) => {
    if (actionName === 'Login') {
      navigate('/login');
      return;
    }
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8E7] text-[#1A1A1A]">
      <Navbar onComingSoon={handleAction} />

      <main className="flex-1">
        <Hero onComingSoon={handleAction} />
        <Features />
        <HowItWorks />
        <TemplateShowcase />
        <About />
        <CallToAction onComingSoon={handleAction} />
      </main>

      <Footer />
    </div>
  );
}
