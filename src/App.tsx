import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { VillaCatalog } from './components/VillaCatalog';
import { StayCalculator } from './components/StayCalculator';
import { Facilities } from './components/Facilities';
import { LocationContact } from './components/LocationContact';
import { Footer } from './components/Footer';
import { PaymentStatusModal } from './components/PaymentStatusModal';
import { VILLAS } from './config/villaConfig';

export function App() {
  const [selectedVillaId, setSelectedVillaId] = useState<string>(VILLAS[0].id);
  const [activeInvoice, setActiveInvoice] = useState<string | null>(null);
  const [isMockCheckout, setIsMockCheckout] = useState<boolean>(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const invoice = params.get('invoice');
    if (invoice) {
      setActiveInvoice(invoice);
      setIsMockCheckout(params.get('mock_checkout') === '1');
    }
  }, []);

  const handleMockCheckoutStart = (invoiceNumber: string) => {
    setActiveInvoice(invoiceNumber);
    setIsMockCheckout(true);
  };

  const handleClosePaymentStatus = () => {
    setActiveInvoice(null);
    setIsMockCheckout(false);
    const url = new URL(window.location.href);
    url.searchParams.delete('invoice');
    url.searchParams.delete('mock_checkout');
    url.searchParams.delete('payment');
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  };

  return (
    <div className="min-h-screen bg-[#F4F8F4] text-[#1A2B22]">
      <Navbar />
      <main>
        <Hero />
        <About />
        <VillaCatalog
          selectedVillaId={selectedVillaId}
          onSelectVilla={setSelectedVillaId}
        />
        <StayCalculator
          selectedVillaId={selectedVillaId}
          onSelectVilla={setSelectedVillaId}
          onMockCheckoutStart={handleMockCheckoutStart}
        />
        <Facilities />
        <LocationContact />
      </main>
      <Footer />
      <PaymentStatusModal
        invoiceNumber={activeInvoice}
        isMockCheckout={isMockCheckout}
        onClose={handleClosePaymentStatus}
      />
    </div>
  );
}

export default App;
