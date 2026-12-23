# Data model

These are the tables for when the app moves from localStorage to a real database. The prototype's `S` object in `js/app.js` has the same shape.

## users
| column | type | notes |
|--------|------|-------|
| id | uuid | |
| name | text | shown in the app |
| username | text, unique | used to log in |
| pin_hash | text | never store the plain PIN |
| role | `admin` \| `tindero` | |
| branch_id | fk → branches | staff only |
| rate_per_shift | numeric | staff only |
| active | bool | turn off instead of deleting |

## branches
| column | type |
|--------|------|
| id | uuid |
| name | text |

## settings
| column | type | default |
|--------|------|---------|
| price_per_pc | numeric | 5 |
| pcs_per_tray | int | 25 |
| deduct_shortages | bool | true |

## slips (one per branch per shift)
| column | type | notes |
|--------|------|-------|
| id | uuid | |
| date | date | |
| shift | `AM` \| `PM` | |
| branch_id | fk | unique together with date and shift |
| user_id | fk → users | who submitted it |
| salansan_trays, salansan_pcs | int | bread made |
| bahaw_trays, bahaw_pcs | int | bread left over |
| expenses | numeric | |
| expenses_note | text | |
| cash | jsonb | count per bill, e.g. `{"100":2,"50":2}` |
| coins | numeric | |
| photo_url | text | slip photo in storage |
| ai_raw | jsonb | what the AI read, to compare with what was saved |
| status | `pending` \| `approved` \| `rejected` | |
| review_note | text | reason when sent back |
| reviewed_by, reviewed_at | fk, timestamp | |
| created_at, updated_at | timestamp | |

Price and tray size should be **copied onto each slip** when it's approved, so a future price change doesn't rewrite old sales.

## advances (bale)
| column | type |
|--------|------|
| id | uuid |
| user_id | fk |
| date | date |
| amount | numeric |
| note | text |

## Who can do what
- **Staff:** create slips for their own branch, and read or edit only their own slips while they are `pending` or `rejected`.
- **Admin:** everything.
