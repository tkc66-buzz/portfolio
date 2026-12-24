import { getPortfolio } from "@/content/portfolio";
import { ActivitiesOutputGrid } from "@/components/sections/ActivitiesOutputGrid";
import { SectionShell } from "@/components/sections/SectionShell";

export async function ActivitiesSection() {
  const { activities } = await getPortfolio();

  return (
    <SectionShell
      id={activities.id}
      heading={activities.heading}
      icon="/assets/pixel/icons/activities.svg"
      lead="GoやPlatform Engineering、クラウドネイティブをテーマにしたカンファレンス登壇、SRE NEXTなどの技術コミュニティの運営、受賞や資格といった実績を新しい順にまとめています。ボタンで種類ごとに絞り込めます。リンクのあるカードからは、イベントのページや登壇スライドも見られます。"
    >
      <ActivitiesOutputGrid groups={activities.groups} />
    </SectionShell>
  );
}
