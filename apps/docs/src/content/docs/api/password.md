---
title: Password Protection
description: Lock an inbox with a time-limited password.
---

Inboxes can be optionally protected with a password. Once set, all inbox endpoints require a valid session token.

## Set password

```
POST /inbox/:address/password
```

**Body**

```json
{ "password": "mysecret" }
```

**Response**

```json
{ "success": true, "expiresAt": 1713603600000 }
```

The password expires after `PASSWORD_TTL_HOURS` (default 1 hour). When it expires, the password is cleared — emails are **not** deleted.

## Verify password

```
POST /inbox/:address/verify
```

**Body**

```json
{ "password": "mysecret" }
```

**Response (success)**

```json
{ "verified": true, "token": "<session-token>" }
```

**Response (failure)**

```json
{ "error": "Invalid password" }
```

Store the returned `token` in `sessionStorage` and include it as `Authorization: Bearer <token>` on subsequent requests. For SSE, pass it as `?token=<token>`.

Session tokens are stateless (HMAC-signed) and expire at the same time as the password.

## Inbox self-destruct

```
POST /inbox/:address/expiry
```

**Body**

```json
{ "hours": 2 }
```

Sets the inbox to auto-delete all emails and settings after the given number of hours.

```
DELETE /inbox/:address/expiry
```

Cancels a previously set self-destruct timer.
