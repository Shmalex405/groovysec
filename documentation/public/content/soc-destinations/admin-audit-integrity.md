# Admin audit events in your SIEM: checking the hash chain

Whiteout AI records every administrator change (policy edits, user and role changes, integration settings, exports, ...) in a tamper-evident admin audit log. Each record is chained to the one before it by a hash, per organization, and Whiteout re-checks the whole chain every 6 hours (and when an admin clicks **Verify now** on the Audit Log page). A break raises "Admin audit log failed its integrity check" in the Notification Center.

When a SOC/SIEM destination is set up for the whole organization, each record is also sent to it as an `admin_audit` event, with its place in the chain. Your SIEM's copy is the off-platform anchor: it lets you prove that the log Whiteout holds has not been rewritten since the events reached you. This page says what the chain fields mean and how to check them yourself, including how to recompute a record's hash.

## The `integrity` block

Every `admin_audit` event carries:

```json
"integrity": {
  "seq": 1042,
  "prev_hash": "…the row_hash of record 1041…",
  "row_hash": "…this record's hash…",
  "hash_version": 2
}
```

| Field | Meaning |
|---|---|
| `seq` | The record's position in your organization's chain: 1, 2, 3, ... with no gaps. |
| `prev_hash` | The `row_hash` of record `seq - 1`, exactly as that record stored it (whichever `hash_version` it has). The empty string for record 1. |
| `row_hash` | This record's hash: always 64 characters. |
| `hash_version` | Which hash function made `row_hash`: `1` or `2` (below). |

### `hash_version`: SHA-256 (1) or SHA-384 (2)

| `hash_version` | Hash function | `row_hash` is |
|---|---|---|
| `1` | SHA-256 | the 32-byte digest as **lower-case hexadecimal**: 64 characters `0-9a-f` |
| `2` | SHA-384 | the 48-byte digest as **base64url without padding** (RFC 4648 §5: `A-Z a-z 0-9 - _`, no `=`): 64 characters |

Both versions hash exactly the same fields in exactly the same canonical form (below); only the value of the `v` field and the hash function differ.

- Whiteout moves its hashes to SHA-384 (the CNSA 2.0 hash) per deployment. On a deployment that has moved, new records are `hash_version` 2; records written before stay `hash_version` 1 and are never rehashed.
- So one organization's chain can switch from 1 to 2 at any record, and back again if SHA-384 is ever turned off on that deployment. Each record says which version it is; check each record with its own version.
- The links don't change across a switch: the first `hash_version` 2 record's `prev_hash` is the previous record's 64-character hexadecimal `row_hash`, as for any other record.
- The form of `row_hash` agrees with `hash_version`: a `hash_version` 1 hash is 64 lower-case hex characters, and a `hash_version` 2 hash is not (the chance that a SHA-384 base64url value is all lower-case hex is 2^-128).
- A `hash_version` other than 1 or 2 is not something Whiteout writes: treat it as a failed check.

## What you can check

Group the events by `organization.id`, drop duplicates by `event_id` (a retried delivery can repeat an event), and sort by `integrity.seq`. Events can arrive out of order. Your first event's `seq` is not 1 if the destination was set up after the organization's first admin change: start from the first `seq` you hold.

1. **No gaps, no forks.** `seq` goes up by exactly 1 from one event to the next, and each `seq` belongs to exactly one record (one `event_id`). A gap means records you never received, or records deleted before they could be sent. Two different records claiming the same `seq` mean the chain was forked.
2. **Every link holds.** Each event's `prev_hash` equals the `row_hash` of the event with `seq - 1` (record 1: the empty string). This works for every destination, whatever its privacy settings.
3. **Every hash recomputes** (where the event carries everything that was hashed; see "When an event can be recomputed"). Recompute `row_hash` from the event with its `hash_version` and compare.
4. **Whiteout still holds the same history.** On the Audit Log page in the admin console, **Verify now** re-checks Whiteout's own chain end to end and records the result. To compare your copy with Whiteout's record by record, the admin console's own endpoints return the same data: `GET /audit/page` lists each record's `seq` and `row_hash`, and `GET /audit/verify` runs the same check as **Verify now**. They need a signed-in admin session; they are not a public API. A record whose `row_hash` at a given `seq` differs from your SIEM's copy means the history was rewritten after the event reached you.

## Recomputing `row_hash`

### 1. The fields

Build a JSON object with exactly these 15 members. Every value is a string except `v` and `seq` (integers) and `metadata` (any JSON value, or `null`). For a string field, a `null` or missing value in the event becomes the empty string `""`.

| Key | Value | From the event |
|---|---|---|
| `v` | integer: the record's `hash_version` (`1` or `2`) | `integrity.hash_version` |
| `id` | the record's id (lower-case UUID) | `event_id` |
| `org_id` | the organization's id (lower-case UUID) | `organization.id` |
| `seq` | integer | `integrity.seq` |
| `action` | e.g. `policy.rule.updated` | `admin_action.action` |
| `entity_type` | | `admin_action.entity_type` |
| `entity_id` | | `admin_action.entity_id` |
| `user_id` | the admin's user id (lower-case UUID) | `user.id` |
| `actor_email` | | `user.email` |
| `ip_address` | | `source.ip_address` |
| `metadata` | the change details, as sent (an object, or `null`) | `admin_action.metadata` |
| `created_at` | UTC, `YYYY-MM-DDTHH:MM:SS.ffffff` (always 6 fractional digits, no zone) | `timestamp` without its trailing `Z` |
| `device_pk` | Whiteout's internal id of the computer the change came from, or `""` | **not in the event** (see below) |
| `device_install_id` | | `source.device_install_id` |
| `prev_hash` | | `integrity.prev_hash` |

### 2. The canonical form

Serialize the object as JSON text and encode it as UTF-8:

- **Keys sorted** by Unicode code point, in every object at every depth (including inside `metadata`).
- **No whitespace:** `,` between members and elements, `:` between a key and its value.
- **Strings:** characters outside ASCII are written as themselves (UTF-8), never as `\u` escapes. `"` is written `\"` and `\` is written `\\`. Control characters U+0000 to U+001F are written `\b`, `\t`, `\n`, `\f`, `\r`, or otherwise `\u00XX` with lower-case hex. Nothing else is escaped (not `/`).
- **Numbers:** read them from the event's raw JSON text. A number the event shows without a decimal point or exponent is written as a decimal integer. A number the event shows with a decimal point or exponent is written as Python's `repr` of the float: a whole-number float stays `2.0` (JavaScript would write `2`), and `0.00001` is written `1e-05`. `true`, `false` and `null` as usual.

In Python 3 this is exactly `json.dumps(fields, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")`.

### 3. The hash

- `hash_version` 1: `row_hash` = lower-case hex of SHA-256 of those bytes.
- `hash_version` 2: `row_hash` = SHA-384 of those bytes (48 bytes), base64url-encoded (`-` and `_` in place of `+` and `/`) with the trailing `=` removed.

### Reference code

Python 3, standard library only. `recompute_row_hash` takes one `admin_audit` event as your SIEM received it; `check_links` takes one organization's events.

```python
import base64
import hashlib
import json


def _s(value):
    return "" if value is None else str(value)


def canonical_bytes(event, device_pk=""):
    """The bytes Whiteout hashed for this admin_audit event."""
    integrity = event["integrity"]
    action = event.get("admin_action") or {}
    user = event.get("user") or {}
    source = event.get("source") or {}
    timestamp = _s(event.get("timestamp"))
    fields = {
        "v": integrity["hash_version"],
        "id": _s(event.get("event_id")),
        "org_id": _s((event.get("organization") or {}).get("id")),
        "seq": int(integrity["seq"]),
        "action": _s(action.get("action")),
        "entity_type": _s(action.get("entity_type")),
        "entity_id": _s(action.get("entity_id")),
        "user_id": _s(user.get("id")),
        "actor_email": _s(user.get("email")),
        "ip_address": _s(source.get("ip_address")),
        "metadata": action.get("metadata"),
        "created_at": timestamp[:-1] if timestamp.endswith("Z") else timestamp,
        "device_pk": _s(device_pk),
        "device_install_id": _s(source.get("device_install_id")),
        "prev_hash": _s(integrity.get("prev_hash")),
    }
    return json.dumps(fields, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")


def recompute_row_hash(event, device_pk=""):
    """row_hash as Whiteout computes it, under the event's own hash_version."""
    version = event["integrity"]["hash_version"]
    body = canonical_bytes(event, device_pk)
    if version == 1:
        return hashlib.sha256(body).hexdigest()
    if version == 2:
        return base64.urlsafe_b64encode(hashlib.sha384(body).digest()).decode("ascii").rstrip("=")
    raise ValueError(f"unknown hash_version {version!r}")


def check_links(events):
    """Gaps, forks and broken links in one organization's events; [] when none."""
    by_seq = {}
    for e in {e["event_id"]: e for e in events}.values():  # repeats of one event count once
        by_seq.setdefault(e["integrity"]["seq"], []).append(e)
    seqs = sorted(by_seq)
    problems = [f"two records claim #{n}" for n in seqs if len(by_seq[n]) > 1]
    for before, after in zip(seqs, seqs[1:]):
        if after == before + 2:
            problems.append(f"record #{before + 1} is missing")
        elif after != before + 1:
            problems.append(f"records #{before + 1}-#{after - 1} are missing")
        elif len(by_seq[before]) == 1 and len(by_seq[after]) == 1:  # a fork is reported above
            if by_seq[after][0]["integrity"]["prev_hash"] != by_seq[before][0]["integrity"]["row_hash"]:
                problems.append(f"record #{after} does not link to record #{before}")
    if any(e["integrity"]["prev_hash"] != "" for e in by_seq.get(1, [])):
        problems.append("record #1 has a prev_hash")
    return problems
```

## When an event can be recomputed

The hash covers the record as Whiteout stored it. An event can be recomputed only when it carries every hashed field unchanged:

- **The destination's privacy settings are Full text and Include email.** New destinations start as **Redacted** and **Tokenize**. **Hash only** and **Redacted** replace `admin_action.metadata` (with `sha256:<hex>` or `[CONTENT_REDACTED]`); **Remove email** and **Tokenize** remove or replace the admin's email, email addresses in the details and the entity id, and (Remove email) the IP address. Destinations created before these settings existed send Full text and Include email. For every destination, checks 1, 2 and 4 still work: they use only `seq`, `prev_hash` and `row_hash`.
- **The record has no device reference.** `device_pk` is Whiteout's internal id of the computer an admin action came from. It is part of the hash but is not sent in the event. It is empty (`""`) for changes recorded without a signed-in device, such as server and scheduled actions. When it is set, the event alone can't reproduce the hash: check that record with 1, 2 and 4 instead.
- **Not QRadar.** QRadar destinations receive CEF: the time is in milliseconds (`rt`), so `created_at` can't be rebuilt, and the rest of the event is JSON in the `msg` field, cut at 2,048 characters, so a long change detail can cut off the `integrity` block. Checks 1, 2 and 4 work for every event whose `integrity` block arrived whole.

## Changes

- **SHA-384 (`hash_version` 2), 2026-12:** Whiteout deployments that have moved to SHA-384 write new admin audit records as `hash_version` 2. Earlier records keep `hash_version` 1 and their SHA-256 hashes. The fields, their canonical form, `seq` and `prev_hash` are unchanged, and both versions are 64 characters long.
