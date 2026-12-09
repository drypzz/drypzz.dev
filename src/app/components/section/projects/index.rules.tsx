"use client";

import { useEffect, useState } from "react";
import { ref, onValue } from "firebase/database";

import { db } from "@/app/database/config";
import { DEMO_PROJECTS } from "@/app/utils/demoData";
import type { Project } from "@/app/utils/props";

const hasFirebaseConfig = Boolean(
  process.env.NEXT_PUBLIC_DATABASE_URL && process.env.NEXT_PUBLIC_PROJECT_ID
);

const useDemoData = !hasFirebaseConfig && process.env.NODE_ENV !== "production";

const useProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!hasFirebaseConfig) {
      if (useDemoData) {
        setProjects(DEMO_PROJECTS);
      } else {
        setError(true);
      }
      setLoading(false);
      return;
    }

    const projectsRef = ref(db, "projects");

    const unsubscribe = onValue(
      projectsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();

          const formatted: Project[] = Object.entries(data).map(([key, value]: [string, any]) => ({
            id: key,
            ...value,
            techs: value.techs || [],
            views: value.views || 0,
          }));

          setProjects(formatted);
          setError(false);
        } else {
          setProjects([]);
          setError(false);
        }

        setLoading(false);
      },
      (errorObject) => {
        console.error("The read failed: " + errorObject.name);
        setLoading(false);
        setError(true);
      }
    );

    return () => unsubscribe();
  }, []);

  return { projects, loading, error };
};

export default useProjects;
