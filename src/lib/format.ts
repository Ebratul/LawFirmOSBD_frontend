/** +8801712345678 becomes 01712-345678. */
export const formatPhone = (phone: string): string => `${phone.slice(3, 8)}-${phone.slice(8)}`;

/** Text value of a form field. */
export const text = (form: FormData, name: string): string => String(form.get(name) ?? '');
