export type LuxuryIconName =
  | "admin"
  | "teacher"
  | "student"
  | "dashboard"
  | "students"
  | "teachers"
  | "subjects"
  | "grades"
  | "logout"
  | "arrow"
  | "brand"
  | "seal";

interface LuxuryIconProps {
  name: LuxuryIconName;
  size?: number;
}

const iconPaths: Record<LuxuryIconName, React.ReactNode> = {
  admin: (
    <>
      <circle cx="12" cy="8" r="3.1" />
      <path d="M5.2 20c.7-3.1 3.2-5 6.8-5s6.1 1.9 6.8 5" />
      <path d="m18.7 4.1.7 1.4 1.5.2-1.1 1.1.3 1.5-1.4-.7-1.3.7.2-1.5-1.1-1.1 1.5-.2z" />
    </>
  ),
  teacher: (
    <>
      <path d="m3 8 9-4 9 4-9 4z" />
      <path d="M7 10v5c2.8 2.2 7.2 2.2 10 0v-5" />
      <path d="M21 8v6" />
      <path d="M4.5 18.5h15" />
    </>
  ),
  student: (
    <>
      <path d="m3 9 9-5 9 5-9 5z" />
      <path d="M7 11.2v4.3c2.8 2.2 7.2 2.2 10 0v-4.3" />
      <path d="M21 9v6" />
    </>
  ),
  dashboard: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" />
    </>
  ),
  students: (
    <>
      <circle cx="9" cy="8" r="2.7" />
      <path d="M3.8 19c.5-2.7 2.3-4.2 5.2-4.2s4.7 1.5 5.2 4.2" />
      <path d="M15.2 5.7a2.6 2.6 0 0 1 0 5" />
      <path d="M16.2 14.8c2.3.3 3.7 1.7 4 4.2" />
    </>
  ),
  teachers: (
    <>
      <path d="m3 8 9-4 9 4-9 4z" />
      <path d="M7 10v5c2.8 2.2 7.2 2.2 10 0v-5" />
      <path d="M4.5 18.5h15" />
      <path d="m18.2 4.8.6 1.1 1.2.2-.9.8.2 1.2-1.1-.6-1.1.6.2-1.2-.9-.8 1.2-.2z" />
    </>
  ),
  subjects: (
    <>
      <path d="M3.5 5.5c3.1-.9 5.9-.5 8.5 1.3v13c-2.6-1.8-5.4-2.2-8.5-1.3z" />
      <path d="M20.5 5.5c-3.1-.9-5.9-.5-8.5 1.3v13c2.6-1.8 5.4-2.2 8.5-1.3z" />
      <path d="M6.5 9.2c1.3-.2 2.4 0 3.5.6M6.5 12.2c1.3-.2 2.4 0 3.5.6M17.5 9.2c-1.3-.2-2.4 0-3.5.6M17.5 12.2c-1.3-.2-2.4 0-3.5.6" />
    </>
  ),
  grades: (
    <>
      <path d="M6 3.5h8l4 4V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z" />
      <path d="M14 3.8v4h4M8 16l2.2-2.2 2 1.5 3.3-4" />
      <path d="M8 18.5h8" />
    </>
  ),
  logout: (
    <>
      <path d="M10 4H5.5a1.5 1.5 0 0 0-1.5 1.5v13A1.5 1.5 0 0 0 5.5 20H10" />
      <path d="M14 8l4 4-4 4M8 12h10" />
    </>
  ),
  arrow: (
    <>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  brand: (
    <>
      <path d="M12 2.8 14.3 9.7 21.2 12l-6.9 2.3L12 21.2l-2.3-6.9L2.8 12l6.9-2.3z" />
      <circle cx="12" cy="12" r="2" />
    </>
  ),
  seal: (
    <>
      <path d="m12 3 2.2 5.1 5.5.5-4.2 3.6 1.3 5.4-4.8-2.9-4.8 2.9 1.3-5.4-4.2-3.6 5.5-.5z" />
      <path d="m8 17.2-.8 3.2 4.8-2.3 4.8 2.3-.8-3.2" />
    </>
  ),
};

export default function LuxuryIcon({ name, size = 22 }: LuxuryIconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}
