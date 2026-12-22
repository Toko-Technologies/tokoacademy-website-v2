import Link from 'next/link';
import { contactInfo } from '@/data/config';

const whatsappHref = `${contactInfo.socialMedia.whatsapp}?text=${encodeURIComponent(
  'Hello Toko, I have a project I would like to discuss.',
)}`;

/** Same closing band as /courses. */
export default function WorkCta() {
  return (
    <section className="section-padding bg-gradient-to-r from-toko-green to-toko-blue">
      <div className="section-container">
        <div className="mx-auto max-w-3xl text-center text-white">
          <h2 className="text-white">Have something you need built?</h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-white/95">
            Tell us the problem in your own words. You do not need a technical plan; that part is our job.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link href="/contact" className="btn-primary bg-white text-toko-green hover:bg-white/90">
              Start a project
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary border-white bg-transparent text-white hover:border-white hover:bg-white/10 hover:text-white"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
