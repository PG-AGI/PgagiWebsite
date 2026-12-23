"use client";

import React, { useEffect, useState } from "react";
import styles from "@/styles/app/Career/components/Positions.module.scss";
import Job from "@/utils/job";
import ShimmerCard from "./ShimmerCard";
import { fetchActiveJobPostings } from "@/services/careersService";
import ROUTES from "@/constants/routes";

export const Positions = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const data = await fetchActiveJobPostings();
        setJobs(data);
        setIsLoading(false);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "An unknown error occurred.");
        setIsLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const stripHtml = (html: string): string => {
    if (!html) return "";
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || "";
  };

  const truncateText = (text: string, maxLength: number): string => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + "...";
  };

  if (isLoading) {
    return (
      <section className={styles["positions-section"]}>
        <div className={styles["positions-container"]}>
          <h2 className={styles["positions-heading"]}>Open Positions</h2>
          <p className={styles["positions-subtitle"]}>
            Discover exciting opportunities to join our innovative team and shape the future of AI
          </p>
          <div className={styles["positions-grid"]}>
            {Array.from({ length: 3 }).map((_, index) => (
              <ShimmerCard key={index} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className={styles["positions-section"]}>
        <div className={styles["positions-container"]}>
          <h2 className={styles["positions-heading"]}>Open Positions</h2>
          <p className={styles["positions-subtitle"]}>
            Discover exciting opportunities to join our innovative team and shape the future of AI
          </p>
          <p className={styles["error-message"]}>{error}</p>
        </div>
      </section>
    );
  }

  return (
    <section className={styles["positions-section"]}>
      <div className={styles["positions-container"]}>
        <h2 className={styles["positions-heading"]}>Open Positions</h2>
        <p className={styles["positions-subtitle"]}>
          Discover exciting opportunities to join our innovative team and shape the future of AI
        </p>
        <div className={styles["positions-grid"]}>
          {[...jobs].reverse().map((job) => {
            const plainDescription = stripHtml(job.description);
            const truncatedDescription = truncateText(plainDescription, 110);
            return (
              <div key={job.id} className={styles["positions-card"]}>
                <div className={styles["card-content"]}>
                  <div className={styles["card-details"]}>
                    <h3 className={styles["card-title"]}>{job.title}</h3>
                    <p className={styles["card-description"]}>
                      {truncatedDescription}
                      <a href={ROUTES.JOBS_SLUG(job.id)} className={styles["read-more"]}>
                        Read More
                      </a>
                    </p>
                    <div className={styles["card-tags"]}>
                      <span className={`${styles.tag} ${styles["tag-department"]}`}>
                        {job.department}
                      </span>
                      <span className={`${styles.tag} ${styles["tag-location"]}`}>
                        {job.location}
                      </span>
                      <span className={`${styles.tag} ${styles["tag-type"]}`}>
                        {job.type}
                      </span>
                      {job.numberOfOpenings > 0 && (
                        <span className={`${styles.tag} ${styles["tag-openings"]}`}>
                          {job.numberOfOpenings} {job.numberOfOpenings > 1 ? "Openings" : "Opening"}
                        </span>
                      )}
                    </div>
                  </div>
                  <a
                    href={ROUTES.JOB_APPLICATION_PORTAL}
                    className={`${styles["apply-button"]} df-goal-job-apply-start`}
                    data-fast-goal="job_apply_start"
                    data-df-event="job_apply_start_click"
                    data-df-goal="job_apply_start_click"
                  >
                    Apply Now
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Positions;
