import { IconActivity, IconFileText, IconUsers } from "@tabler/icons-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function TabsWithIconsExample() {
  return (
    <Tabs defaultValue="files" className="w-full max-w-md text-sm">
      <TabsList aria-label="Project">
        <TabsTrigger value="files">
          <IconFileText aria-hidden="true" />
          Files
        </TabsTrigger>
        <TabsTrigger value="people">
          <IconUsers aria-hidden="true" />
          People
        </TabsTrigger>
        <TabsTrigger value="activity">
          <IconActivity aria-hidden="true" />
          Activity
        </TabsTrigger>
      </TabsList>
      <TabsContent value="files">18 files, 42 MB in total.</TabsContent>
      <TabsContent value="people">4 people can edit this project.</TabsContent>
      <TabsContent value="activity">The last change was on December 2, 2026.</TabsContent>
    </Tabs>
  );
}
