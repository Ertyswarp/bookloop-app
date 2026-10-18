/**
export default function HomePage() {
  return (
    <main>
      <h1>Bienvenue sur BookLoop</h1>
      <p>Partagez, prêtez et empruntez des livres.</p>
    </main>
  );
}
**/

import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

type HealthResponse = {
  status: string;
  service: string;
};

export default function HomePage() {
  const [message, setMessage] = useState("Connexion à l'API...");

  useEffect(() => {
    apiRequest<HealthResponse>("/api/health")
      .then((data) => {
        setMessage(
          `API connectée : ${data.service} (${data.status})`
        );
      })
      .catch(() => {
        setMessage("Impossible de contacter l'API");
      });
  }, []);

  return (
    <main>
      <h1>Bienvenue sur BookLoop</h1>
      <p>Partagez, prêtez et empruntez des livres.</p>
      <p>{message}</p>
    </main>
  );
}
