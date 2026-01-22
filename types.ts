
export interface Student {
  name: string;
  parentPhone: string;
}

export interface ClassSection {
  id: string;
  name: string;
  students: Student[];
}

export interface MessageTemplate {
  schoolName: string;
  studentName: string;
  phoneNumber: string;
  rawNotes: string;
  className: string;
}

export interface GeneratedMessage {
  text: string;
  status: 'idle' | 'loading' | 'success' | 'error';
  errorMessage?: string;
}
