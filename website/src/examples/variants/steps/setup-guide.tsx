import { CodeBlock } from "@/components/ui/code-block";
import { Step, Steps } from "@/components/ui/steps";

export function StepsSetupGuideExample() {
  return (
    <Steps aria-label="Install Aback UI" className="w-full max-w-lg">
      <Step title="Add the project files" description="Run this once in your project folder.">
        <CodeBlock className="mt-2" language="bash" code="npx aback-ui@latest init" />
      </Step>
      <Step title="Add a component" description="Its source is copied into your project.">
        <CodeBlock className="mt-2" language="bash" code="npx aback-ui@latest add button" />
      </Step>
    </Steps>
  );
}
