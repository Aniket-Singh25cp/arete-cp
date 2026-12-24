# Arete CP

A C++17 competitive programming roadmap with 217 lessons and 256 practice problems. Progress and code drafts stay in the browser.

Run `sh build.sh` first in Bash on Linux or Git Bash on Windows to reconstruct and verify the compiler. Run locally with `python -m http.server 8080 --directory dist` and open http://localhost:8080. After editing curriculum sources run `python content/build.py` and commit the generated dist/catalog.js.

On Vercel, import the repository and choose Other. The included vercel.json runs the compiler assembly step and serves dist. The C++ compiler downloads on first use. Keep the vendor directory and license notices intact.

Based on Antti Laaksonen’s Competitive Programmer’s Handbook, linked at https://cses.fi/book/book.pdf.
