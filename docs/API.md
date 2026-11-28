# REST API

All endpoints use the normal login session (the Better Auth cookie), so log in
first. Every request only sees the signed-in user's applications.

Errors look like `{ "error": "..." }`. Validation errors (422) also include
`fieldErrors`, e.g. `{ "company": ["Company is required"] }`.

## Endpoints

| Method | Path                     | Description                         |
| ------ | ------------------------ | ----------------------------------- |
| GET    | `/api/applications`      | List, 50 per page by default        |
| POST   | `/api/applications`      | Create                              |
| GET    | `/api/applications/:id`  | One application with status history (each step has an optional `note`) |
| PUT    | `/api/applications/:id`  | Replace an application              |
| DELETE | `/api/applications/:id`  | Delete (204)                        |

### List query params

- `q` – search in company, role, location, source and notes
- `status` – `saved`, `applied`, `interview`, `offer` or `rejected`
- `page` – starts at 1
- `size` – rows per page: `25`, `50` (default) or `100`
- `sort` – `applied` (default), `updated`, `company`, `role`, `status`, `source` or `followUp`
- `dir` – `asc` or `desc`; each sort has a sensible default

Response:

```json
{ "data": [/* applications */], "page": 1, "pageCount": 3, "total": 24 }
```

### Body for POST and PUT

```json
{
  "company": "Acme",
  "role": "Frontend Developer",
  "status": "applied",
  "url": "https://acme.com/jobs/123",
  "location": "Remote",
  "source": "LinkedIn",
  "salaryMin": 50000,
  "salaryMax": 65000,
  "appliedAt": "2026-11-20",
  "followUpAt": "2026-11-27",
  "notes": "Referred by Sam"
}
```

Only `company` and `role` are required. PUT replaces the whole application, so
fields you leave out are cleared.

## Example

```bash
curl -c cookies.txt -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"..."}' \
  http://localhost:3000/api/auth/sign-in/email

curl -b cookies.txt "http://localhost:3000/api/applications?status=interview"
```
