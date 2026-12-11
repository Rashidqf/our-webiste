import LegalPage from "../../components/legal/LegalPage";

const EMAIL = "sales@ryzonix.pro";

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      path="/terms"
      description="Terms for using the Ryzonix website, services and the Ryzonix Social Publisher."
    >
      <p>
        These terms apply to www.ryzonix.pro and to services provided by Ryzonix, including the Ryzonix Social
        Publisher. By using them you agree to these terms.
      </p>

      <h2>1. Services</h2>
      <p>
        Ryzonix provides web development, software, AI integration and digital marketing services. Project scope,
        prices and timelines are set out in a separate proposal or agreement, which takes priority over these terms.
      </p>

      <h2>2. Social Publisher</h2>
      <ul>
        <li>We publish to a Facebook Page only after a Page admin authorises access through Facebook Login.</li>
        <li>The client is responsible for the content it approves and for having the rights to all text and images.</li>
        <li>Content must follow Facebook Community Standards and applicable law.</li>
        <li>The client can revoke access at any time; see our <a href="/data-deletion">Data Deletion Instructions</a>.</li>
        <li>We are not responsible for outages, rate limits or policy decisions by Meta.</li>
      </ul>

      <h2>3. Intellectual property</h2>
      <p>Site content belongs to Ryzonix unless stated otherwise. Ownership of client deliverables follows the project agreement.</p>

      <h2>4. Liability</h2>
      <p>
        Services are provided “as is”. To the extent allowed by law, Ryzonix is not liable for indirect or
        consequential losses. Our total liability is limited to the fees paid for the service concerned.
      </p>

      <h2>5. Privacy</h2>
      <p>Our <a href="/privacy-policy">Privacy Policy</a> explains how we handle personal data.</p>

      <h2>6. Governing law</h2>
      <p>These terms are governed by the laws of Pakistan, with courts in Karachi having jurisdiction.</p>

      <h2>7. Contact</h2>
      <p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
    </LegalPage>
  );
}
