// Types for makani/address. Source: Taza (https://taza.ae), makani. MIT licence.
export interface Emirate {
  /** ISO 3166-2 code, e.g. "AE-DU". */
  code: string;
  en: string;
  ar: string;
}

export declare const EMIRATES: ReadonlyArray<Readonly<Emirate>>;
export declare const COUNTRY: Readonly<Emirate>;
export declare function emirate(text: string): Emirate | null;

export declare function parsePoBox(text: string | number | null | undefined): string | null;
export declare function isValidPoBox(text: string | number | null | undefined): boolean;
export declare function formatPoBox(text: string | number, lang?: "en" | "ar"): string;

export declare const HAS_POSTAL_CODES: false;
export declare const POSTAL_CODE_GUIDANCE: string;
export declare function postalCodeValue(required?: boolean): "" | "00000";

export interface AddressFields {
  name?: string;
  organisation?: string;
  unit?: string;
  building?: string;
  street?: string;
  area?: string;
  makani?: string;
  poBox?: string;
  po_box?: string;
  emirate?: string;
}

export declare function formatAddress(fields: AddressFields, options?: { lang?: "en" | "ar"; country?: boolean }): string[];
