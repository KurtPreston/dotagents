## Background Processes

Leave the machine as you found it. Before reporting that a task is done or handing off, stop every process you started, such as servers, watchers, builds, and test runners, and close pages or browser contexts you opened in a shared browser. If you find orphaned processes from earlier sessions using significant CPU or GPU, stop them and say so. Before taking performance timings, check that nothing else is loading the machine.

### Showing Progress

A long run should show it's still working, so whoever is watching can tell slow from hung. For anything that may take more than a minute or two, say roughly how long it should take, and keep output appearing at least every 30 seconds or so. Keep the tool's own progress reporter rather than silencing it, and use `tee` rather than sending everything to a file. When filtering output, keep the progress lines visible. Scripts that run long should print the step, the count so far, and the time elapsed.
