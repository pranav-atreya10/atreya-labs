# Moving agentcountry into Atreya Labs

Right now `projects/agentcountry/` is a **snapshot**: a copy of the agentcountry files from 19 December 2026, with no Git history, plus one new file, `lab.json`. It lets the lab runner and tests work today. It will go out of date as soon as more work is done on agentcountry.

When you are ready, `scripts/import-agentcountry.sh` replaces the snapshot with the real agentcountry repository, **with all of its Git history** (every commit, date and message). That history is your proof of when things were written, so it is worth keeping.

## Steps

1. **Finish and push your agentcountry work first.** Wait until any Claude session working on agentcountry is done. Then, in the agentcountry folder, commit and push:
   ```
   git status          # nothing should be left uncommitted
   git push
   ```
   Anything not pushed to GitHub will not be imported. (If you ever import from a local folder with `--repo`, it must be a full clone, not a shallow one, or `git subtree` cannot read the history.)

2. **Get a clean atreya-labs checkout.** Commit or stash anything open. The script stops if there are uncommitted changes.

3. **Try it without changing anything:**
   ```
   scripts/import-agentcountry.sh --dry-run
   ```
   It checks that the checkout is clean and that GitHub has the `main` branch, then prints each step. Use another branch name at the end if you need one: `scripts/import-agentcountry.sh --dry-run my-branch`.

4. **Run it for real:**
   ```
   scripts/import-agentcountry.sh
   ```
   It makes three commits: one that removes the snapshot, one that brings in agentcountry with its history (`git subtree add`), and one that puts `lab.json` back. Before the last one it runs all the tests and `node lab/graph/graph.js check`.

5. **Check the result.**
   ```
   git log --oneline --graph | head -20      # agentcountry's old commits are there
   node --test lab/tests/*.test.js
   (cd projects/agentcountry && node --test simulation/tests/*.test.js)
   node lab/graph/graph.js check
   ```
   If the graph check fails, it is usually because agentcountry moved or renamed a file that a graph node points to. Fix the node with `node lab/graph/graph.js add-node --update '{...}'`, then commit. If you want to start over, the script prints a `git reset --hard <commit>` line that undoes everything.

6. **Push atreya-labs** to wherever you keep it.

7. **Archive the old GitHub repo, by hand.** On GitHub, open agentcountry, go to **Settings**, scroll to the bottom ("Danger Zone") and choose **Archive this repository**. Archiving makes it read-only but keeps it public and linkable, so old links still work. First, add a line at the top of its README saying "This project now lives in atreya-labs, in projects/agentcountry." Do not delete it.

8. **From now on, work on agentcountry inside atreya-labs.** Open Claude Code in `atreya-labs/projects/agentcountry` (see rule 10 in `LAB_RULES.md`), not in the old folder. Delete or rename your old local agentcountry folder so you do not edit it by mistake.

## Research questions after the import

Question plans (`research/questions/**`) run on agentcountry through `lab/adapters/agentcountry.js`, which only `require()`s agentcountry's `simulate`, `buildOilNetwork` and `measure`. After the import, the lab tests check that the adapter still gives exactly the same CSV as agentcountry's own `experiment.js`. If the real repo renamed or changed those functions, that test fails: update the adapter (not agentcountry), then run `node lab/run.js --questions` again. The model changes the questions need (`research/MODEL_CHANGES.md`) are meant to be made in agentcountry after this import.

## If you keep working in the old repo for a while

That is fine. Run the import later; it always takes the newest pushed version. If you already imported and then pushed more commits to the old repo, pull them in with:
```
git subtree pull --prefix=projects/agentcountry https://github.com/pranav-atreya10/agentcountry.git main
```
