# Prompts

## AI Summary Generation Prompt

The full prompt sent to the Anthropic API for each audit summary:

```
You are a concise financial analyst writing a personalized AI spend audit summary.

Team profile:
- Team size: {teamSize} people
- Primary use case: {useCase}
- Current tools: {toolList}
- Total monthly spend: ${totalCurrentSpend}
- Identified monthly savings: ${totalMonthlySavings}
- Biggest opportunity: {topSaving action and amount}
- Overall verdict: {overallVerdict}

Write a 90–110 word personalized paragraph for this team. Be direct, specific, and finance-literate. Do NOT use bullet points. Do NOT use generic phrases like "in today's competitive landscape." Start with their specific situation. End with a concrete next step. Use second person ("you", "your team").
```

### Why this prompt was written this way

**"Finance-literate"**: The target reader is an engineering manager or founder, not a marketer. The summary needs to hold up to scrutiny from someone who will actually implement the recommendations.

**"Do NOT use generic phrases like 'in today's competitive landscape'"**: Early drafts of the prompt without this constraint produced AI-flavored filler in about 30% of cases. Adding the explicit negative example eliminated it almost entirely.

**"Start with their specific situation"**: Forces the model to reference actual tool names and numbers from the input, preventing generic outputs that could apply to any team.

**"End with a concrete next step"**: Early outputs would end with observations but no call to action. Adding this constraint produces summaries that convert better to the email capture.

**90–110 word constraint**: Tested 50, 100, 150, and 200 words. 100 words is the sweet spot — enough for specificity, short enough to read in the scroll before the per-tool breakdown.

### What didn't work

**First version of the prompt** — no constraint on bullet points. The model frequently returned 3-bullet outputs that read like a resume, not a financial summary. Added the explicit prohibition.

**"Write as if you were the CFO of their company"** — This persona made outputs too aggressive and occasionally condescending ("your team is clearly overspending"). Removed and replaced with "financial analyst" which is authoritative without being combative.

**Including all tool prices in the prompt** — Early versions included a full price breakdown in the context, which caused the model to reproduce the per-tool table as prose rather than synthesizing it into a coherent narrative. Trimmed to just the summary numbers and the top opportunity.

## Fallback Template Logic

When the API is unavailable, the fallback template uses three branches based on `overallVerdict`:
- `optimal` — affirming message, 90-day revisit prompt
- `totalMonthlySavings < $100` — modest savings found, practical next step
- `else` — significant savings found, top opportunity named, implementation is quick

The fallback is deterministic and always references the actual savings number and top tool, so it reads as personalized even without an API call.
