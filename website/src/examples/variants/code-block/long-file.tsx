import { CodeBlock } from "@/components/ui/code-block";

const code = `{
  "name": "harbor-web",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "test": "vitest run",
    "lint": "eslint ."
  },
  "engines": {
    "node": ">=22"
  }
}
`;

export function CodeBlockLongFileExample() {
  return (
    <CodeBlock
      className="w-full max-w-lg"
      code={code}
      filename="package.json"
      language="json"
      showLineNumbers
      maxHeight={220}
    />
  );
}
