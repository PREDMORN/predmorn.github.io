# Contributing to the PREDMORN website

The site is plain HTML, CSS and JavaScript. There is no build step: GitHub Pages serves the files as they are, and the pages read their content from three data files.

| What you want to change | File |
|---|---|
| Add or edit a publication | `data/publications.json` |
| Add or edit a dataset description | `data/datasets.json` |
| Partner institutions, studies, contact | `data/consortium.json` |
| Page text (home, consortium) | `index.html`, `consortium.html` |
| Colours and layout | `assets/style.css` |

## Adding a publication

1. Open `data/publications.json` on GitHub and click the pencil icon to edit.
2. Copy an existing entry inside `"items": [ ... ]` and change the fields:

```json
{
  "title": "Full article title",
  "authors": "Surname AB, Surname CD, et al.",
  "journal": "Radiotherapy and Oncology",
  "year": 2027,
  "doi": "10.xxxx/xxxxx",
  "pmid": "optional",
  "preprint_doi": "optional",
  "open_access": true,
  "category": "consortium",
  "type": "Original article",
  "note": "One sentence on what the paper reports."
}
```

- `category`: `consortium` for PREDMORN outputs, `related` for work by consortium members that uses or supports PREDMORN.
- Remember the comma between entries. GitHub shows an error if the JSON is invalid.
- Order does not matter; the page sorts by year.

3. Choose **Create a new branch and start a pull request**. A consortium maintainer reviews and merges it.

## Adding a dataset

Datasets are described at **metadata level only**. Never add patient-level data, identifiers, or details not cleared for public release under your local ethics approval and data agreements. Wording on access conditions should match the relevant DTA or MTA.

## Previewing locally

The pages load JSON, so open them through a local server rather than by double-clicking:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Review rules

All changes to `main` go through a pull request with at least one approval from a maintainer. Changes to `main` go live on https://predmorn.github.io within a few minutes.
