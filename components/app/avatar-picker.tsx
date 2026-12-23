import { AVATARS, type AvatarId } from "@/lib/catalog";
import { Avatar } from "./avatar";
import { Choice } from "./choice";

const NAMES = { f: "Woman", m: "Man" };

export function AvatarPicker({ value, onChange, hideLegend }: { value: AvatarId; onChange: (value: AvatarId) => void; hideLegend?: boolean }) {
  return (
    <Choice
      legend="Pick your avatar"
      hideLegend={hideLegend}
      selected={[value]}
      onPick={onChange}
      className="grid max-w-md grid-cols-4 gap-3"
      optionClassName="aspect-square rounded-full border-4 border-transparent p-0 hover:bg-transparent has-checked:bg-transparent"
      options={AVATARS.map((id) => ({
        value: id,
        label: (
          <>
            <Avatar id={id} className="size-full" />
            <span className="sr-only">
              {NAMES[id[0] as "f" | "m"]} {id[1]}
            </span>
          </>
        ),
      }))}
    />
  );
}
