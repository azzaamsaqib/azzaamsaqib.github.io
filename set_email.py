"""Puts your contact email into every page of the site.

Run it once from this folder before uploading:
    python set_email.py
It asks for your email address and replaces the placeholder in all .html files.
"""
import pathlib

PLACEHOLDER = "your.email@example.com"
email = input("Email address to show on the site: ").strip()
if "@" not in email or " " in email:
    raise SystemExit("That doesn't look like an email address. Nothing was changed.")
changed = 0
for page in pathlib.Path(__file__).parent.rglob("*.html"):
    text = page.read_text(encoding="utf-8")
    if PLACEHOLDER in text:
        page.write_text(text.replace(PLACEHOLDER, email), encoding="utf-8")
        changed += 1
print(f"Updated {changed} pages.")
