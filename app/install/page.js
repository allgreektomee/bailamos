import PwaInstallPage from "@/components/PwaInstall";
import { shareMetadata } from "@/lib/shareMeta";

export const metadata = shareMetadata({
  title: "바일라모스 탱고 앱 설치 · BAILAMOS TANGO",
  description: "홈 화면에 바일라모스 탱고를 설치하고 수업 일정과 신청, 이야기를 바로 확인하세요.",
  path: "/install",
});

export default function Page() {
  return <PwaInstallPage />;
}
