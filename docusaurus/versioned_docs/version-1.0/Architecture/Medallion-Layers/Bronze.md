Bronze tables are append-only. Each load adds a `_load_id` and `_loaded_at` column so a bad load can be found and replayed.

```sql
SELECT _load_id, COUNT(*) AS row_count
FROM bronze.crm_contacts
GROUP BY _load_id
ORDER BY MAX(_loaded_at) DESC;
```
