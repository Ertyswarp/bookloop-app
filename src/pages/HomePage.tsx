import { Link } from "react-router";
import useApiMessage from "../hooks/useApiMessage";

export default function HomePage() {
  const { message, online } = useApiMessage();

  return (
    <main>
      <h1>Bienvenue sur BookLoop</h1>
      <p>Partagez, prêtez et empruntez des livres.</p>
      <p role="status">
        {online === null ? message : `API ${online ? "connectée" : "hors ligne"} : ${message}`}
      </p>
      <p>
        <Link to="/books">Explorer les livres disponibles</Link>
      </p>
    </main>
  );
}
