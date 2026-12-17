export interface CertificateEntry {
  id: 'from-kernel-to-career' | 'networking-essentials';
  index: string;
  categoryLabel: string;
  title: string;
  eventOrCourse: string;
  subtitle: string;
  issuer: string;
  programOrDepartment: string;
  location?: string;
  date: string | null;
  signatories: Array<{name: string; role: string}>;
  description: string;
  pdfPath: string;
  downloadFilename: string;
  sealKind: 'maju' | 'cisco';
  accentTint: string;
  frameSurface: string;
}

/**
 * Verified certificates strictly grounded in Fizzah Imtiaz's attached archival PDFs.
 * No fabricated entries, dates, or credential IDs.
 */
export const certificates: CertificateEntry[] = [
  {
    id: 'from-kernel-to-career',
    index: '01',
    categoryLabel: 'University Industry Seminar',
    title: 'Certificate of Appreciation',
    eventOrCourse: 'From Kernel to Career',
    subtitle: 'An Exclusive Interactive Industry Seminar & Career Session',
    issuer: 'Muhammad Ali Jinnah University',
    programOrDepartment: 'Department of Computer Science & Software Engineering',
    location: 'Karachi, Pakistan',
    date: null,
    signatories: [
      {name: 'Dr. Sharaf & Dr. Shafiq', role: 'HOD Computer Science · HOD Software Engineering'},
      {name: 'Maha Irfan', role: 'Course Lead'},
    ],
    description:
      'Presented to Fizzah Imtiaz for attending "From Kernel to Career," an exclusive interactive industry seminar and career session hosted by Muhammad Ali Jinnah University.',
    pdfPath: 'assets/certificates/from-kernel-to-career.pdf',
    downloadFilename: 'Fizzah-Imtiaz-From-Kernel-to-Career-Certificate.pdf',
    sealKind: 'maju',
    accentTint: 'var(--powder-blue)',
    frameSurface: 'var(--tint-sky)',
  },
  {
    id: 'networking-essentials',
    index: '02',
    categoryLabel: 'Technical Course Completion',
    title: 'Networking Essentials',
    eventOrCourse: 'Networking Essentials',
    subtitle: 'Cisco Networking Academy Program',
    issuer: 'NANOTECHX',
    programOrDepartment: 'Cisco Networking Academy',
    date: '07 December 2025',
    signatories: [{name: 'Hafiz Muhammad Attaullah', role: 'Instructor, NANOTECHX'}],
    description:
      'Awarded to Fizzah Imtiaz for successfully completing the Networking Essentials course offered by NANOTECHX through the Cisco Networking Academy program.',
    pdfPath: 'assets/certificates/networking-essentials.pdf',
    downloadFilename: 'Fizzah-Imtiaz-Networking-Essentials-Certificate.pdf',
    sealKind: 'cisco',
    accentTint: 'var(--mint-green)',
    frameSurface: 'var(--tint-mint)',
  },
];
