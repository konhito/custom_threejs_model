"use client";

import { useEffect, useState } from "react";
import { Lock, Check } from "lucide-react";
import { useTranslation } from "@/lib/useTranslation";
import styles from "./AchievementGallery.module.css";

const BADGES = [
  { id: "firstFlip", position: "first" },
  { id: "explorer", position: "explorer" },
  { id: "botanist", position: "botanist" },
  { id: "speedReader", position: "speedReader" },
];

export default function AchievementGallery() {
  const { t, locale } = useTranslation();
  const [earnedBadges, setEarnedBadges] = useState([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem("earnedBadges") || "[]");
      if (Array.isArray(saved)) setEarnedBadges(saved.filter(id => BADGES.some(badge => badge.id === id)));
    } catch {
      setEarnedBadges([]);
    }
  }, []);

  const earnedCount = earnedBadges.length;

  return (
    <section className={styles.section} aria-labelledby="achievement-title">
      <div className={styles.heading}>
        <div>
          <h2 id="achievement-title">{t("gamePilot.ui.achievementsTitle")}</h2>
          <p>{t("gamePilot.ui.achievementsIntro")}</p>
        </div>
        <span className={styles.count} role="status" aria-live="polite">
          {t("gamePilot.ui.achievementsCount", { count: earnedCount })}
        </span>
      </div>

      <div className={styles.grid}>
        {BADGES.map(({ id, position }) => {
          const localized = t(`gamePilot.badges.${id}`);
          const [name, description] = Array.isArray(localized) ? localized : [id, ""];
          const earned = earnedBadges.includes(id);
          const status = earned ? t("gamePilot.ui.badgeEarned") : t("gamePilot.ui.badgeLocked");

          return (
            <article
              key={id}
              className={`${styles.badge} ${earned ? styles.earned : styles.locked}`}
            >
              <span className={`${styles.medal} ${styles[position]}`} aria-hidden="true" />
              <span className={styles.badgeName}>{name}</span>
              <span className={styles.description}>{description}</span>
              <span className={styles.status}>
                {earned ? <Check aria-hidden="true" size={15} /> : <Lock aria-hidden="true" size={14} />}
                {status}
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}
