import { CodeBlock } from "@/components/ui/code-block";

const output = `Checked 128 files in 1.4 s
0 errors, 2 warnings`;

export function CodeBlockPlainOutputExample() {
  return <CodeBlock className="w-full max-w-lg" code={output} copyable={false} />;
}
