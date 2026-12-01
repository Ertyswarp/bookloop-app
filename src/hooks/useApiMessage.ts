import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

/** Message d'accueil de l'API (GET /api) : vérifie que le front joint le back. */
export default function useApiMessage() {
  const [message, setMessage] = useState("Connexion à l'API...");
  const [online, setOnline] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;

    apiRequest<{ ok: boolean; message: string }>("/api")
      .then((data) => {
        if (!active) return;
        setMessage(data.message);
        setOnline(data.ok);
      })
      .catch(() => {
        if (!active) return;
        setMessage("Impossible de contacter l'API");
        setOnline(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { message, online };
}
