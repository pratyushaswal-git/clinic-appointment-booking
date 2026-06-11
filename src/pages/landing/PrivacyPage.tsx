import { LegalLayout } from './LegalLayout';
import { useSeo } from './useSeo';

export default function PrivacyPage() {
  useSeo(
    'Privacy Policy — Sahyog',
    'How Sahyog handles your data: local-first storage, what the contact form collects, and your rights.'
  );

  return (
    <LegalLayout title="Privacy Policy" lastUpdated="12 June 2026">
      <p>
        This Privacy Policy explains how <strong>Sahyog</strong> ("the
        Service", "we", "us") — a clinic appointment management application
        operated by <strong>Pratyush Aswal</strong>, an individual software
        developer based in India — collects, uses, and protects information
        when you use this website and the Sahyog application.
      </p>
      <p>
        The short version: <strong>your clinic's data stays on your device.</strong>{' '}
        The current version of Sahyog stores all patient and appointment
        records locally in your browser. We only receive personal information
        if you choose to send it to us — for example, through the "Book a
        demo" contact form.
      </p>

      <h2>1. Information stored in the application</h2>
      <p>
        Sahyog is a local-first application. All data you enter into the app —
        patient names, phone numbers, ages, addresses, appointment details,
        consultation notes, and payment status — is stored exclusively in your
        own browser's IndexedDB storage on your own device.
      </p>
      <ul>
        <li>
          This data is <strong>not transmitted to our servers</strong> or to
          any third party in the current version of the Service.
        </li>
        <li>
          We have no technical ability to access, read, or recover data stored
          in your browser.
        </li>
        <li>
          Clearing your browser's site data permanently deletes this
          information. We recommend you maintain your own backup practices for
          important records.
        </li>
      </ul>
      <p>
        A future version of Sahyog may offer optional multi-device
        synchronisation backed by a server. If and when that feature is
        introduced, this policy will be updated beforehand to describe exactly
        what is transmitted, where it is stored, and how it is protected, and
        synchronisation will not be enabled without your action.
      </p>

      <h2>2. Information you send us through the contact form</h2>
      <p>
        If you submit the "Book a demo" form, we collect the details you
        provide: your name, clinic name, phone number, email address, preferred
        contact time, and message. This information is:
      </p>
      <ul>
        <li>
          used solely to respond to your enquiry and arrange a demonstration;
        </li>
        <li>
          delivered to us as an email via <strong>Resend</strong>, a
          third-party email delivery service (see{' '}
          <a href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">
            Resend's privacy policy
          </a>
          ), which processes the message content for the purpose of delivery;
        </li>
        <li>
          never sold, rented, or shared with anyone else for marketing
          purposes.
        </li>
      </ul>

      <h2>3. Cookies and local storage</h2>
      <p>
        The Service does not use advertising or analytics cookies. It uses your
        browser's localStorage only for functional purposes:
      </p>
      <ul>
        <li>keeping you signed in to the application between visits;</li>
        <li>remembering your light/dark theme preference.</li>
      </ul>
      <p>
        These values stay on your device and are not used to track you across
        other websites.
      </p>

      <h2>4. The public demo</h2>
      <p>
        The "Try the app" demo is pre-loaded with fictional, illustrative
        patient data. Any data you add while exploring the demo is stored only
        in your own browser. Please do not enter real patient information into
        the public demo.
      </p>

      <h2>5. Data retention and deletion</h2>
      <ul>
        <li>
          <strong>Application data:</strong> retained on your device until you
          delete it within the app or clear your browser storage. We hold no
          copy.
        </li>
        <li>
          <strong>Contact form submissions:</strong> retained in our email
          inbox for as long as needed to handle your enquiry and any resulting
          engagement. You may request deletion of your submission at any time
          by emailing us (see Contact below), and we will action it within 30
          days.
        </li>
      </ul>

      <h2>6. Children's privacy</h2>
      <p>
        This website and the Service are intended for use by clinics and
        healthcare professionals, not by children. We do not knowingly collect
        personal information from anyone under 18 through this website. Patient
        records that a clinic chooses to manage in the app (which may include
        minors as patients) remain on the clinic's own device and under the
        clinic's control and responsibility.
      </p>

      <h2>7. Security</h2>
      <p>
        The website is served over HTTPS. Because application data never leaves
        your device, the primary safeguards for clinic data are the physical
        and account security of the devices you use. We recommend using
        device-level locks and keeping your browser up to date.
      </p>

      <h2>8. Your rights</h2>
      <p>
        Under applicable Indian law, including the Digital Personal Data
        Protection Act, 2023, you have the right to access, correct, and
        request erasure of personal data we hold about you (which, today, is
        limited to contact-form submissions). To exercise these rights, email
        us at the address below.
      </p>

      <h2>9. Changes to this policy</h2>
      <p>
        We may update this policy from time to time. The "Last updated" date at
        the top reflects the latest revision. Material changes — such as the
        introduction of server-side synchronisation — will be highlighted on
        this page before they take effect.
      </p>

      <h2>10. Governing law</h2>
      <p>This policy is governed by the laws of India.</p>

      <h2>11. Contact</h2>
      <p>
        For any privacy question or request:
        <br />
        Pratyush Aswal —{' '}
        <a href="mailto:pratyush.aswal@gmail.com">pratyush.aswal@gmail.com</a> ·{' '}
        <a href="tel:+91XXXXXXXXXX">+91 XXXXX XXXXX</a>
      </p>
    </LegalLayout>
  );
}
