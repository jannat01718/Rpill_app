import { Switch } from "@/components/ui";

export function MevProtectionToggle({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <div className="rounded-[0.625rem] border border-border bg-[#0d0e10] px-3 py-2.5">
      <Switch
        label="MEV protection"
        description="Keep protection preference independent from trade layout."
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
    </div>
  );
}
