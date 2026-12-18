import type { Metadata } from "next";
import { ContactSection } from "@/components/contact-section";
import { InternalPageShell } from "@/components/internal-page-shell";
import { contactConfig } from "@/data/contact";

export const metadata: Metadata = {
  title: "Contact",
};

import { readPublished } from "@/lib/cms/content";

export default async function ContactPage() {
  const { profile, settings: { contact, socialLinks } } = await readPublished();
  return (
    <InternalPageShell activeHref="/contact">
      <ContactSection
        name={profile.name}
        sectionLabel={contact.sectionLabel}
        heading={contact.heading}
        supportingText={contact.supportingText}
        email={contact.email}
        copyConfirmation={contactConfig.copyConfirmation}
        socialLinks={socialLinks}
        resume={contactConfig.resume}
        opportunities={contact.opportunities}
        form={contactConfig.form}
      />
    </InternalPageShell>
  );
}
