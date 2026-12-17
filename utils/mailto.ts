export interface ContactComposerInput {
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactComposerInput, string>>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactInput(input: ContactComposerInput): ContactValidationResult {
  const errors: Partial<Record<keyof ContactComposerInput, string>> = {};

  if (!input.senderName.trim()) {
    errors.senderName = 'Please enter your name.';
  }
  if (!input.senderEmail.trim()) {
    errors.senderEmail = 'Please provide a reply email address.';
  } else if (!EMAIL_REGEX.test(input.senderEmail.trim())) {
    errors.senderEmail = 'Please enter a valid email address.';
  }
  if (!input.message.trim() || input.message.trim().length < 6) {
    errors.message = 'Please write a short note (at least 6 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildMailtoHref(recipientEmail: string, input: ContactComposerInput): string {
  const cleanSubject = input.subject.trim() || `Archive Inquiry from ${input.senderName.trim()}`;
  const bodyLines = [
    `Hello Fizzah,`,
    '',
    input.message.trim(),
    '',
    `— ${input.senderName.trim()} (${input.senderEmail.trim()})`,
  ];
  const params = new URLSearchParams({
    subject: cleanSubject,
    body: bodyLines.join('\n'),
  });
  return `mailto:${recipientEmail}?${params.toString().replace(/\+/g, '%20')}`;
}
