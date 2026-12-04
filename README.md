# ICTW 353 Quiz

Practice quizzes for Data Communication and Networking (University of Education, Winneba), built with React (Vite) and Tailwind CSS.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. On vercel.com choose Add New, Project, then import the repository.
3. Vercel detects Vite automatically (build command `npm run build`, output directory `dist`). Click Deploy.

## Where the questions live

Each source PDF has its own file in `src/data/`:

| File | Source |
| --- | --- |
| `ictw353-2024.json` | End-of-semester exam 2023/2024 |
| `ictw353-2022.json` | End-of-semester exam 2021/2022 |
| `ictw353-2023.json` | End-of-semester exam 2022/2023 |
| `midsem-2024.json` | Mid-sem Vclass attempt review |
| `networking-review.json` | Networking review questions (chapters 1 to 4, subnetting, IP addressing) |

`src/data/quizzes.js` imports them all and builds the combined mega quiz (duplicates removed).

### Question format

```json
{ "section": "Section A", "q": "Question text", "options": ["A", "B", "C", "D"], "answer": 2, "explanation": "Why." }
```

- `answer` is the index of the correct option. Use an array such as `[0, 2]` for select-all questions.
- A question with no `options` and a string `answer` is a short-answer / essay question with a model answer.
- Optional `key` marks the same question across files so the mega quiz keeps only one copy.
