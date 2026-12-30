# Correcting a page

Thank you for helping. You don't need to know anything about programming, only a free GitHub account.

1. Open the page on [koto-wiki.org](https://koto-wiki.org/) and use the button **Correct this page** at its end. GitHub opens the text of that page.
2. The first time, GitHub asks you to make a copy ("fork") of the texts. Say yes. Nothing on the website changes yet.
3. Correct the text and click **Commit changes…**, then **Propose changes** and **Create pull request**.
4. In the box, say in a sentence **how you know**: "I have played for ten years", "my teacher says…", a book, a link. That helps us most.

GitHub then builds the site with your change and looks for mistakes, such as a link that leads nowhere. A green tick means that all is well. With a red cross, **Details** says what is wrong; correct it in the same pull request. If it is your first one, the check waits until we allow it.

Somebody reads every change before it goes online. After that the page is new within a few minutes. If you would rather only tell us about a mistake, [open an issue](https://github.com/Dawars/koto-wiki/issues/new).

## English or a translation?

**English is the original.** Every other language is translated from it.

- **A fact is wrong** (a string number, a technique, a name): correct the English page. The translations follow.
- **The wording of a translation is wrong** (a typo, a clumsy or mistaken sentence): correct the page in that language. Your correction is recorded and is kept when the page is translated again.

## What the marks in the text mean

| You see | Leave it or change it? |
|---|---|
| `<!-- teachers_sakura#15 -->` | Leave these lines as they are, each on a line of its own. They tie the languages together |
| `(@1747)` after `[Hasegawa 0:42]` | A web address in short form. Leave it. For a new link write the whole address: `[my source](https://…)` |
| `[T]`, `[V]`, `[M]`, `[W]` … | How we know it: [the list](https://koto-wiki.org/en/sources.html#jelek). Please add the right one to a new statement |
| `*sukuizume*` | Japanese words stand in italics, in Hepburn, with a line over long vowels |
| `**In short:**` and tables with \| | Keep the form, change the words |

The Japanese characters beside a word are put in by the program, at the first place on each page. They come from one list, [`data/japanese.tsv`](data/japanese.tsv). If one is wrong, correct it there, once for all pages.

## What we can't take

- Text, scores or pictures that belong to somebody else. Tell us the fact in your own words, and where it comes from.
- Who a living teacher learned from, or private matters of any person.
- "The only right way": where teachers disagree, we write down both.
