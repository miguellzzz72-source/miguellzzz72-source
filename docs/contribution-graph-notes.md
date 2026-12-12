# Contribution graph notes

A quick reference for reading GitHub's contribution graph correctly.

## Author dates vs push dates

The graph is built from commit **author dates**. A commit pushed today with an old author date appears in the older year. This is useful for imported histories, but it also means the calendar does not always show when work was pushed.

## Public vs private contributions

Signed-out visitors only see contributions from public repositories. A signed-in owner can also see contributions from private repositories, which is why the totals can differ between browsers.

## Year selector

The year selector only lists years since the account was created. Backdated commits can still be counted in the calendar totals, but older years may not be selectable in the public profile.

## Activity feed

The activity feed groups push events by month. A single month can show a large number of commits when a repository history is imported or rewritten, even if the commits were authored across a longer period.

## FAQ

**Why do two browsers show different totals?**  
A signed-out visitor sees public contributions only. The account owner also sees private contributions.

**Why does a month show thousands of commits?**  
A repository history imported or rewritten in that month can produce a large grouped activity entry. The calendar still uses each commit's author date.

**Why is an older year missing?**  
The selector only offers years from the account creation year onward, even when backdated commits exist.

## Verifying a profile

For a quick sanity check, compare:

- the yearly totals from the public contribution calendar;
- the signed-in profile totals;
- the commit dates on the default branch of each repository.
