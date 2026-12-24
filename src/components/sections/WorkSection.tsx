import { getPortfolio } from "@/content/portfolio";
import { SectionShell } from "@/components/sections/SectionShell";
import { WorkTimeline } from "@/components/sections/WorkTimeline";
import { buildWorkTimelineVm } from "@/components/sections/workTimelineVm";

export async function WorkSection() {
  const { work } = await getPortfolio();
  const vm = buildWorkTimelineVm(work.items);

  return (
    <SectionShell
      id={work.id}
      heading={work.heading}
      icon="/assets/pixel/icons/work.svg"
      lead="2018年に新卒で入社してから現在までの経歴を、本業（MAIN）と副業（SIDE）に分けてタイムラインにまとめました。バーを選ぶと、その会社での役割や使った技術、担当したプロジェクトが表示されます。守秘義務などへの配慮から、一部の社名や業務の詳細はぼかして記載しています。"
    >
      <WorkTimeline vm={vm} />
    </SectionShell>
  );
}
