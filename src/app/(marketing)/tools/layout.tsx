import { ToolTopBar } from "@/components/ui/ToolTopBar";

export default function ToolsSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="pb-16 sm:pb-0">
      <ToolTopBar />
      {children}
    </div>
  );
}
