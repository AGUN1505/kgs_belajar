export type ClassValue = string | false | null | undefined;

/**
 * Menggabungkan class name secara kondisional dengan menghapus nilai falsy.
 */
export function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}
