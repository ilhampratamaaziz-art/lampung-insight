# Catatan Uji Endpoint Domain BPS

- Tanggal: 2026-11-25
- Dokumentasi resmi: https://webapi.bps.go.id/documentation/
- Endpoint: `GET /v1/api/domain/type/prov/key/{key}` (nilai kunci tidak dicatat)
- Environment proses Codex memiliki `BPS_API_KEY`: ya
- Status HTTP: 200
- JSON valid: ya
- Field `status` pada JSON: OK

## Struktur respons

```json
{
  "status": "str",
  "data-availability": "str",
  "data": {
    "type": "list",
    "length": 2,
    "item_shapes": [
      {
        "page": "int",
        "pages": "int",
        "total": "int"
      },
      {
        "type": "list",
        "length": 34,
        "item_shapes": [
          {
            "domain_id": "str",
            "domain_name": "str",
            "domain_url": "str"
          },
          {
            "domain_id": "str",
            "domain_name": "str",
            "domain_url": "str"
          },
          {
            "domain_id": "str",
            "domain_name": "str",
            "domain_url": "str"
          },
          {
            "domain_id": "str",
            "domain_name": "str",
            "domain_url": "str"
          },
          {
            "domain_id": "str",
            "domain_name": "str",
            "domain_url": "str"
          }
        ]
      }
    ]
  }
}
```

## Domain Lampung dari respons aktual BPS

- Nama domain: Lampung
- Domain ID: `1800`
- Status autentikasi: berhasil; API merespons JSON domain provinsi dan Lampung ditemukan.
