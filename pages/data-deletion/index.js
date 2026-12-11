import LegalPage from "../../components/legal/LegalPage";

const EMAIL = "sales@ryzonix.pro";

export default function DataDeletion() {
  return (
    <LegalPage
      title="Data Deletion Instructions"
      path="/data-deletion"
      description="How to remove the Ryzonix Social Publisher from Facebook and request deletion of your data."
    >
      <p>
        If you connected your Facebook Pages to the Ryzonix Social Publisher, you can revoke access and have all your
        data deleted at any time.
      </p>

      <h2>Option 1: Remove the app from Facebook</h2>
      <ol>
        <li>Open Facebook and go to <strong>Settings &amp; privacy → Settings</strong>.</li>
        <li>Open <strong>Business integrations</strong> (or <strong>Apps and websites</strong>).</li>
        <li>Find <strong>Ryzonix Social Publisher</strong> and click <strong>Remove</strong>.</li>
      </ol>
      <p>This immediately stops us from publishing to your Pages. Email us as in Option 2 if you also want stored records erased right away.</p>

      <h2>Option 2: Ask us to delete your data</h2>
      <p>
        Email <a href={`mailto:${EMAIL}?subject=Data%20deletion%20request`}>{EMAIL}</a> with the subject
        “Data deletion request” and include your Facebook name and the Page names or IDs. We will delete your Page
        records, encrypted access tokens and publishing logs within 30 days and confirm by email.
      </p>

      <h2>What gets deleted</h2>
      <ul>
        <li>Page IDs, names, categories and profile picture URLs</li>
        <li>Encrypted Page access tokens</li>
        <li>Publishing status and error history</li>
      </ul>
      <p>Posts already published to your Page stay on Facebook; you can delete them from your Page directly.</p>
    </LegalPage>
  );
}
