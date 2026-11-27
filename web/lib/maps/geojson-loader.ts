/**
 * Client-side cached GeoJSON loader & runtime validator for Wave 4F.
 * Loads the validated Wave 4C public GeoJSON once in memory without mutating it,
 * and enforces strict runtime feature & coordinate guards before Leaflet rendering.
 */

import type { JoinedGeoFeatureCollection } from "@/types/data.types";
import { MAP_PUBLIC_GEOJSON_URL } from "@/lib/maps/map-config";

const APPROVED_BPS_CODES = new Set([
  "1801",
  "1802",
  "1803",
  "1804",
  "1805",
  "1806",
  "1807",
  "1808",
  "1809",
  "1810",
  "1811",
  "1812",
  "1813",
  "1871",
  "1872",
]);

let cachedCollection: JoinedGeoFeatureCollection | null = null;
let inFlightPromise: Promise<JoinedGeoFeatureCollection> | null = null;

function validateGeoJsonRuntime(raw: unknown): JoinedGeoFeatureCollection {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("Struktur GeoJSON tidak valid.");
  }
  const obj = raw as Partial<JoinedGeoFeatureCollection>;
  if (obj.type !== "FeatureCollection" || !Array.isArray(obj.features)) {
    throw new Error("Berkas bukan FeatureCollection GeoJSON yang valid.");
  }
  if (obj.features.length !== 15) {
    throw new Error(
      `Jumlah fitur wilayah adalah ${obj.features.length}, seharusnya tepat 15 kabupaten/kota.`
    );
  }

  const seenCodes = new Set<string>();
  for (const ft of obj.features) {
    const code = ft?.properties?.kode_wilayah;
    if (!code || !APPROVED_BPS_CODES.has(code)) {
      throw new Error(`Kode wilayah BPS tidak dikenal pada GeoJSON: '${String(code)}'.`);
    }
    if (seenCodes.has(code)) {
      throw new Error(`Duplikasi kode wilayah BPS pada GeoJSON: '${code}'.`);
    }
    seenCodes.add(code);

    if (
      ft?.geometry?.type !== "MultiPolygon" ||
      !Array.isArray(ft.geometry.coordinates) ||
      ft.geometry.coordinates.length === 0
    ) {
      throw new Error(`Geometri wilayah ${code} bukan MultiPolygon yang valid.`);
    }
    if (
      !Number.isFinite(ft.properties.kemiskinan_2025) ||
      !Number.isFinite(ft.properties.rls_2025) ||
      !Number.isFinite(ft.properties.uhh_2025)
    ) {
      throw new Error(`Nilai indikator 2025 tidak lengkap pada wilayah ${code}.`);
    }
  }

  return obj as JoinedGeoFeatureCollection;
}

export async function loadLampungGeoJson2025(): Promise<JoinedGeoFeatureCollection> {
  if (cachedCollection) {
    return cachedCollection;
  }
  if (inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = fetch(MAP_PUBLIC_GEOJSON_URL, {
    method: "GET",
    headers: { Accept: "application/geo+json, application/json" },
  })
    .then(async (resp) => {
      if (!resp.ok) {
        throw new Error(
          `Gagal mengunduh berkas GeoJSON 2025 (HTTP ${resp.status}).`
        );
      }
      const parsed: unknown = await resp.json();
      const validated = validateGeoJsonRuntime(parsed);
      cachedCollection = validated;
      return validated;
    })
    .finally(() => {
      inFlightPromise = null;
    });

  return inFlightPromise;
}

export function clearLampungGeoJsonCache(): void {
  cachedCollection = null;
  inFlightPromise = null;
}

/**
 * Translates technical fetch, HTTP, JSON parsing, or runtime GeoJSON validation
 * errors into clear, actionable Indonesian messages without exposing raw browser
 * errors (such as "Failed to fetch") to end users.
 */
export function formatGeoJsonUserError(err: unknown): string {
  const raw = err instanceof Error ? err.message : "";

  if (
    err instanceof TypeError ||
    /failed to fetch|networkerror|load failed|network request failed|err_failed|abort/i.test(
      raw
    )
  ) {
    return "Data batas wilayah belum berhasil dimuat karena kendala koneksi. Periksa koneksi internet Anda, kemudian tekan tombol Coba Muat Ulang Peta.";
  }

  const httpMatch = raw.match(/HTTP\s+(\d{3})/i);
  if (httpMatch) {
    return `Berkas peta wilayah sementara tidak dapat diakses dari server (kode status ${httpMatch[1]}). Silakan tekan Coba Muat Ulang Peta beberapa saat lagi.`;
  }

  if (
    /GeoJSON|FeatureCollection|kabupaten\/kota|Duplikasi|tidak dikenal|MultiPolygon|tidak lengkap/i.test(
      raw
    )
  ) {
    return "Data batas wilayah tidak memenuhi pemeriksaan keutuhan peta. Silakan tekan Coba Muat Ulang Peta atau telusuri data melalui Tabel 15 Wilayah.";
  }

  if (
    err instanceof SyntaxError ||
    /unexpected token|unexpected end|\bjson\b|parse/i.test(raw)
  ) {
    return "Berkas batas wilayah yang diterima tidak dapat dibaca secara utuh. Silakan tekan Coba Muat Ulang Peta untuk mencoba kembali.";
  }

  return "Data batas wilayah belum berhasil dimuat. Periksa koneksi internet Anda, kemudian coba muat ulang peta.";
}
