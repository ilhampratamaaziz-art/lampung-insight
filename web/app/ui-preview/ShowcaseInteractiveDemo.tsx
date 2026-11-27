"use client";

import { useState } from "react";
import {
  Button,
  Card,
  CheckboxField,
  RadioGroupField,
  SearchField,
  SelectField,
  Tabs,
  TextInputField,
  Tooltip,
} from "@/components/ui";
import { Stack } from "@/components/layout";

const PREVIEW_TABS = [
  { id: "ringkas", label: "Tab Contoh 1" },
  { id: "rinci", label: "Tab Contoh 2" },
  { id: "nonaktif", label: "Tab Nonaktif", disabled: true },
] as const;

export function ShowcaseInteractiveDemo() {
  const [searchValue, setSearchValue] = useState("");
  const [radioValue, setRadioValue] = useState("opsi-a");
  const [checked, setChecked] = useState(true);
  const [clickCount, setClickCount] = useState(0);

  return (
    <Stack gap="lg">
      <Card>
        <h3 className="li-h3">Interaksi Tabs &amp; Tooltip (Keyboard Friendly)</h3>
        <p className="mt-1 li-body-sm text-li-secondary">
          Gunakan tombol panah kiri/kanan pada tab atau tekan Escape untuk
          menutup tooltip.
        </p>

        <div className="mt-4">
          <Tabs
            ariaLabel="Contoh grup tab pratinjau komponen"
            items={PREVIEW_TABS}
            renderPanel={(activeId) => (
              <div className="rounded-lg border border-li-border bg-li-canvas p-4 text-sm text-li-text">
                {activeId === "ringkas" ? (
                  <p>
                    Panel <strong>Tab Contoh 1</strong> aktif. Seluruh konten
                    ini menggunakan teks placeholder non-statistik untuk uji
                    interaksi.
                  </p>
                ) : (
                  <p>
                    Panel <strong>Tab Contoh 2</strong> aktif. Perpindahan tab
                    mendukung klik maupun navigasi keyboard penuh.
                  </p>
                )}
              </div>
            )}
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4">
          <Tooltip content="Tooltip tambahan muncul saat fokus keyboard maupun hover, dan dapat ditutup dengan Escape.">
            <Button
              variant="outline"
              onClick={() => setClickCount((c) => c + 1)}
            >
              Uji Fokus / Tooltip ({clickCount})
            </Button>
          </Tooltip>
          <span className="text-xs text-li-secondary">
            Informasi penting tidak pernah diletakkan hanya di dalam tooltip.
          </span>
        </div>
      </Card>

      <Card>
        <h3 className="li-h3">Kontrol Formulir Reusable (Tanpa Filter Dataset)</h3>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <SelectField
            label="Contoh Pilihan Kategori"
            defaultValue="pilihan-1"
            helperText="Opsi placeholder untuk verifikasi gaya & aksesibilitas."
            options={[
              { value: "pilihan-1", label: "Pilihan Uji A (Aktif)" },
              { value: "pilihan-2", label: "Pilihan Uji B" },
              { value: "pilihan-3", label: "Pilihan Nonaktif", disabled: true },
            ]}
          />
          <SearchField
            label="Contoh Kolom Pencarian"
            placeholder="Ketik teks uji..."
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            helperText="Tidak terhubung ke dataset pada Wave 4B."
          />
          <TextInputField
            label="Contoh Input Teks Normal"
            placeholder="Masukkan label contoh"
            helperText="Label selalu terhubung eksplisit melalui htmlFor."
          />
          <TextInputField
            label="Contoh Status Galat Input"
            defaultValue="Nilai tidak sesuai"
            errorText="Pesan galat terhubung melalui aria-describedby dan role alert."
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-li-border pt-4 md:grid-cols-2">
          <CheckboxField
            label="Contoh Kotak Centang Aksesibel"
            description="Target sentuh minimal 44 × 44 px dengan deskripsi pendukung."
            checked={checked}
            onChange={(event) => setChecked(event.target.checked)}
          />
          <RadioGroupField
            name="contoh-radio-wave4b"
            legend="Contoh Grup Radio"
            value={radioValue}
            onChange={setRadioValue}
            options={[
              { value: "opsi-a", label: "Opsi Uji A" },
              { value: "opsi-b", label: "Opsi Uji B" },
              { value: "opsi-c", label: "Nonaktif", disabled: true },
            ]}
          />
        </div>
      </Card>
    </Stack>
  );
}
