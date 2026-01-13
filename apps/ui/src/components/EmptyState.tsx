const example = `{
  "name": "My Project",
  "refreshSeconds": 2,
  "ports": [{ "port": 3000, "label": "Web" }],
  "http": [{ "url": "http://localhost:3000/health" }],
  "processes": [{ "name": "node" }]
}`;

export default function EmptyState() {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-glow">
      <h2 className="text-xl font-semibold text-white">No profile loaded</h2>
      <p className="mt-2 text-sm text-haze-400">
        Create a <span className="font-mono text-haze-200">station.json</span> in your
        project root or paste an absolute path above.
      </p>
      <pre className="mt-4 overflow-auto rounded-xl border border-white/10 bg-night-900/80 p-4 text-xs text-haze-200">
        {example}
      </pre>
    </section>
  );
}
