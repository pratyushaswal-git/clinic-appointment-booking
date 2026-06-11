import { Smartphone, Download, WifiOff, Fingerprint } from 'lucide-react';

const PHONES = [
  { src: '/landing/m-dashboard-day.png', caption: "Today's schedule" },
  { src: '/landing/m-booking.png', caption: 'Book on the go' },
  { src: '/landing/m-patients.png', caption: 'Patient lookup' },
];

const POINTS = [
  {
    icon: <Download size={18} />,
    title: 'No App Store needed',
    body: 'Open the link, tap “Add to Home Screen”, and a clinic-branded icon appears on the phone. Updates arrive automatically.',
  },
  {
    icon: <Fingerprint size={18} />,
    title: 'Designed for the thumb',
    body: 'Bottom navigation, large tap targets, and one-handed flows tuned for a phone in a pocket between patients.',
  },
  {
    icon: <Smartphone size={18} />,
    title: 'Phone + clinic PC together',
    body: 'The same system runs on both. Book at the front desk, check the queue from the consultation room.',
  },
  {
    icon: <WifiOff size={18} />,
    title: 'Fully offline-capable',
    body: 'Once installed, it opens without internet. Patient data is stored on the device and stays available.',
  },
];

export function MobileShowcase() {
  return (
    <section id="mobile" className="bg-surface border-y border-border">
      <div className="max-w-6xl mx-auto px-5 py-20 md:py-28">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-[12.5px] font-bold tracking-wide uppercase text-primary-dark">
            Mobile &amp; PWA
          </span>
          <h2 className="text-[30px] md:text-[40px] font-extrabold tracking-tight text-ink leading-tight mt-3 m-0">
            Works on every phone.
            <br />
            Installs like an app.
          </h2>
          <p className="text-[15.5px] text-ink-2 leading-relaxed mt-4 mb-0">
            Same features, redesigned for one-handed use — no App Store, no
            downloads, no per-device licensing.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 md:gap-8 max-w-3xl mx-auto">
          {PHONES.map((p) => (
            <figure key={p.src} className="m-0">
              <div className="rounded-[1.4rem] md:rounded-[2rem] border-[4px] md:border-[6px] border-ink bg-ink shadow-xl overflow-hidden">
                <img
                  src={p.src}
                  alt={p.caption}
                  className="w-full block rounded-[1rem] md:rounded-[1.6rem]"
                  loading="lazy"
                />
              </div>
              <figcaption className="text-center text-[12.5px] md:text-[13.5px] font-semibold text-ink-2 mt-3">
                {p.caption}
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-x-10 gap-y-7 max-w-3xl mx-auto mt-14">
          {POINTS.map((pt) => (
            <div key={pt.title} className="flex gap-3.5 items-start">
              <span className="w-10 h-10 rounded-xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
                {pt.icon}
              </span>
              <div>
                <div className="text-[15px] font-bold text-ink">{pt.title}</div>
                <p className="text-[13.5px] text-ink-2 leading-relaxed mt-1 mb-0">{pt.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
