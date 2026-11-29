# Chirpy - Boot.dev Learn HTTP Servers project

## Description

Chirpy is an API where you can create and save chirps (i.e. text) in a PostgreSQL
database.

Account creation is supported.

It is written in Typescript.
Uses Drizzle SDK for the database implementation,
JWT (i.e. access tokens) & refresh tokens for user authentication.

## Installation

> Install the server

```bash
git clone https://github.com/gorilaprada/chirpy.git
&& cd chirpy
&& pnpm install
```

> Create a .env file at the directory root

[.env example](.env.template)

**Notes:**

- JWT_SECRET and POLKA_KEY can be whatever you want.

- POLKA_KEY is to simulate a webhook for the validation of a Chirpy Red subscription.
  Not really useful for you.

> Launch the server

```bash
pnpm drizzle-kit generate
&& pn dev
```

## Getting Started

**Description:**
Create a user

**Method + Endpoint:**
POST /api/users

**Body:**

```json
{
  email: <john_doe@email.com>,
  password: 'very_strong_password'
}
```

**Returns:**

```json
{
  id,
  createdAt,
  updatedAt,
  email,
  isChirpyRed,
}
```

---

**Description:**
Login with an already created user

**Method + Endpoint:**
POST /api/login

**Body:**

```json
{
  email: <john_doe@email.com>,
  password: 'very_strong_password'
}
```

**Returns:**

```json
{
  id,
  createdAt,
  updatedAt,
  email,
  isChirpyRed,
  token,
  refreshToken,
}
```

---

**Description:**
Post your first chirp

**Method + Endpoint:**
POST /api/chirps

**Headers:**

```json
{
 Authorization: Bearer <token_from_POST_/api/login_response>,
}
```

**Body:**

```json
{
  body: "Your precious chirp here",
}
```

**Returns:**

```json
{
  id,
  createdAt,
  updatedAt,
  body,
  userId,
}
```

---

**Description:**
Check all chirps || Check your chirps
You can also sort them by date create ascending or descending.

**Method + Endpoint:**
GET /api/chirps ||
GET /api/chirps?authorId=chirp_author_id_here ||
GET /api/chirps?sort=asc ||
GET /api/chirps?authorId=chirp_author_id_here?sort=asc ||

**Returns:**

```json
[
  {
    "body": "Mr President....",
    "createdAt": "2026-08-17T15:08:26.389Z",
    "id": "720fbb7c-61b2-4696-ae31-f37e62cab355",
    "updatedAt": "2026-08-17T15:08:26.389Z",
    "userId": "a8e6326d-cabe-4014-b748-94db4f39b7c1"
  }
]
```

> Those are the basic endpoints!

## If you want to know more about the API

You can check all endpoints below
[See all endpoints](src/index.ts)

You can reference the endpoints handler functions below
[See handlers](src/api)
