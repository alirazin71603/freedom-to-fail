import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { Footer } from "@/components/Footer";
import { TopBar } from "@/components/TopBar";

export const metadata: Metadata = { title: "Contact", description: "Send a correction, suggest a founder, or get in touch." };

export default function ContactPage() {
  return (
    <>
      <TopBar />
      <main id="main" className="page">
        <div className="col">
          <p className="lab">Contact</p>
          <h1>Spotted something? Tell us.</h1>
          <p className="lede">Corrections matter most: every story here is built on sources, and if one is wrong we want to fix it. You can also suggest a founder or just say hello.</p>
          <ContactForm fallbackEmail={process.env.NEXT_PUBLIC_CONTACT_EMAIL} />
        </div>
        <Footer label="Contact" />
      </main>
    </>
  );
}
