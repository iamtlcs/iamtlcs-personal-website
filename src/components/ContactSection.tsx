import { useLanguage } from "@/contexts/LanguageContext";
import { ArrowUpRight } from "lucide-react";

export default function ContactSection() {
  const { t } = useLanguage();
  return (
    <section className="contact-page">
      <div className="eyebrow">{t.portfolio.role}</div>
      <h1>{t.contact.title}</h1>
      <p>{t.portfolio.hello}</p>
      <a className="email" href="mailto:simoncheung2002@gmail.com">
        simoncheung2002@gmail.com <ArrowUpRight aria-hidden />
      </a>
      <div className="socials">
        <a href="https://github.com/iamtlcs">GitHub ↗</a>
        <a href="https://www.linkedin.com/in/iamtlcs">LinkedIn ↗</a>
        <a href="https://discord.com/users/tahithchongluton">Discord ↗</a>
      </div>
    </section>
  );
}
