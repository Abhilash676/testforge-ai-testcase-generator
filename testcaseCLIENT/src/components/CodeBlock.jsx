export default function CodeBlock({ value }) {
  // TODO: Render the value with react-syntax-highlighter (Prism) and switch between the
  // TODO: oneLight and vscDarkPlus themes based on the active theme.
  return (
    <pre className="soft-panel overflow-auto p-4 font-mono text-sm">
      {value || "No generated content yet."}
    </pre>
  );
}
