import React, { Fragment } from "react";
import SeoHead from "../seo/SeoHead";
import NavbarS2 from "../NavbarS2/NavbarS2";
import PageTitle from "../pagetitle/PageTitle";
import Footer from "../footer/Footer";
import Scrollbar from "../scrollbar/scrollbar";
import Logo from "/public/images/logo.png";

export const LEGAL_UPDATED = "12 December 2026";

/** Shared layout for /privacy-policy, /terms, /data-deletion */
export default function LegalPage({ title, description, path, children }) {
  return (
    <Fragment>
      <SeoHead title={`${title} | Ryzonix`} description={description} canonicalPath={path} />
      <NavbarS2 hclass={"wpo-site-header wpo-site-header-s4"} Logo={Logo} />
      <PageTitle pagesub={title} />
      <section className="section-padding">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-9 legal-content">
              <h1>{title}</h1>
              <p><em>Last updated: {LEGAL_UPDATED}</em></p>
              {children}
            </div>
          </div>
        </div>
      </section>
      <Footer hclass={"footer-section section-padding pb-0"} />
      <Scrollbar />
      <style jsx global>{`
        .legal-content h1 { font-size: 40px; margin-bottom: 8px; }
        .legal-content h2 { font-size: 24px; margin: 32px 0 12px; }
        .legal-content p, .legal-content li { font-size: 16px; line-height: 1.75; }
        .legal-content ul, .legal-content ol { padding-left: 22px; margin-bottom: 16px; }
      `}</style>
    </Fragment>
  );
}
