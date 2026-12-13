<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## PARALLAX implementation
- Keep the full agency experience on the index route; the brief explicitly requires one scrolling website with in-page navigation.
- Mount lazily loaded R3F scenes on the client-only index route, use local Lightformer lighting, and expose data-scene-ready only after the GLB-backed world has rendered.
- The hero uses procedural architecture and the CC0 Innerscene bust from `src/assets/models/fragmented-head.glb.asset.json`; keep its source and license in the adjacent CREDITS.md.
- Keep animation setup and magnetic buttons in focused studio modules, with reduced-motion handling and non-WebGL fallbacks.
- Use the semantic teal/gold/coral/cream palette; do not reintroduce the former VYRO violet palette.
- Until a receiving address is configured, project enquiries download a plain-text brief and explicitly disclose that nothing is sent or stored; never simulate successful delivery.
