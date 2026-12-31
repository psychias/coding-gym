# Coding Gym

60 practical coding problems in Python for AI engineer interviews, with tests, solutions and 43 short theory lessons: LLMs, agents, chunks, chats and APIs. Each problem says where it comes from: a real interview report, a public list, or practice. Everything runs in the browser. There is nothing to install and no server.

## Put it online with GitHub Pages

1. Create a new repository on GitHub, for example `coding-gym`. With a free account it must be public.
2. Click **Add file > Upload files**, drag all files of this folder into the window (the files, not the zip), and click **Commit changes**.
3. Open **Settings > Pages**. Under **Source**, choose **Deploy from a branch**, then `main` and `/ (root)`, and click **Save**.
4. After a few minutes, the site is at `https://YOUR-NAME.github.io/coding-gym/`.

Or with git, inside this folder:

```
git init -b main
git add .
git commit -m "Coding Gym"
git remote add origin https://github.com/YOUR-NAME/coding-gym.git
git push -u origin main
```

To update an existing site, upload the new files again. They replace the old ones, and your progress stays in the browser.

## Use it on your computer

Double-click `index.html`. You need the internet, because the page loads Python ([Pyodide](https://pyodide.org)) from a CDN.

## Good to know

- Code and progress are saved in the browser, separately for each address. They don't move to another browser or computer.
- Keys: `Ctrl/Cmd + Enter` submits, `Ctrl/Cmd + '` runs the examples, `Ctrl/Cmd + /` makes a comment.

## Files

| File | What is in it |
| --- | --- |
| `index.html`, `style.css`, `app.js` | the website |
| `problems.js` | the problems, tests, solutions and the study plan |
| `theory.js` | the lessons |
| `runner.js` | the Python code that runs the tests |
