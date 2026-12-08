import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { VillaCatalog } from './components/VillaCatalog';
import { StayCalculator } from './components/StayCalculator';
import { Facilities } from './components/Facilities';
import { TestimonialsAndFaq } from './components/TestimonialsAndFaq';
import { LocationContact } from './components/LocationContact';
import { Footer } from './components/Footer';
import { PaymentStatusModal } from './components/PaymentStatusModal';
import { OrderLookupModal } from './components/OrderLookupModal';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { MobileStickyBar } from './components/MobileStickyBar';
import { VILLAS } from './config/villaConfig';

export function App() {
  const [selectedVillaId, setSelectedVillaId] = useState<string>(VILLAS[0].id);
  const [activeInvoice, setActiveInvoice] = useState<string | null>(null);
  const [isMockCheckout, setIsMockCheckout] = useState<boolean>(false);
  const [isOrderLookupOpen, setIsOrderLookupOpen] = useState<boolean>(false);
  const [availabilityVersion, setAvailabilityVersion] = useState<number>(0);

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
    setAvailabilityVersion((v) => v + 1);
    const url = new URL(window.location.href);
    url.searchParams.delete('invoice');
    url.searchParams.delete('mock_checkout');
    url.searchParams.delete('payment');
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  };

  const handleInvoiceFound = (invoiceNumber: string, isMockPending: boolean) => {
    setActiveInvoice(invoiceNumber);
    setIsMockCheckout(isMockPending);
  };

  return (
    <div className="min-h-screen bg-[#F4F8F4] text-[#1A2B22]">
      <Navbar onOpenOrderLookup={() => setIsOrderLookupOpen(true)} />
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
          availabilityVersion={availabilityVersion}
        />
        <Facilities />
        <TestimonialsAndFaq />
        <LocationContact />
      </main>
      <Footer onOpenOrderLookup={() => setIsOrderLookupOpen(true)} />
      <MobileStickyBar selectedVillaId={selectedVillaId} />
      <FloatingWhatsApp />
      <OrderLookupModal
        isOpen={isOrderLookupOpen}
        onClose={() => setIsOrderLookupOpen(false)}
        onInvoiceFound={handleInvoiceFound}
      />
      <PaymentStatusModal
        invoiceNumber={activeInvoice}
        isMockCheckout={isMockCheckout}
        onClose={handleClosePaymentStatus}
        onBookingUpdated={() => setAvailabilityVersion((v) => v + 1)}
      />
    </div>
  );
}

export default App;
