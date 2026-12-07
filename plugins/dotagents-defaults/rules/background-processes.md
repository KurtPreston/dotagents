## Background Processes

Tear down every background process you start (servers, watchers, builds, test runners) and close browser pages/contexts you opened before finishing or handing off. Stop orphaned processes from earlier sessions if they use significant CPU/GPU and say so; check machine load before taking timings.

### Showing Progress

For commands expected to run longer than a minute or two, estimate the duration up front and keep progress visible (output at least every ~30s via the tool's reporter, `tee`, or periodic step/count/elapsed lines) rather than silencing or redirecting everything to a file.

