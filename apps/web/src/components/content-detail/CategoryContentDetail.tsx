import type { Lang } from "@/lib/i18n";
import type {
  CategoryDetail,
  RelatedPlaceholderItem,
} from "@/lib/content/types";
import { RelatedContentProvider } from "./RelatedContentContext";
import { AdmitCardTemplate } from "./templates/AdmitCardTemplate";
import { AdmissionsTemplate } from "./templates/AdmissionsTemplate";
import { AnswerKeyTemplate } from "./templates/AnswerKeyTemplate";
import { CertificateTemplate } from "./templates/CertificateTemplate";
import { ImportantInformationTemplate } from "./templates/ImportantInformationTemplate";
import { NoticeTemplate } from "./templates/NoticeTemplate";
import { OutsourcingTemplate } from "./templates/OutsourcingTemplate";
import { ResultTemplate } from "./templates/ResultTemplate";
import { SyllabusTemplate } from "./templates/SyllabusTemplate";

type Props = {
  detail: CategoryDetail;
  lang?: Lang;
  relatedItems?: RelatedPlaceholderItem[];
  relatedHeading?: string;
};

export function CategoryContentDetail({
  detail,
  lang = "en",
  relatedItems = [],
  relatedHeading,
}: Props) {
  const body = (() => {
    switch (detail.category) {
      case "syllabus":
        return <SyllabusTemplate detail={detail} lang={lang} />;
      case "result":
        return <ResultTemplate detail={detail} lang={lang} />;
      case "admit_card":
        return <AdmitCardTemplate detail={detail} lang={lang} />;
      case "answer_key":
        return <AnswerKeyTemplate detail={detail} lang={lang} />;
      case "admissions":
        return <AdmissionsTemplate detail={detail} lang={lang} />;
      case "certificate":
        return <CertificateTemplate detail={detail} lang={lang} />;
      case "outsourcing":
        return <OutsourcingTemplate detail={detail} lang={lang} />;
      case "important_information":
        return <ImportantInformationTemplate detail={detail} lang={lang} />;
      case "notice":
        return <NoticeTemplate detail={detail} lang={lang} />;
      default:
        return null;
    }
  })();

  return (
    <RelatedContentProvider items={relatedItems} heading={relatedHeading}>
      {body}
    </RelatedContentProvider>
  );
}
