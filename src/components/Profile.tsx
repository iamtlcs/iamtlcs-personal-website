import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { RefreshCw } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { interpolate } from "@/lib/i18n";
import { certifications } from "@/lib/certifications";

export function Portrait({ priority = false }: { priority?: boolean }) {
  const {
    t: { portfolio: p },
  } = useLanguage();
  const [flipped, flip] = useState(false);
  return (
    <button
      className="portrait"
      aria-pressed={flipped}
      onClick={() => flip(!flipped)}
    >
      <span className="photo">
        <motion.span
          className="photo-frame"
          initial={false}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.45 }}
        >
          <Image
            src="/MyPhoto1.png"
            alt={p.photo}
            fill
            preload={priority}
            sizes="(max-width: 720px) 92vw, 460px"
          />
          {flipped && (
            <Image
              src="/MyPhoto2.png"
              className="reverse"
              alt={p.pudding}
              fill
              sizes="(max-width: 720px) 92vw, 460px"
            />
          )}
        </motion.span>
      </span>
      <span className="caption">
        {flipped ? p.back : p.flip}
        <RefreshCw size={16} aria-hidden />
      </span>
    </button>
  );
}

export function Profile() {
  const {
    t: { home: h, common: c },
  } = useLanguage();
  return (
    <>
      <section className="profile chapter">
        <h2>{h.aboutMe}</h2>
        <div className="prose">
          <p>
            {interpolate(h.aboutParagraph1, {
              cuhk: (
                <a key="school" href="https://www.cuhk.edu.hk/">
                  {h.cuhk}
                </a>
              ),
            })}
          </p>
          <p>{h.aboutParagraph2}</p>
          <p>
            {interpolate(h.aboutParagraph3, {
              linkedIn: (
                <a key="linkedin" href="https://www.linkedin.com/in/iamtlcs">
                  LinkedIn
                </a>
              ),
              github: (
                <a key="github" href="https://github.com/iamtlcs">
                  GitHub
                </a>
              ),
            })}
          </p>
        </div>
        <figure className="profile-quote" lang={h.quote.lang}>
          <blockquote>{h.quote.text}</blockquote>
          <figcaption>
            {interpolate(h.quote.attribution, {
              title: <cite key="title">{h.quote.title}</cite>,
            })}
          </figcaption>
        </figure>
      </section>
      <section className="chapter credentials">
        <h2>{h.techCertifications}</h2>
        <div>
          {certifications.map((cert) => (
            <a
              className="line-item"
              key={cert.code}
              href={cert.link}
              target="_blank"
              rel="noreferrer"
            >
              <Image src={cert.image} alt="" width={45} height={45} />
              <span>{cert.name}</span>
              <small>{cert.inProgress ? c.comingSoon : cert.code}</small>
              <span aria-hidden>↗</span>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
