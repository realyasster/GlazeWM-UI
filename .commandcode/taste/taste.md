# Taste

## Environment & Workflow
- Release versioning: bump the patch number to equal the changelog entry count (1.0.NN where NN = number of items in the changelog for the release). Confidence: 0.7
- Do NOT add "Co-authored-by: CommandCodeBot" trailers to git commits; commit messages must be unsigned (no bot attribution trailers). Confidence: 0.9
- User develops/runs projects on Windows; country-flag emoji (🇹🇷 etc.) don't render in Windows fonts — avoid emoji-based UI glyphs that Windows lacks (e.g. use inline SVG fallbacks). Confidence: 0.7

## Communication
- User communicates in Turkish; respond in Turkish (code and technical identifiers can stay in English). Confidence: 0.75

## UI / Product Quality
- In app previews/visualizations, show real live data from the actual system (e.g. real window layout from GlazeWM) rather than hardcoded mock/staged examples; mock is acceptable only as a fallback when live data is unavailable. Confidence: 0.65
