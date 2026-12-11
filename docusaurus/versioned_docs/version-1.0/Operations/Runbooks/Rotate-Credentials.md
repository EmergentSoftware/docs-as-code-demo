Pipelines use workload identity federation, so there are no pipeline secrets to rotate.

For the few source systems that still need an API key:

1. Create the new key in the source system.
2. Update it in the key vault. Pipelines read it at run time.
3. Run the pipeline once by hand to confirm it works.
4. Revoke the old key.
