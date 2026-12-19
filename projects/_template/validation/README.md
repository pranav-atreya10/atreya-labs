# Testing the model against one real event

The toy model has nothing real to test against. In a real project, this folder holds the test against **one real event**.

## Steps
1. Pick one real past event. Choose it for a reason that does not depend on your model.
2. Write down a **simple rule** your model must beat (for example "nothing changes").
3. Fill in `event.json`, including the pass rule, and **commit it before running anything**. The commit date proves it came first.
4. Run the comparison and report the result, even if the model loses.

Until a test like this passes, the project status stays **"prototype, not validated"**.
