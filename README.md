# Arete CP

A C++17 competitive programming roadmap with 217 CP lessons and 38 Java DSA lessons and 256 practice problems. Progress and code drafts stay in the browser.

Run `sh build.sh` first in Bash on Linux or Git Bash on Windows to reconstruct and verify the compiler. Run locally with `python -m http.server 8080 --directory dist` and open http://localhost:8080. After editing curriculum sources run `python content/build.py` and commit the generated dist/catalog.js.

On Vercel, import the repository and choose Other. The included vercel.json runs the compiler assembly step and serves dist. The C++ compiler downloads on first use. Keep the vendor directory and license notices intact.

Based on Antti Laaksonen’s Competitive Programmer’s Handbook, linked at https://cses.fi/book/book.pdf.

Java lessons follow an adapted Striver A2Z order. Copy the complete Main class into a Java 17+ compiler. Both tracks use local completion gates. Use the profile dialog to export a backup.

Vercel serves api/profile.js as a Node function for user-initiated public profile reads. Only enter public usernames. Codeforces checks at most 5,000 submissions. LeetCode shows a public total and matches recent accepts only. External endpoints may rate-limit requests. No credentials are required. The local Python server serves static files only.
