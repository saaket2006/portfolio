export const contactConfig = {
  sectionLabel: "05 / GET IN TOUCH",
  heading: "Have something in mind?",
  supportingText: "Ideas, opportunities, collaborations or just a hello.",
  email: "saaket.hyd@gmail.com",
  copyConfirmation: "See you in my inbox!",
  resume: {
    href: "/documents/Saaket_Resume.pdf",
  },
  opportunities: [
    "Internships",
    "Job opportunities",
    "Collaborations",
    "Research opportunities",
    "General conversations",
  ] as const,
  form: {
    heading: "Drop me a message.",
    submitLabel: "Send message",
    successMessage: "Message sent! Thanks for reaching out.",
    privacyNotice:
      "Your details are processed via Resend solely to respond to your inquiry and are never stored in a database or shared.",
  },
} as const;
