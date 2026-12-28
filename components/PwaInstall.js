"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/components/Language";

const InstallContext = createContext(null);

const strings = {
  ko: { nav: "앱 설치하기", title: "바일라모스 탱고 앱 설치", intro: "수업 일정과 신청, 공연 이야기와 명랑만화를 홈 화면에서 바로 만나세요.", button: "홈 화면에 설치", installed: "홈 화면에 설치된 앱으로 이용 중입니다.", android: "갤럭시·안드로이드: Chrome에서 ⋮ 메뉴를 열고 ‘홈 화면에 추가’ 또는 ‘앱 설치’를 선택하세요.", ios: "아이폰·아이패드: Safari에서 공유 버튼을 누르고 ‘홈 화면에 추가’를 선택하세요.", desktop: "PC: Chrome 또는 Edge의 주소창에 앱 설치 아이콘이 표시되면 누르세요.", other: "카카오톡이나 인스타그램 내부 브라우저에서는 설치 메뉴가 없을 수 있습니다. Chrome 또는 Safari에서 열어 주세요.", note: "별도 앱스토어 다운로드가 필요하지 않으며, 홈페이지의 최신 내용이 그대로 반영됩니다.", home: "홈페이지로 돌아가기", cancelled: "설치가 취소되었습니다. 브라우저 메뉴에서도 설치할 수 있습니다." },
  en: { nav: "Install app", title: "Install Bailamos Tango", intro: "Open class schedules, registration, stories and comics from your home screen.", button: "Install on home screen", installed: "You are using the installed app.", android: "Android: Open the Chrome ⋮ menu and choose Add to home screen or Install app.", ios: "iPhone & iPad: In Safari, tap Share, then Add to Home Screen.", desktop: "Computer: In Chrome or Edge, select the install icon in the address bar when available.", other: "If you are using an in-app browser, open this page in Chrome or Safari.", note: "No app store download is required. The app always uses the latest website.", home: "Back to homepage", cancelled: "Installation was cancelled. You can also install from the browser menu." },
  zh: { nav: "安装应用", title: "安装 Bailamos Tango 应用", intro: "从主屏幕直接查看课程、报名、演出故事和漫画。", button: "添加到主屏幕", installed: "您正在使用已安装的应用。", android: "安卓：打开 Chrome 的 ⋮ 菜单，选择添加到主屏幕或安装应用。", ios: "iPhone 或 iPad：在 Safari 中点击分享，再选择添加到主屏幕。", desktop: "电脑：在 Chrome 或 Edge 地址栏出现安装图标时点击。", other: "如果在其他应用的内置浏览器中，请改用 Chrome 或 Safari 打开。", note: "无需应用商店下载，内容与官方网站同步更新。", home: "返回首页", cancelled: "安装已取消。您也可以从浏览器菜单安装。" },
  ja: { nav: "アプリを追加", title: "Bailamos Tango をインストール", intro: "レッスン日程、申し込み、ストーリーや漫画をホーム画面から開けます。", button: "ホーム画面に追加", installed: "インストール済みのアプリを使用しています。", android: "Android：Chrome の ⋮ メニューからホーム画面に追加、またはアプリをインストールを選択します。", ios: "iPhone・iPad：Safari の共有ボタンからホーム画面に追加を選択します。", desktop: "PC：Chrome または Edge のアドレスバーに表示されるインストールアイコンを押します。", other: "アプリ内ブラウザの場合は Chrome または Safari で開いてください。", note: "アプリストアからのダウンロードは不要で、最新のウェブサイトと同期します。", home: "ホームに戻る", cancelled: "インストールはキャンセルされました。ブラウザメニューからも追加できます。" },
  es: { nav: "Instalar app", title: "Instala Bailamos Tango", intro: "Consulta horarios, inscripciones, historias y cómics desde tu pantalla de inicio.", button: "Instalar en la pantalla de inicio", installed: "Estás usando la aplicación instalada.", android: "Android: Abre el menú ⋮ de Chrome y elige Añadir a la pantalla de inicio o Instalar aplicación.", ios: "iPhone y iPad: En Safari, toca Compartir y Añadir a pantalla de inicio.", desktop: "Computadora: Selecciona el icono de instalación en la barra de direcciones de Chrome o Edge si aparece.", other: "Si usas un navegador dentro de otra aplicación, abre esta página en Chrome o Safari.", note: "No requiere una tienda de aplicaciones. El contenido se actualiza junto con la web.", home: "Volver al inicio", cancelled: "Se canceló la instalación. También puedes instalar desde el menú del navegador." },
};

export function PwaProvider({ children }) {
  const [promptEvent, setPromptEvent] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [device, setDevice] = useState("unknown");

  useEffect(() => {
    const media = window.matchMedia("(display-mode: standalone)");
    const update = () => setInstalled(media.matches || window.navigator.standalone === true);
    const detect = () => {
      update();
      const ua = navigator.userAgent;
      const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      setDevice(ios ? "ios" : /Android/.test(ua) ? "android" : "desktop");
    };
    if (window.__bailamosInstallPrompt) setPromptEvent(window.__bailamosInstallPrompt);
    const init = window.requestAnimationFrame(detect);
    const capture = (event) => { event.preventDefault(); setPromptEvent(event); };
    const complete = () => { setInstalled(true); setPromptEvent(null); };
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", complete);
    media.addEventListener?.("change", update);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    }
    return () => {
      window.cancelAnimationFrame(init);
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", complete);
      media.removeEventListener?.("change", update);
    };
  }, []);

  async function install() {
    if (!promptEvent) return false;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      return choice.outcome === "accepted";
    } catch {
      return false;
    } finally {
      setPromptEvent(null);
      window.__bailamosInstallPrompt = null;
    }
  }

  return <InstallContext.Provider value={{ installed, device, canPrompt: Boolean(promptEvent), install }}>{children}</InstallContext.Provider>;
}

export function PwaNavLink({ onClick }) {
  const { lang } = useI18n();
  const context = useContext(InstallContext);
  if (context?.installed) return null;
  return <Link className="nav-pwa-install" href="/install" onClick={onClick}>{(strings[lang] || strings.ko).nav}</Link>;
}

export default function PwaInstallPage() {
  const { lang } = useI18n();
  const words = strings[lang] || strings.ko;
  const { installed, device, canPrompt, install } = useContext(InstallContext);
  const [message, setMessage] = useState("");
  const ordered = device === "ios" ? ["ios", "android", "desktop"] : device === "desktop" ? ["desktop", "android", "ios"] : ["android", "ios", "desktop"];
  return (
    <main className="wrap pwa-install-page">
      <section className="pwa-install-card">
        <img className="pwa-install-icon" src="/icon.png?v=20261219" alt="Bailamos Tango" width="112" height="112" />
        <h1>{words.title}</h1>
        <p>{words.intro}</p>
        {installed ? <p role="status" className="pwa-install-message">{words.installed}</p> : (
          <>
            {canPrompt && <button className="pwa-install-button" type="button" onClick={async () => { if (!(await install())) setMessage(words.cancelled); }}>{words.button}</button>}
            {message && <p role="status">{message}</p>}
            <ul className="pwa-install-steps">{ordered.map((key) => <li key={key}>{words[key]}</li>)}</ul>
            <p className="pwa-install-note">{words.other}</p>
          </>
        )}
        <p className="pwa-install-note">{words.note}</p>
        <Link className="pwa-install-home" href="/">{words.home}</Link>
      </section>
    </main>
  );
}
