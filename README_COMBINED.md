# Living OS Combined Functional Bundle

This archive combines both uploaded zips without intentionally omitting files.

## Primary runnable project

Use the `living-os/` folder as the project root. Its Vite client remains at:

```txt
living-os/client/index.html
living-os/client/src/main.tsx
```

## Added Kimi static build

The `Kimi_Agent_Deployment_64 Gnome Model_v1.zip` contents were added in two places:

```txt
living-os/client/public/kimi-agent-deployment/
living-os/archived-builds/Kimi_Agent_Deployment_64_Gnome_Model_v1/
```

The `client/public/kimi-agent-deployment/` location is functional because Vite copies `client/public` into the built public output.

## Original uploads preserved

Original zip files are also preserved at:

```txt
living-os/_source_archives/
```

## Notes

No hardcoded secret cleanup was performed in this merge. If a GitHub token exists in source/history, rotate it and purge history separately.
