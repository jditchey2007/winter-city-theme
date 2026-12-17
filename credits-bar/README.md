# credits-bar

A bar above the prompt with two balances:

- **TubeAlfred**: credits remaining. Every TubeAlfred tool result carries
  `billing.credits_remaining`; the bar takes the latest one. A new session starts from the
  newest reading in this machine's transcripts, or shows "no reading yet" until the first
  TubeAlfred call. The value turns amber when TubeAlfred marks it low, and a toast appears at 5 or fewer.
- **Codex**: money remaining on the OpenAI account Codex uses. OpenAI does not let an API key
  read its own prepaid balance (that endpoint needs a browser session), so the bar shows the
  balance set on the cloud environment as `CODEX_BALANCE_USD` (e.g. `12.40`), with
  `CODEX_BALANCE_ASOF` (e.g. `Dec 17`) beside it. Update those two when you top up or check
  the billing page.

Install from a shell:

```
claude plugin install credits-bar --marketplace jditchey2007/winter-city-theme
```
