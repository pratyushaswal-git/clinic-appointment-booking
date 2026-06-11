import { LegalLayout } from './LegalLayout';
import { useSeo } from './useSeo';

export default function TermsPage() {
  useSeo(
    'Terms & Conditions — Sahyog',
    'Terms governing the use of the Sahyog clinic appointment management software and its public demo.'
  );

  return (
    <LegalLayout title="Terms & Conditions" lastUpdated="12 June 2026">
      <p>
        These Terms &amp; Conditions ("Terms") govern your use of the{' '}
        <strong>Sahyog</strong> website and application ("the Service"),
        operated by <strong>Pratyush Aswal</strong>, an individual software
        developer based in India ("we", "us"). By accessing the website or
        using the Service, you agree to these Terms. If you do not agree,
        please do not use the Service.
      </p>

      <h2>1. What the Service is</h2>
      <p>
        Sahyog is appointment and patient-record management software intended
        for small clinics. It provides scheduling, patient directories,
        consultation notes, and payment-status tracking. A publicly accessible
        demonstration version ("the Demo") is available so prospective users
        can evaluate the software.
      </p>

      <h2>2. The Demo</h2>
      <ul>
        <li>
          The Demo is provided for evaluation only. It is pre-loaded with
          fictional data and stores anything you enter in your own browser.
        </li>
        <li>
          <strong>Do not store real patient data in the public Demo.</strong>{' '}
          It is not configured, audited, or warranted for live clinical use.
        </li>
        <li>
          We may reset, modify, or withdraw the Demo at any time without
          notice.
        </li>
      </ul>

      <h2>3. Not medical advice; clinic responsibilities</h2>
      <p>
        Sahyog is an administrative tool. It does not provide medical advice,
        diagnosis, or treatment recommendations, and nothing in the Service
        should be relied upon as such. If you deploy Sahyog in a live clinic:
      </p>
      <ul>
        <li>
          you remain solely responsible for the accuracy of records you enter
          and for your clinic's compliance with applicable laws and
          professional regulations governing medical records, patient consent,
          and data protection;
        </li>
        <li>
          you are responsible for maintaining appropriate backups of data
          stored on your devices, since the current version stores all data
          locally;
        </li>
        <li>
          you must ensure that only authorised staff have access to devices on
          which the Service is used.
        </li>
      </ul>

      <h2>4. Acceptable use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>use the Service for any unlawful purpose;</li>
        <li>
          attempt to probe, disrupt, overload, or gain unauthorised access to
          the Service, its hosting infrastructure, or other users' data;
        </li>
        <li>
          misrepresent the Service as your own product, or remove attribution
          and branding without a written agreement;
        </li>
        <li>
          use the contact form to send spam, abusive content, or solicitations
          unrelated to the Service.
        </li>
      </ul>

      <h2>5. Intellectual property</h2>
      <p>
        The Service — including its software, design, text, and imagery — is
        owned by Pratyush Aswal. You receive a limited, non-exclusive,
        non-transferable right to use the Service for evaluating it and, where
        separately agreed, for operating your clinic. No other rights are
        granted. Names and trademarks of third parties belong to their
        respective owners.
      </p>

      <h2>6. Paid engagements</h2>
      <p>
        Any commercial deployment, customisation, hosting arrangement, support
        commitment, or service-level agreement will be governed by a separate
        written agreement between you and us. These Terms apply to the website
        and the Demo; where a separate agreement exists, that agreement
        prevails for the matters it covers.
      </p>

      <h2>7. Disclaimer of warranties</h2>
      <p>
        The Service is provided <strong>"as is" and "as available"</strong>,
        without warranties of any kind, express or implied, including fitness
        for a particular purpose, accuracy, or uninterrupted availability. We
        do not warrant that the Service will be error-free or that data stored
        in your browser will never be lost.
      </p>

      <h2>8. Limitation of liability</h2>
      <p>
        To the maximum extent permitted by law, we shall not be liable for any
        indirect, incidental, special, or consequential damages — including
        loss of data, loss of business, or missed appointments — arising from
        your use of, or inability to use, the website or the Demo. Our total
        aggregate liability in connection with the website and Demo shall not
        exceed ₹1,000 (one thousand Indian rupees). Liability for paid
        engagements, if any, is addressed in the separate written agreement
        governing them.
      </p>

      <h2>9. Termination</h2>
      <p>
        We may suspend or terminate access to the website or Demo at any time,
        with or without cause. Sections 3, 5, 7, 8, and 10 survive termination.
      </p>

      <h2>10. Governing law and jurisdiction</h2>
      <p>
        These Terms are governed by the laws of India. Any dispute arising out
        of or relating to these Terms or the Service shall be subject to the
        exclusive jurisdiction of the courts of Uttarakhand, India.
      </p>

      <h2>11. Changes to these Terms</h2>
      <p>
        We may revise these Terms from time to time. The "Last updated" date at
        the top reflects the latest revision. Continued use of the Service
        after changes take effect constitutes acceptance of the revised Terms.
      </p>

      <h2>12. Contact</h2>
      <p>
        Questions about these Terms:
        <br />
        Pratyush Aswal —{' '}
        <a href="mailto:pratyush.aswal@gmail.com">pratyush.aswal@gmail.com</a> ·{' '}
        <a href="tel:+91XXXXXXXXXX">+91 XXXXX XXXXX</a>
      </p>
    </LegalLayout>
  );
}
