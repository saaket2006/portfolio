import { ContactTerminal } from "@/components/contact-terminal";
import { ContactSection } from "@/components/contact-section";
import { InternalPageShell } from "@/components/internal-page-shell";
import { contactConfig } from "@/data/contact";

import { readPublished } from "@/lib/cms/content";
import { sectionMetadata } from "@/lib/seo";

export const metadata = sectionMetadata("/contact");

export default async function ContactPage() {
  const { profile, settings: { contact, socialLinks } } = await readPublished();
  return (
    <InternalPageShell activeHref="/contact">
      <ContactSection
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
      <div className="mt-10">
        <ContactTerminal name={profile.name} title={profile.title} email={contact.email} socials={socialLinks} projectsHref="/projects" skillsHref="/skills" />
      </div>
    </InternalPageShell>
  );
}
