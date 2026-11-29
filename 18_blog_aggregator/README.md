# Documentation for the gator blog aggregator

## What can I do with it?

You can fetch and store posts from any RSS feed you choose to.

> An RSS feed (Really Simple Syndication) is a standardized web file that
automatically delivers real-time updates, headlines, and links from your
favorite websites to a central reader, saving you from visiting each site manually

## Installation

- Use the following command to copy the repo

```bash
git clone https://github.com/gorilaprada/blog_aggregator.git
cd blog_aggregator
```

```bash
npm install
```

## Getting started

- Create a .gatorconfig.json in your home directory - the user and database
information will be stored there. db_url must match the local PostgreSQL
username, port and database name.

```json
{
  "db_url": "postgres://postgres@localhost:5432/gator?sslmode=disable",
  "current_user_name": ""
}
```

- Start with only adding the db_url and leaving the current_user_name blank
like in the example below. We will use the db_url to access the db.

Bottom line is:

1. You have to install PostgreSQL

2. You have to create a db named gator

[Install PostgreSQL](https://www.postgresql.org/download/)
Arch linux users go to:
[Arch wiki](https://wiki.archlinux.org/title/PostgreSQL)

```bash
createdb gator
```

If you do not know how to set up a db locally I recommend this tutorial.
[PostgreSQL Tutorial](https://www3.ntu.edu.sg/home/ehchua/programming/sql/PostgreSQL_GetStarted.html)

- Run these commands to generate database code and apply the database migrations:

```bash
npm run start generate
```

```bash
npm run start migrate
```

- Start using the CLI!

## Starter commands

Create a new user - it will automatically change the current_user_name
to the newly registered user.

```bash
npm run start register john
```

Add an RSS feed

```bash
npm run start addfeed "Hacker News" "https://hnrss.org/newest"
```

Aggregate the feed posts

```bash
npm run start agg 10s
```

List the latest aggregated feed posts

```bash
npm run start browse
```

## Other commands

Login as a previously registered user:

```bash
npm run start login <username>
```

List all registered feeds:

```bash
npm run start feeds
```

Follow an already added feed:

```bash
npm run start follow <feed_url>
```

Unfollow feed:

```bash
npm run start unfollow <feed_url>
```

List feeds the current user is following;

```bash
npm run start following
```
