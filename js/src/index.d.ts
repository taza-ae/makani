// Types for makani. Source: Taza (https://taza.ae), makani. MIT licence.
import * as address from "./address.js";
export { address };

export declare const VERSION: string;

/** Raised for input that is not a Makani number or lies outside zone 40R. */
export declare class MakaniError extends Error {}

export type Region = "dubai" | "hatta" | null;

export interface Candidate {
  /** WGS 84 latitude of the grid point, degrees (7 decimals). */
  lat: number;
  /** WGS 84 longitude of the grid point, degrees (7 decimals). */
  lon: number;
  /** MGRS 100 km square letters, e.g. "CN". */
  square: string;
  /** Full MGRS reference, e.g. "40R CN 26036 71492". */
  mgrs: string;
  /** UTM zone 40 easting in metres. */
  easting: number;
  /** UTM zone 40 northing in metres. */
  northing: number;
  /** Which part of the Dubai decode region the point falls in. */
  region: Region;
}

export interface Decoded extends Candidate {
  /** true when more than one reading falls inside Dubai (Hatta vs. the inland desert). */
  ambiguous: boolean;
  /** Every reading inside Dubai, best first. */
  candidates: Candidate[];
}

export declare const DUBAI_REGION: ReadonlyArray<readonly [number, number]>;
export declare const HATTA_REGION: ReadonlyArray<readonly [number, number]>;

export declare function toUtm(lat: number, lon: number): [easting: number, northing: number];
export declare function fromUtm(easting: number, northing: number): [lat: number, lon: number];
export declare function inDubai(lat: number, lon: number): boolean;
export declare function westernDigits(text: string): string;
export declare function parseMakani(text: string | number): [eastingDigits: number, northingDigits: number];
export declare function formatMakani(text: string | number): string;
/** Coordinates -> "EEEEE NNNNN", rounded to the metre like Dubai Municipality's numbers. */
export declare function encode(lat: number, lon: number): string;
export declare function toMgrs(lat: number, lon: number): string;
export declare function toMgrs(makani: string, lon?: null, options?: { square?: string }): string;
export declare function decodeAll(makani: string | number): Candidate[];
export declare function decode(makani: string | number): Decoded;
export declare function isValidMakani(makani: unknown): boolean;
export declare function fromMgrs(mgrs: string): { lat: number; lon: number; makani: string };
/** Link to the number on the official makani.ae map. */
export declare function makaniUrl(makani: string | number): string;
/** Link to home sale and rent prices around the point on taza.ae's Dubai map. */
export declare function tazaUrl(lat: number, lon: number, zoom?: number): string;
export declare function tazaUrl(makani: string, lon?: null, zoom?: number): string;
