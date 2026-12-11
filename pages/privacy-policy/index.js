import LegalPage from "../../components/legal/LegalPage";

const EMAIL = "sales@ryzonix.pro";

export default function PrivacyPolicy() {
  return (
    <LegalPage
      title="Privacy Policy"
      path="/privacy-policy"
      description="How Ryzonix collects, uses, stores and deletes personal data, including data received through Facebook Login and the Ryzonix Social Publisher."
    >
      <p>
        Ryzonix (“we”, “us”) builds websites, software and digital marketing services from Karachi, Pakistan and
        operates the website www.ryzonix.pro and the Ryzonix Social Publisher, an internal tool that publishes posts to
        Facebook Pages we manage for our clients. This policy explains what data we collect and how we handle it.
      </p>

      <h2>1. Data we collect</h2>
      <ul>
        <li><strong>Contact data</strong> you send through our forms or by email: name, email, phone number, company and message.</li>
        <li><strong>Usage data</strong> collected by analytics tools (Google Analytics, Microsoft Clarity, Meta Pixel where enabled): pages viewed, device and browser type, approximate location and referral source.</li>
        <li>
          <strong>Facebook data</strong>, only when a Page admin connects their Facebook Pages to the Ryzonix Social
          Publisher through Facebook Login: the admin’s Facebook user ID and name, and for each Page they authorise,
          the Page ID, name, category, profile picture URL, the admin’s tasks on the Page and a Page access token.
        </li>
      </ul>

      <h2>2. How we use Facebook data</h2>
      <p>We use Facebook data only to provide the publishing service the Page owner asked for:</p>
      <ul>
        <li>to list the Pages a client has authorised us to manage;</li>
        <li>to publish text, single-image and multi-image posts that the client has approved to those Pages;</li>
        <li>to check that access is still valid and to report whether a post succeeded.</li>
      </ul>
      <p>
        We do not sell Facebook data, use it for advertising profiles, share it with third parties, or access Pages a
        client has not authorised. Our use of data received from Meta complies with the Meta Platform Terms and
        Developer Policies.
      </p>

      <h2>3. Storage and security</h2>
      <p>
        Page access tokens are encrypted (AES-256-GCM) before they are stored in our database. Personal Facebook user
        access tokens are used only during the connection step and are not stored. Our infrastructure is hosted by
        Vercel and MongoDB Atlas. Access to the publisher is restricted to authorised Ryzonix staff.
      </p>

      <h2>4. Retention</h2>
      <p>
        We keep Facebook Page data for as long as the client uses our publishing service. When a client ends the
        service, removes our app from their Facebook settings or asks for deletion, we delete their Page records and
        tokens within 30 days. Contact enquiries are kept for up to 24 months.
      </p>

      <h2>5. Your choices and rights</h2>
      <ul>
        <li>You can remove our app at any time in Facebook → Settings &amp; privacy → Settings → Business integrations.</li>
        <li>You can ask us to access, correct or delete your data. See our <a href="/data-deletion">Data Deletion Instructions</a>.</li>
        <li>You can block analytics cookies through your browser settings.</li>
      </ul>

      <h2>6. Children</h2>
      <p>Our services are for businesses and are not directed at anyone under 18.</p>

      <h2>7. Changes</h2>
      <p>We may update this policy. The “Last updated” date above shows the latest version.</p>

      <h2>8. Contact</h2>
      <p>Ryzonix · Karachi, Pakistan · <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
    </LegalPage>
  );
}
