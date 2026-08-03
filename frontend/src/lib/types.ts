export interface Course {
  name: string;
  duration: string;
  seats: number;
  slug: string;
}

export interface Student {
  student_id: string;
  name: string;
  course: string;
  year: string;
  attendance: string;
}

export interface Subject {
  code: string;
  name: string;
  notes: string;
  question_bank: string;
}

export interface AttendanceRecord {
  date: string;
  subject: string;
  status: string;
}

export interface YearInfo {
  current_semester: string;
  exam_start: string;
  holidays: string;
  notice: string;
}
