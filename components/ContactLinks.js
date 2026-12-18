"use client";

import { useI18n } from "@/components/Language";
import { channels, contacts } from "@/lib/links";
import { trackEvent } from "@/lib/analytics";

function BrandIcon({ name }) {
  const common = { className: "brand-icon", viewBox: "0 0 24 24", "aria-hidden": "true" };
  if (name === "whatsapp") {
    return (
      <svg {...common}>
        <path
          fill="#25D366"
          d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.41a10 10 0 0 0 4.65 1.18h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm5.76 13.89c-.24.68-1.4 1.25-1.94 1.33-.5.07-1.13.1-1.82-.11-.42-.14-.95-.31-1.64-.6-2.88-1.24-4.76-4.13-4.9-4.32-.14-.19-1.16-1.54-1.16-2.94s.73-2.08 1-2.37c.24-.27.64-.4 1.02-.4h.33c.3.01.44-.02.68.52.24.58.83 2 .9 2.15.07.14.12.31.02.5-.1.19-.14.31-.28.48-.14.17-.3.37-.42.5-.14.14-.28.29-.12.56.16.27.7 1.16 1.51 1.88 1.04.92 1.91 1.21 2.18 1.35.27.14.43.12.59-.07.16-.19.68-.79.86-1.06.18-.27.36-.22.6-.13.24.09 1.54.73 1.8.86.27.13.44.2.51.31.07.11.07.64-.17 1.32z"
        />
      </svg>
    );
  }
  if (name === "wechat") {
    return (
      <svg {...common}>
        <path
          fill="#07C160"
          d="M9.5 3.8C5.36 3.8 2 6.7 2 10.3c0 2.02 1.1 3.82 2.82 5.02L4.2 17.8l2.7-1.35c.8.22 1.66.35 2.6.35.34 0 .67-.02 1-.06a6.2 6.2 0 0 1-.5-2.49c0-3.2 2.91-5.8 6.5-5.8.23 0 .45.01.67.03C16.4 6.16 13.24 3.8 9.5 3.8zM7.5 8.9a.95.95 0 1 1 0 1.9.95.95 0 0 1 0-1.9zm4 0a.95.95 0 1 1 0 1.9.95.95 0 0 1 0-1.9z"
        />
        <path
          fill="#07C160"
          d="M16.5 9.6c-3.04 0-5.5 2.15-5.5 4.8s2.46 4.8 5.5 4.8c.55 0 1.08-.07 1.58-.2l2.32 1.2-.4-1.7c1.2-.86 2-2.15 2-3.6 0-2.65-2.46-4.5-5.5-4.5zm-1.7 3.2a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5zm3.4 0a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5z"
        />
      </svg>
    );
  }
  if (name === "chat") {
    return (
      <svg {...common}>
        <path
          fill="#FEE500"
          d="M12 3C6.48 3 2 6.7 2 11.2c0 2.9 1.9 5.44 4.74 6.9L6 21l3.3-1.8c.86.2 1.76.3 2.7.3 5.52 0 10-3.7 10-8.2S17.52 3 12 3z"
        />
        <path fill="#3C1E1E" d="M8.2 10.2h.2v2.2H8.2zm3.7 0h.2v2.2h-.2zm3.7 0h.2v2.2h-.2z" />
      </svg>
    );
  }
  if (name === "instagram") {
    return (
      <svg {...common}>
        <path
          fill="#E1306C"
          d="M12 7.2A4.8 4.8 0 1 0 12 16.8 4.8 4.8 0 0 0 12 7.2zm0 7.9a3.1 3.1 0 1 1 0-6.2 3.1 3.1 0 0 1 0 6.2z"
        />
        <path
          fill="#E1306C"
          d="M17.4 2.8H6.6A3.8 3.8 0 0 0 2.8 6.6v10.8a3.8 3.8 0 0 0 3.8 3.8h10.8a3.8 3.8 0 0 0 3.8-3.8V6.6a3.8 3.8 0 0 0-3.8-3.8zm2.2 14.6a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2h10.8a2.2 2.2 0 0 1 2.2 2.2v10.8z"
        />
        <circle cx="17.4" cy="6.5" r="1" fill="#E1306C" />
      </svg>
    );
  }
  if (name === "tiktok") {
    return (
      <svg {...common}>
        <path
          fill="#111"
          d="M16.6 2c.25 2.14 1.45 3.83 3.66 4.54.55.17 1.13.27 1.74.3v3.46a9.66 9.66 0 0 1-5.35-1.65v6.87A6.45 6.45 0 1 1 10.2 9.1c.34 0 .66.03.99.08v3.56a3.1 3.1 0 0 0-.99-.16 2.95 2.95 0 1 0 2.95 2.95V2h3.45z"
        />
      </svg>
    );
  }
  if (name === "youtube") {
    return (
      <svg {...common}>
        <path
          fill="#FF0033"
          d="M22 12.2s0-3.2-.4-4.6c-.2-.9-.9-1.6-1.8-1.8C18.2 5.4 12 5.4 12 5.4s-6.2 0-7.8.4c-.9.2-1.6.9-1.8 1.8C2 9 2 12.2 2 12.2s0 3.2.4 4.6c.2.9.9 1.6 1.8 1.8 1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.4.4-4.6.4-4.6z"
        />
        <path fill="#fff" d="M10 9.2v6l5.2-3z" />
      </svg>
    );
  }
  if (name === "facebook") {
    return (
      <svg {...common}>
        <path
          fill="#1877F2"
          d="M14.2 21v-7.2h2.4l.4-2.8h-2.8V9.3c0-.8.2-1.4 1.4-1.4H17V5.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2h-2.5v2.8H11V21h3.2z"
        />
      </svg>
    );
  }
  if (name === "x") {
    return (
      <svg {...common}>
        <path
          fill="#000"
          d="M17.53 3h3.1l-6.77 7.74L21.9 21h-6.23l-4.88-6.38L5.2 21H2.1l7.24-8.28L2.1 3h6.39l4.41 5.83L17.53 3zm-1.09 16.13h1.72L7.63 4.78H5.79l10.65 14.35z"
        />
      </svg>
    );
  }
  if (name === "messenger") {
    return (
      <svg {...common}>
        <path
          fill="#0084FF"
          d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.44 3.14 7.17.16.14.26.35.27.57l.05 1.78c.02.57.6.94 1.12.71l1.99-.88c.17-.07.36-.09.54-.04 1.22.33 2.52.51 3.89.51 5.64 0 10-4.13 10-9.7S17.64 2 12 2z"
        />
        <path
          fill="#fff"
          d="M5.99 14.54l2.94-4.66c.47-.74 1.47-.93 2.17-.4l2.34 1.75c.21.16.5.16.71 0l3.16-2.4c.42-.32.97.18.69.63l-2.93 4.66c-.47.74-1.47.93-2.17.4l-2.34-1.75a.59.59 0 0 0-.71 0l-3.16 2.4c-.42.32-.97-.18-.7-.63z"
        />
      </svg>
    );
  }
  if (name === "kakao") {
    return (
      <svg {...common}>
        <rect x="3" y="3" width="18" height="18" rx="4" fill="#FEE500" />
        <path
          fill="#3C1E1E"
          d="M12 6.2c-2.6 0-4.7 2.1-4.7 4.7 0 3.4 4.2 6.9 4.4 7.1.2.2.4.2.6 0 .2-.2 4.4-3.7 4.4-7.1 0-2.6-2.1-4.7-4.7-4.7zm0 6.5a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6z"
        />
      </svg>
    );
  }
  if (name === "tistory") {
    return (
      <svg {...common}>
        <rect x="3" y="3" width="18" height="18" rx="4" fill="#FF5A4A" />
        <path fill="#fff" d="M6.8 7.6h8.2v2.2h-3v6.6H9.8V9.8H6.8z" />
        <circle cx="17.1" cy="8.7" r="1.4" fill="#fff" />
      </svg>
    );
  }
  if (name === "google") {
    return (
      <svg {...common}>
        <path
          fill="#EA4335"
          d="M12 2.2A7.2 7.2 0 0 0 4.8 9.4c0 5.3 6.2 11.8 6.5 12.1.4.4 1 .4 1.4 0 .3-.3 6.5-6.8 6.5-12.1A7.2 7.2 0 0 0 12 2.2zm0 9.8a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z"
        />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <rect x="3" y="3" width="18" height="18" rx="4" fill="#03C75A" />
      <path fill="#fff" d="M8 16.2V7.8h2.1l2.9 5.2V7.8H16v8.4h-2.1l-2.9-5.2v5.2H8z" />
    </svg>
  );
}


export function openOnPhone(event) {
  const phone = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  if (!phone) return;
  event.preventDefault();
  window.location.assign(event.currentTarget.dataset.phoneHref || event.currentTarget.href);
}

export { BrandIcon };

export function ContactBoards() {
  const { t } = useI18n();
  const contactLabel = (item) => {
    if (item.labelKey) return t(item.labelKey);
    if (item.icon === "chat") return t("openChat");
    return item.name;
  };
  return (
    <>
      <div className="contact-block">
        <p className="contact-label">{t("reach")}</p>
        <div className="contact-grid two">
          {contacts.map((item) => (
            <a key={item.name} href={item.href} target="_blank" rel="noreferrer" onClick={() => trackEvent("contact_click", { channel: item.icon })}>
              <BrandIcon name={item.icon} />
              {contactLabel(item)}
              {item.note ? <span>{item.note}</span> : null}
            </a>
          ))}
        </div>
      </div>
      <div className="contact-block">
        <p className="contact-label">{t("channels")}</p>
        <div className="contact-grid two">
          {channels.map((item) => (
            <a
              key={item.name}
              href={item.href}
              data-phone-href={item.phoneHref}
              target="_blank"
              rel="noreferrer"
              onClick={(event) => { trackEvent("outbound_click", { channel: item.icon }); openOnPhone(event); }}
            >
              <BrandIcon name={item.icon} />
              {item.labelKey ? t(item.labelKey) : item.name}
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
