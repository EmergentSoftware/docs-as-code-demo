**Alert:** `nightly-batch failed`

1. Open the failed run from the alert link.
2. Find the failing step. If it's **Schema changed**, contact the source owner; don't force the load.
3. For a timeout or transient error, rerun the failed step only.
4. Confirm the new `_load_id` in Bronze with the query in [Bronze](../../Architecture/Medallion-Layers/Bronze.md).
5. Note the cause on the work item and close it.
