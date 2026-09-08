# SDS-Library — File Browser

This adds a small static file browser (index.html + JS + CSS) that fetches the repository tree from the GitHub API and renders an organized, searchable view of files in the SDS-Library repository.

How it works
- index.html loads assets/sds.js
- sds.js calls GitHub API: /repos/:owner/:repo/git/trees/main?recursive=1
- The script builds a nested view of directories and files and provides search and file-type filtering.

To use locally
1. Open index.html in a browser (CORS and GitHub rate limits apply for API calls).
2. Or host with a static server (npm serve, python -m http.server) or enable GitHub Pages for the repo.

Notes
- For private repos or higher rate limits, add an authenticated request (set a token in the script or server-side proxy).
- This is a lightweight UI — you can extend it to show SDS metadata, preview PDFs in-browser, or integrate with a backend.

