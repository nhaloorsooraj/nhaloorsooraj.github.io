#!/usr/bin/env python3
"""Update the publication list from Google Scholar.

"""
import html, json, re, sys, urllib.parse, urllib.request
from pathlib import Path

SCHOLAR_ID = ""        
MY_NAME = "Nhaloor"   

PAGE = Path(__file__).parent / "assets/work/publications.md"
FIELDS = ["title", "authors", "venue", "year", "url"]


def download(url):
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (publication list updater)"})
    with urllib.request.urlopen(request, timeout=30) as reply:
        return reply.read().decode("utf-8", "replace")


def text(fragment):
    return html.unescape(re.sub(r"<[^>]+>", "", fragment)).strip()


def same(title):
    """A title without capitals and punctuation, for comparing."""
    return re.sub(r"\W+", "", title.lower())


def read_scholar(page):
    """Turn a Scholar profile page into (name, papers)."""
    name = re.search(r'id="gsc_prf_in"[^>]*>(.*?)</div>', page, re.S)
    papers = []
    for row in re.findall(r'<tr class="gsc_a_tr">.*?</tr>', page, re.S):
        title = re.search(r'class="gsc_a_at"[^>]*>(.*?)</a>', row, re.S)
        grey = [text(g) for g in re.findall(r'<div class="gs_gray">(.*?)</div>', row, re.S)] + ["", ""]
        year = re.search(r'class="gsc_a_h[^"]*"[^>]*>(\d{4})<', row)
        if title:
            year = year[1] if year else ""
            papers.append({"title": text(title[1]), "authors": grey[0],
                           "venue": re.sub(r",\s*" + (year or "$^") + r"$", "", grey[1]), "year": year, "url": ""})
    return (text(name[1]) if name else ""), papers


def add_doi(paper):
    """Look the paper up on Crossref for its link and full author names."""
    query = urllib.parse.urlencode({"query.bibliographic": paper["title"], "rows": 3})
    try:
        items = json.loads(download("https://api.crossref.org/works?" + query))["message"]["items"]
    except (OSError, ValueError, KeyError):
        return
    for item in items:
        if same(text((item.get("title") or [""])[0])) == same(paper["title"]):
            paper["url"] = "https://doi.org/" + item["DOI"]
            names = [f'{a.get("given", "")} {a.get("family", "")}'.strip() for a in item.get("author", [])]
            if names:
                paper["authors"] = ", ".join(names)
            return


def read_page():
    papers = []
    for block in re.split(r"^  - ", PAGE.read_text(encoding="utf-8").split("\n---\n")[0], flags=re.M)[1:]:
        papers.append({k: json.loads(v) for k, v in re.findall(r'^\s*(\w+): (".*")$', block, re.M)})
    return papers


def write_page(papers):
    top, rest = PAGE.read_text(encoding="utf-8").split("\n---\n", 1)
    top = top.split("\npapers:")[0] + "\npapers:"
    papers.sort(key=lambda p: p.get("year", ""), reverse=True)
    for p in papers:
        lines = [f"{f}: {json.dumps(p.get(f, ''), ensure_ascii=False)}" for f in FIELDS]
        top += "\n  - " + "\n    ".join(lines)
    PAGE.write_text(top + "\n---\n" + rest, encoding="utf-8")


def main():
    if not SCHOLAR_ID:
        sys.exit("Write your Google Scholar ID in SCHOLAR_ID at the top of this file first.")
    try:
        name, found = read_scholar(download(
            f"https://scholar.google.com/citations?user={SCHOLAR_ID}&hl=en&pagesize=100&sortby=pubdate"))
    except OSError as error:
        sys.exit(f"Google Scholar did not answer ({error}).")
    if not name:
        sys.exit("Google Scholar asked for a robot check. ")
    if MY_NAME.lower() not in name.lower():
        sys.exit(f'This profile is of "{name}", not {MY_NAME}. .')

    papers = read_page()
    known = {same(p["title"]) for p in papers}
    new = [p for p in found if same(p["title"]) not in known]
    for paper in new:
        add_doi(paper)
        print("New:", paper["title"])
    if new:
        write_page(papers + new)
    print(f"{len(new)} new, {len(papers) + len(new)} in the list.")


if __name__ == "__main__":
    main()
