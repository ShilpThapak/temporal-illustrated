# Temporal, illustrated

Interactive visualization of Temporal durable execution — in the style of [The Secret Lives of Data](https://thesecretlivesofdata.com/raft/).

**Live demo:** https://temporal-illustrated.vercel.app/

## Why

I'm studying distributed systems and wanted a Temporal counterpart to my ZooKeeper visualization — one running Workflow Execution (`demo-1`) carried through seven screens: why direct RPC breaks, durable execution, event history + replay, workers/queues/matching, retries/timeouts, signals/queries/updates, and the cluster underneath.

## Sources

- Concepts: [Temporal docs](https://docs.temporal.io/workflows) — [Workflows](https://docs.temporal.io/workflows), [Workers](https://docs.temporal.io/workers), [Task Queues](https://docs.temporal.io/task-queue), [Event History](https://docs.temporal.io/encyclopedia/event-history), [Message passing](https://docs.temporal.io/encyclopedia/workflow-message-passing), [Retry policies](https://docs.temporal.io/encyclopedia/retry-policies), [Activity failures](https://docs.temporal.io/encyclopedia/detecting-activity-failures) / [Workflow failures](https://docs.temporal.io/encyclopedia/detecting-workflow-failures), [Persistence](https://docs.temporal.io/temporal-service/persistence), [Visibility](https://docs.temporal.io/temporal-service/visibility)
- Architecture: [temporalio/temporal `docs/architecture`](https://github.com/temporalio/temporal/tree/main/docs/architecture) (history/matching services, workflow lifecycle)
- Internals color: [Workflow engine principles](https://temporal.io/blog/workflow-engine-principles), [Durable Execution](https://temporal.io/blog/what-is-durable-execution), [Timers & timeouts](https://temporal.io/blog/timers-timeouts-and-the-art-of-waiting-in-temporal)
- Presentation: [The Secret Lives of Data](https://github.com/benbjohnson/thesecretlivesofdata) (© 2013 Ben Johnson, MIT License) — interaction design adapted from there.

## Run locally

python3 -m http.server 8080
# → http://localhost:8080/

No build step; static files only.

## Layout

```
index.html          app shell
app/app.js          chapters (frames), player, SVG rendering
styles/main.css     styling
vercel.json         clean URLs
```

Nexus intentionally out of scope for now (needs namespaces + endpoints as a second axis).
