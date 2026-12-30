import { createDecipheriv, createHash } from "node:crypto";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CANONICAL_ORIGIN, SITE_NAME } from "../../lib/config/site";
import encryptedNotices from "./notice-data.json";
import styles from "./notice.module.css";

export const dynamic = "force-dynamic";

const noticeLinks = new Map([
  ["1-800-MEDICARE (1-800-633-4227)", "tel:+18006334227"],
  ["1-877-486-2048", "tel:+18774862048"],
  ["www.medicare.gov", "https://www.medicare.gov/"],
  [CANONICAL_ORIGIN, CANONICAL_ORIGIN],
]);

const noticeLinkPattern = /(1-800-MEDICARE \(1-800-633-4227\)|1-877-486-2048|www\.medicare\.gov|https:\/\/drsfirst\.com)/;

function renderNoticeText(text) {
  return text.split(noticeLinkPattern).map((part, index) => {
    const href = noticeLinks.get(part);
    return href ? <a key={index} href={href}>{part}</a> : part;
  });
}

async function getNotice(params) {
  const { access } = await params;
  if (access?.length !== 1 || !/^[A-Za-z0-9_-]{43}$/.test(access[0])) notFound();

  // The link holds the key. The public repository contains only its hash and encrypted notice.
  const hash = createHash("sha256").update(access[0]).digest("hex");
  const record = encryptedNotices[hash];
  if (!record) notFound();

  try {
    const key = Buffer.from(access[0], "base64url");
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(record.iv, "base64"), {
      authTagLength: 16,
    });
    decipher.setAuthTag(Buffer.from(record.tag, "base64"));
    const plaintext = Buffer.concat([
      decipher.update(Buffer.from(record.ciphertext, "base64")),
      decipher.final(),
    ]);
    const { notice, clinics } = JSON.parse(plaintext.toString("utf8"));
    return { language: record.language, notice, clinics };
  } catch {
    console.error("Could not read the encrypted ACO notice.");
    notFound();
  }
}

export async function generateMetadata({ params }) {
  const { notice } = await getNotice(params);

  return {
    title: `${notice.title} | ${SITE_NAME}`,
    robots: { index: false, follow: false },
  };
}

export default async function AcoNoticePage({ params }) {
  const { language, notice, clinics } = await getNotice(params);
  const { title, greeting, intro, goals, paragraphs, signOff, clinicHeading } = notice;

  return (
    <div className={styles.page} lang={language}>
      <header className={styles.header}>
        <div className={styles.shell}>
          <Image
            alt={SITE_NAME}
            className={styles.logo}
            src="/logo-white.png"
            width={180}
            height={56}
            preload
          />
        </div>
      </header>
      <main className={`${styles.shell} ${styles.main}`}>
        <article className={styles.notice}>
          <h1>{title}</h1>
          <div className={styles.letter}>
            <p><strong>{greeting}</strong></p>
            <p>{intro}</p>
            <ul>
              {goals.map((goal) => <li key={goal}>{goal}</li>)}
            </ul>
            {paragraphs.map((paragraph) => (
              <p key={paragraph}>{renderNoticeText(paragraph)}</p>
            ))}
            <p>{signOff}<br /><strong>{SITE_NAME}</strong></p>
          </div>
          <section className={styles.clinics} aria-labelledby="clinic-heading">
            <h2 id="clinic-heading">{clinicHeading}</h2>
            <ul role="list">
              {clinics.map(([name, number]) => (
                <li key={name}>
                  <strong>{name}</strong>
                  <a href={`tel:+1${number.replace(/\D/g, "")}`}>{number}</a>
                </li>
              ))}
            </ul>
          </section>
        </article>
      </main>
    </div>
  );
}
