import "server-only";

import type { TocItemId } from "@/components/toc";

const CURRENT_YEAR = new Date().getFullYear();

export type ExternalLink = {
  label: string;
  href: string;
};

export type Project = {
  /**
   * Optional in-page anchor id for direct linking (e.g. from Experience evidence hints).
   * Keep stable once published.
   */
  anchorId?: string;
  title: string;
  summary: string;
  role: string;
  tech: string[];
  /** Optional related links (press releases, articles). Rendered as link buttons; don't paste URLs into `summary`. */
  links?: ExternalLink[];
};

export type Skill = {
  label: string;
  /**
   * Years of hands-on experience (preferred).
   * Use integer or half steps (e.g. 3.5).
   */
  years: number;
  /**
   * First year you used this skill in practice (optional).
   * If set, `lastUsedYear` must also be set.
   */
  firstUsedYear?: number;
  /**
   * Last year you used this skill in practice (optional).
   * Use the current year if you still use it.
   * If set, `firstUsedYear` must also be set.
   */
  lastUsedYear?: number;
};

export type SkillCategory = {
  name: string;
  items: Skill[];
};

export type SectionContent = {
  id: TocItemId;
  heading: string;
};

export type Profile = SectionContent & { body: string };
export type WorkEntry = {
  /**
   * Stable key for React lists.
   * Use something public-safe (avoid sensitive internal IDs).
   */
  key: string;
  period: string; // display-only (e.g. "2019–2025"); also parsed for the timeline ("現在" = now)
  /** Timeline lane: main career or side work. Defaults to "main". */
  kind?: "main" | "side";
  company: string; // public-safe label
  /**
   * Exactly one paragraph for the company/organization.
   * Keep it as a single paragraph (avoid line breaks).
   */
  summary: string;
  projects: Project[]; // nested projects under this company
  tech?: string[]; // optional company-level tags
  links?: ExternalLink[]; // optional company-level links
};

export type Work = SectionContent & { items: WorkEntry[] };
export type Skills = SectionContent & { items: Skill[]; categories?: SkillCategory[] };
export type WritingItem = ExternalLink & {
  title?: string;
  year?: string;
  context?: string;
};
export type Writing = SectionContent & { items: WritingItem[] };

export type ActivityImage = {
  src: string;
  alt: string;
  /**
   * Optional CSS `object-position` for the cropped thumbnail (e.g. "top",
   * "center 20%"). Defaults to center; use it to keep the focal point of a
   * portrait/off-center photo in view within the 16:9 card.
   */
  objectPosition?: string;
};

export type ActivityItem = {
  /** Display label for the period (e.g. "2026", "2019-2025"). */
  year: string;
  /**
   * Optional precise event date for sorting, `YYYY-MM-DD` or `YYYY-MM`.
   * When present it takes precedence over `year` so same-year items order by
   * month/day. Falls back to the latest year in `year` when omitted.
   */
  date?: string;
  title: string;
  context?: string;
  /**
   * Optional local visual displayed above the activity text.
   * Store files under `public/assets/` and reference them from `/assets/...`.
   */
  image?: ActivityImage;
  /**
   * Use instead of `image` for two or more visuals: shown uncropped, side by
   * side when featured, and enlargeable in a lightbox.
   */
  images?: ActivityImage[];
  link?: ExternalLink;
  /** Optional slides/deck link shown alongside the primary link. */
  slides?: ExternalLink;
};

enum ActivityGroupName {
  Talks = "Talks",
  Community = "Community",
  Achievements = "Achievements",
}

export type ActivityGroup = {
  name: ActivityGroupName;
  items: ActivityItem[];
};

export type Activities = SectionContent & { groups: ActivityGroup[] };
/** Leg times (`H:MM:SS` / `MM:SS`). Transitions are only part of the total `time`. */
export type RaceSplits = { swim: string; bike: string; run: string };

export type Race = {
  /** Race day (`YYYY-MM-DD`), not the day the report was published. */
  date: string;
  title: string;
  sport: "Triathlon" | "Marathon";
  /** Personal bests are grouped by `sport` + `distance`, so keep labels consistent. */
  distance: string;
  /** Official finish time (`H:MM:SS`). Omit when there is none (e.g. a shortened race). */
  time?: string;
  splits?: RaceSplits;
  summary: string;
  image: ActivityImage;
  link?: ExternalLink;
};

export type Races = SectionContent & { items: Race[] };
export type Contact = SectionContent & { blurb: string; links: ExternalLink[] };

export type Portfolio = {
  profile: Profile;
  work: Work;
  writing: Writing;
  activities: Activities;
  skills: Skills;
  races: Races;
  contact: Contact;
};

function yearsFromRangeInclusive(firstUsedYear: number, lastUsedYear: number): number {
  return Math.max(0, lastUsedYear - firstUsedYear + 1);
}

function skillRange(label: string, firstUsedYear: number, lastUsedYear: number): Skill {
  return {
    label,
    years: yearsFromRangeInclusive(firstUsedYear, lastUsedYear),
    firstUsedYear,
    lastUsedYear,
  };
}

function flattenSkillCategories(categories: SkillCategory[]): Skill[] {
  const byLabel = new Map<string, Skill>();
  for (const cat of categories) {
    for (const skill of cat.items) {
      if (!byLabel.has(skill.label)) byLabel.set(skill.label, skill);
    }
  }
  return [...byLabel.values()];
}

function normalizeSkills(skills: Skills): Skills {
  if (skills.categories && skills.categories.length > 0) {
    return { ...skills, items: flattenSkillCategories(skills.categories) };
  }
  return skills;
}

// Work label conventions:
// - `primary` is the set of public labels for main career entries (render as separate WorkEntry blocks).
// - `side` is the public label for side work (render as its own WorkEntry block).
const WORK_LABELS = {
  primary: ["大手金融系SIer", "独立系SIer", "株式会社Eureka"],
  side: "Startup",
} as const;

export const publicPortfolio: Portfolio = {
  profile: {
    id: "profile",
    heading: "Profile",
    body: "Machine Learning Engineer、Data Scientist、Infrastructure Engineer、Platform Engineer などの職種を経験してきました。現在は株式会社エウレカのProduct Engineerとして、Goでのバックエンド開発を軸に、部署をまたいでデータ分析やMLOpsの開発も担当しています。好きな分野は低レイヤーの技術とパフォーマンスチューニングです。",
  },
  work: {
    id: "work",
    heading: "Work",
    items: [
      {
        key: "company-sier-finance",
        period: "2018-2019",
        company: WORK_LABELS.primary[0],
        summary:
          "新卒入社。3カ月間の新卒システム開発研修では同期の中で優勝を果たす。その後第一希望である国際システム開発事業部に配属。銀行海外支部のための、業務アプリ開発に携わる。",
        projects: [
          {
            anchorId: "project-bank-business-app-development",
            title: "海外銀行業務アプリ開発",
            summary:
              "大手銀行の海外支店向けの業務アプリ開発に携わる。ちょうど内製化の流れもあり、Javaを用いた業務アプリケーションの開発、MySQLを用いたデータベース設計・運用、HTML/CSS/JavaScriptを用いたフロントエンド開発を担当。",
            role: "developer",
            tech: ["Java", "MySQL", "HTML/CSS/JavaScript"],
          },
        ],
      },
      {
        key: "company-sier-independent",
        period: "2019-2022",
        company: WORK_LABELS.primary[1],
        summary:
          "独立系SIerで主にAWSを用いたインフラ基盤構築、API開発、プラットフォーム基盤整備、MLOps基盤構築、などを担当しました。大規模ネットワークの構築やハイブリットSSO認証基盤の構築なども経験しました。エンジニア以外だと情シス業務や採用活動なども経験しました。",
        projects: [
          {
            anchorId: "project-mlops-infra-and-api-development",
            title: "画像認識システムをサーバーレスで実現し、SageMakerを使用したMLOps基盤を構築",
            summary:
              "主にCI/CDパイプラインの構築、API開発、MLOps基盤並びに独自モデルの生成、モニタリング基盤の構築を行いました。",
            role: "developer",
            tech: ["Python", "AWS(Lambda StepFunction DynaboDB SageMaker)"],
          },
          {
            anchorId: "project-next-generation-core-network-development",
            title: "OpenShiftを活用した大規模ネットワークの構築",
            summary:
              "大規模ネットワークの提供を行いました。従来のネットワークとは異なり、柔軟性・拡張性・自動化をKubernetesを使用することで実現しています。それらのInfra部分をOpenShiftとAnsibleで実現しました。",
            role: "developer",
            tech: ["OpenShift", "Python", "Elastic Stack", "Ansible"],
          },
          {
            anchorId: "project-hybrid-sso-auth",
            title: "KeycloatとCognitoを使用したハイブリットSSO認証基盤の構築",
            summary:
              "各サービスで登録とログインが必要という課題がありました。そこで、KeycloakをECSに立てスケールできる横断認証基盤として構築導入を行いました。",
            role: "developer",
            tech: ["Keycloak", "Java", "Node.js", "AWS（Lambda、Cognito、ECSなど）"],
          },
        ],
      },
      {
        key: "company-eureka",
        period: "2022-現在",
        company: WORK_LABELS.primary[2],
        summary: "大規模サービスのBackend領域で、Global Application基盤の開発を担当しています。",
        projects: [
          {
            anchorId: "project-global-application-kr-backend-development",
            title: "Global Application KRのBackend開発",
            summary:
              "Global版Pairsとして日本版とは別で存在していた既存のApplicationをOne ApplicationとしてReplaseし、ReLaunchしました。自分の役割はその韓国展開におけるBack-end開発の主担当です。One Appとして初めてのグローバル展開ということもあり、携わる領域は多岐に渡りました。Back-endの開発だけでなく、時にはBack-endと繋ぎ込みを行うFront-endやインフラ側など担当する内容も幅広く、同時に早く対処することが必要でした。プロジェクトメンバー以外の人にもサポートをもらいながら、認証をはじめとしたサブシステムの開発も行いました。無事韓国版のReLaunchを成功させ、MVP(One Team No Limits Award)を受賞しました。",
            role: "developer",
            tech: ["Go", "AWS", "GCP", "Observability"],
            links: [
              {
                label: "ITmedia",
                href: "https://www.itmedia.co.jp/business/articles/2506/26/news009.html",
              },
            ],
          },
          {
            anchorId: "project-global-application-tw-backend-development",
            title: "Global Application TWのBackend開発",
            summary:
              "Global版Pairsとして日本版とは別で存在していた既存のApplicationをOne ApplicationとしてReplaseしました。韓国版と合わせて台湾版もOne Applicationに統合し、これにてOne Application統合Projectが完了し、日本市場向けと同じサービスレベルの新アプリを複数国に展開する下地を整えることができました。自分はBackendの開発をリードしつつ、終盤はTech Leadとしてチーム全体の開発をリードしました。この期間の貢献も評価され、2026年Q4の4半期MVP(Be the Driver Award)を受賞しました。",
            role: "developer",
            tech: ["Go", "AWS", "GCP", "Observability"],
            links: [
              {
                label: "PR TIMES",
                href: "https://prtimes.jp/main/html/rd/p/000000295.000005528.html",
              },
            ],
          },
        ],
      },
      {
        key: "company-side",
        period: "2023-2026",
        kind: "side",
        company: WORK_LABELS.side,
        summary:
          "サービス立ち上げ初期から技術選定インフラ基盤、アプリケーション基盤、ジョブ基盤の構築、フルスタックのアプリケーション開発を担当しました。",
        projects: [
          {
            anchorId: "project-greenfield-infra-and-full-stack-application-development",
            title: "ゼロからのインフラ基盤構築とフルスタックのアプリケーション開発",
            summary:
              "立ち上げ初期に環境分離と自動化を整え、継続運用できるインフラ基盤をゼロから構築しました。また、フルスタックのアプリケーション開発を担当しました。",
            role: "developer",
            tech: ["AWS", "Google Cloud", "Terraform", "TypeScript"],
          },
          {
            anchorId: "project-job-foundation-development",
            title: "ジョブ実行基盤の構築",
            summary:
              "非同期で動く、スケジュールジョブ基盤、ワーカージョブ基盤をTemporalで構築しました。",
            role: "developer",
            tech: ["Google Cloud", "Terraform", "TypeScript", "Temporal"],
          },
        ],
      },
    ],
  },
  writing: {
    id: "writing",
    heading: "Writing",
    items: [
      {
        label: "Tech Blog",
        context: "Goやパフォーマンスチューニングの話を中心に、業務で得た知見を書いています。",
        href: "https://medium.com/@buzz_tkc",
      },
      {
        label: "Casual Blog",
        context: "読んだ本やMonthlyの振り返りといった日常生活のアウトプットを投稿しています。",
        href: "https://sizu.me/buzz",
      },
      {
        label: "技術書典",
        title: "Real World Platform Engineering: 現場の知恵とノウハウ",
        year: "2024",
        context:
          "Platform Engineeringの現場でのノウハウや導入についてMeetupメンバーで執筆した技術書です。",
        href: "https://techbookfest.org/product/qunTLHG5hLbL91bBX9dqDU?productVariantID=diV811bQsBeU5YfWhtGym0",
      },
      {
        label: "外部メディア",
        title: "CodeZine連載：Platform Engineering入門",
        year: "2024",
        context: "CodeZine（翔泳社）でPlatform Engineeringの入門連載を執筆しました。",
        href: "https://codezine.jp/article/detail/18856",
      },
    ],
  },
  activities: {
    id: "activities",
    heading: "Activities",
    groups: [
      {
        name: ActivityGroupName.Talks,
        items: [
          {
            year: "2020",
            title: "AWS Partner Summit Tokyo",
            context:
              "AWS Partner Summit TokyoにAWS ANGEL DOJOでアライアンス賞を受賞したプロダクトを紹介しました",
            link: {
              label: "開催記事",
              href: "https://aws.amazon.com/jp/blogs/psa/aws-partner-summit-tokyo/",
            },
          },
          {
            year: "2024",
            title: "Developpers Summit",
            context:
              "Developper Summit TokyoにPlatform Engineeringについてオフラインで登壇しました",
            link: {
              label: "DS2024",
              href: "https://event.shoeisha.jp/devsumi/20240215/session/4807",
            },
            image: {
              src: "/assets/activities/devsumi2024.jpeg",
              alt: "Developpers Summit 2024 集合写真",
            },
          },
          {
            year: "2026",
            date: "2026-09-11",
            title: "Go Conference",
            context:
              "Podは生きているのにGoだけが落ちる——GOGCとGOMEMLIMITで追うInvisible OOM Killの謎について登壇しました。",
            link: {
              label: "Go Conference 2026",
              href: "https://gocon.jp/2026/",
            },
            slides: {
              label: "スライド",
              href: "https://speakerdeck.com/tkc66buzz/pod-ha-iki-te-iru-noni-go-dakega-ochiru-gogc-to-gomemlimit-de-ou-invisible-oom-kill-no-nazo",
            },
            image: {
              src: "/assets/activities/gocon2026.jpg",
              alt: "Go Conference 2026 登壇写真",
            },
          },
          {
            year: "2026",
            date: "2026-09-05",
            title: "Product Engineering Conference",
            context:
              "初開催のProduct Enginnering Conferenceで11倍の倍率を通り、プロダクト思考 × 基盤思考をAIで実現するCompound Engineeringについて登壇しました。",
            link: {
              label: "PEC2026",
              href: "https://product-engineering.jp/2026/",
            },
            slides: {
              label: "スライド",
              href: "https://speakerdeck.com/tkc66buzz/purodakuto-shikou-x-kiban-shikou-o-ai-de-jitsugen-suru-compound-engineering",
            },
            image: {
              src: "/assets/activities/pec2026.jpg",
              alt: "Product Engineering Conference 2026 スピーカーTシャツと名札",
              objectPosition: "center 15%",
            },
          },
          {
            year: "2026",
            date: "2026-05-14",
            title: "Cloud Native Kaigi",
            context:
              "CloudNative、Platform Engineering、SRE、3つの人気カンファレンスが共同した、日本最大級の2000人以上が参加するクラウドネイティブカンファレンスに登壇し、PairsのGlobal Re:Architectureについて発表しました。",
            link: {
              label: "CNDK2026",
              href: "https://kaigi.cloudnativedays.jp",
            },
            image: {
              src: "/assets/activities/cnk2026-talk.jpeg",
              alt: "Cloud Native Kaigi 2026 登壇写真",
            },
            slides: {
              label: "スライド",
              href: "https://speakerdeck.com/tkc66buzz/er-zhong-kai-fa-fu-zhai-woone-applicationhua-dejie-kupeazunogurobarure-architectzhan-lue",
            },
          },
        ],
      },
      {
        name: ActivityGroupName.Community,
        items: [
          {
            year: "2024",
            title: "Platform Engineering Kaigi Core Staff",
            context: "日本初となるPlatform Engineeringに関するカンファレンス開催に貢献しました。",
            link: { label: "PEK2024", href: "https://www.cnia.io/pek2024/" },
            image: {
              src: "/assets/activities/pek2024.jpg",
              alt: "Platform Engineering Kaigi 2024 集合写真",
            },
          },
          {
            year: "2019-2025",
            title: "SRE NEXT Core Staff",
            context: "SRE NEXT Core Staffとして、SNS、 会場、 スポンサー、 司会等を担当しました。",
            link: { label: "SRE NEXT", href: "https://sre-next.dev/" },
            image: {
              src: "/assets/activities/srenext2023.jpeg",
              alt: "SRE NEXT 2023 集合写真",
            },
          },
          {
            year: "2022-2025",
            title: "Cloud Native Days Core Staff",
            context: "Cloud Native Daysの配信担当としてハイブリッドイベント開催に貢献しました。",
            link: { label: "CND Home", href: "https://cloudnativedays.jp/" },
            image: {
              src: "/assets/activities/cndt2023.jpeg",
              alt: "Cloud Native Days 2023 配信画像",
            },
          },
        ],
      },
      {
        name: ActivityGroupName.Achievements,
        items: [
          {
            year: "2019",
            title: "新卒のIT研修でシステム開発演習があり、同期で1番を取る。",
          },
          {
            year: "2020",
            title: "第一回AWS ANGEL Dojo アライアンス賞受賞。",
            link: {
              label: "ANGEL Dojo",
              href: "https://aws.amazon.com/jp/blogs/psa/angel-dojo-season1/",
            },
          },
          {
            year: "2021",
            title: "AWS Certified DevOps Engineer - Professional 取得。",
            image: {
              src: "/assets/activities/devops-professional.png",
              alt: "AWS Certified DevOps Engineer - Professional badge",
            },
          },
          {
            year: "2026",
            date: "2026-12",
            title: "株式会社エウレカで2026年Q4の4半期MVP(Be the Driver Award)を受賞しました。",
            context:
              "カンファレンス登壇による社外への技術発信や、チームへの知見共有、採用への協力を評価いただきました。",
            images: [
              {
                src: "/assets/activities/eureka-2026q4-award.png",
                alt: "Be the Driver Award 2026 Q4 受賞バナー",
              },
              {
                src: "/assets/activities/eureka-2026q4-award-comments.png",
                alt: "Be the Driver Award 2026 Q4 推薦コメント",
              },
            ],
          },
          {
            year: "2025",
            title:
              "株式会社エウレカでPairsの韓国展開を成功させ、4半期MVP(One Team No Limits Award)を受賞しました。",
            image: {
              src: "/assets/activities/eureka-2025mvp.jpg",
              alt: "株式会社エウレカ 4半期MVP badge",
            },
          },
        ],
      },
    ],
  },
  skills: {
    id: "skills",
    heading: "Skills",
    items: [],
    categories: [
      {
        name: "Backend",
        items: [
          skillRange("Go", 2022, CURRENT_YEAR),
          skillRange("API Design", 2019, CURRENT_YEAR),
          skillRange("MySQL/PostgreSQL/NoSQL", 2018, CURRENT_YEAR),
          skillRange("Python", 2019, 2022),
        ],
      },
      {
        name: "Platform / Infra",
        items: [
          skillRange("AWS", 2019, CURRENT_YEAR),
          skillRange("Terraform", 2021, CURRENT_YEAR),
          skillRange("Observability", 2019, CURRENT_YEAR),
          skillRange("CI/CD", 2019, CURRENT_YEAR),
          skillRange("GCP", 2022, CURRENT_YEAR),
        ],
      },
      {
        name: "Data / ML",
        items: [skillRange("Data Analysis", 2019, 2022), skillRange("ML Engineer", 2019, 2022)],
      },
      {
        name: "Frontend",
        items: [skillRange("TypeScript", 2023, CURRENT_YEAR)],
      },
    ],
  },
  races: {
    id: "races",
    heading: "Races",
    items: [
      {
        date: "2026-10-11",
        title: "千葉シティトライアスロン",
        sport: "Triathlon",
        distance: "スタンダード",
        time: "3:27:14",
        splits: { swim: "52:01", bike: "1:38:30", run: "45:17" },
        summary:
          "初めてのスタンダードディスタンスを完走しました。バイクを1周多く走ってしまいましたが、最後のランで追い上げました。",
        image: {
          src: "/assets/races/chiba-city-triathlon-2026.jpeg",
          alt: "千葉シティトライアスロンのフィニッシュゲート前で完走メダルをかけた写真",
        },
        link: { label: "参加レポート", href: "https://sizu.me/buzz/posts/5s3e9v4vsaek" },
      },
      {
        date: "2026-09-20",
        title: "大井東京夏マラソン",
        sport: "Marathon",
        distance: "フル",
        time: "4:22:54",
        summary:
          "初めてのフルマラソンで、雨の中を完走しました。年代別2位でしたが、目標のサブ4には届かなかったので再挑戦します。",
        image: {
          src: "/assets/races/oi-tokyo-summer-marathon-2026.jpeg",
          alt: "大井東京夏マラソンで競技場を走っている写真",
        },
        link: { label: "参加レポート", href: "https://sizu.me/buzz/posts/uk1oza1w7oma" },
      },
      {
        date: "2026-06-21",
        title: "木更津トライアスロン",
        sport: "Triathlon",
        distance: "ランのみ 7km",
        summary: "大雨でスイムとバイクが中止になり、7kmのランだけの開催になりました。",
        image: {
          src: "/assets/races/kisarazu-triathlon-2026.jpeg",
          alt: "木更津トライアスロンの看板の前で完走タオルを広げた写真",
        },
        link: { label: "参加レポート", href: "https://sizu.me/buzz/posts/f8s6xwuu3tek" },
      },
      {
        date: "2026-04-25",
        title: "府中多摩川風の道マラソン",
        sport: "Marathon",
        distance: "ハーフ",
        time: "1:58:55",
        summary:
          "初めてのハーフマラソンです。後半は足が動かなくなりましたが、2時間を切って完走しました。",
        image: {
          src: "/assets/races/fuchu-half-marathon-2026.jpeg",
          alt: "府中多摩川風の道マラソンで川沿いを走っている写真",
          objectPosition: "center 48%",
        },
        link: { label: "参加レポート", href: "https://sizu.me/buzz/posts/4s78933hueto" },
      },
      {
        date: "2025-09-28",
        title: "横浜八景島トライアスロンフェスティバル",
        sport: "Triathlon",
        distance: "スプリント",
        time: "1:30:36",
        splits: { swim: "12:32", bike: "43:19", run: "27:42" },
        summary:
          "初めてのトライアスロンです。25mも満足に泳げないところから練習し、スイム500mのS500部門を完走しました。",
        image: {
          src: "/assets/races/yokohama-hakkeijima-triathlon-2025.jpeg",
          alt: "横浜八景島トライアスロンフェスティバルでフィニッシュテープを切る瞬間の写真",
        },
        link: { label: "参加レポート", href: "https://sizu.me/buzz/posts/ez91sk4if8u4" },
      },
    ],
  },
  contact: {
    id: "contact",
    heading: "Contact",
    blurb: "副業・技術相談など、お気軽にご連絡ください",
    links: [
      { label: "X", href: "https://x.com/buzz_tkc" },
      { label: "GitHub", href: "https://github.com/tkc66-buzz" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/takeshi-watananbe-4736a8285/" },
      { label: "Email", href: "worktkc2018@gmail.com" },
    ],
  },
};

function normalizeLinks(links: ExternalLink[]): ExternalLink[] {
  return links.map((link) => {
    if (link.label.toLowerCase() === "email" && !link.href.includes(":")) {
      return { ...link, href: `mailto:${link.href}` };
    }
    return link;
  });
}

const normalizedPublicPortfolio: Portfolio = {
  ...publicPortfolio,
  skills: normalizeSkills(publicPortfolio.skills),
  contact: { ...publicPortfolio.contact, links: normalizeLinks(publicPortfolio.contact.links) },
};

/** Returns portfolio data sourced from committed content only. */
export async function getPortfolio(): Promise<Portfolio> {
  return normalizedPublicPortfolio;
}

// Backwards-compatible named exports (public-only). Prefer getPortfolio().
export const profile = normalizedPublicPortfolio.profile;
export const work = normalizedPublicPortfolio.work;
export const writing = normalizedPublicPortfolio.writing;
export const activities = normalizedPublicPortfolio.activities;
export const skills = normalizedPublicPortfolio.skills;
export const races = normalizedPublicPortfolio.races;
export const contact = normalizedPublicPortfolio.contact;
