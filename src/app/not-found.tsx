import { Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/ui/states";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-4xl px-5 pt-10">
      <Empty icon={Compass} title="There is no page at this address" body="The link may be old or mistyped.">
        <ButtonLink href="/book/">Reserve a table</ButtonLink>
        <ButtonLink href="/menu/" look="outline">Read the menu</ButtonLink>
      </Empty>
    </div>
  );
}
