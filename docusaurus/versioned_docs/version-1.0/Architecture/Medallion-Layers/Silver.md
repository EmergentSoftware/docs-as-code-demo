Silver applies three rules to every table:

1. Cast every column to its declared type, and reject rows that fail.
2. Keep the latest version of each business key.
3. Replace source keys with conformed surrogate keys.

Rejected rows land in `silver._rejects` with the rule they failed.
