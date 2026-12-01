import PropTypes from "prop-types";

/**
 * React 19 n'exécute plus `Component.propTypes` : on appelle donc
 * PropTypes.checkPropTypes nous-mêmes, en développement uniquement.
 * Une prop invalide (par exemple un livre reçu de l'API sans `title`)
 * affiche un avertissement dans la console du navigateur.
 */
export function checkProps(
  propTypes: Record<string, PropTypes.Validator<unknown>>,
  props: object,
  componentName: string
): void {
  if (import.meta.env.DEV) {
    PropTypes.checkPropTypes(propTypes, props, "prop", componentName);
  }
}

/** Forme d'un livre telle que renvoyée par l'API. */
export const bookShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  author: PropTypes.string.isRequired,
  genre: PropTypes.string,
  condition: PropTypes.string.isRequired,
  photoUrl: PropTypes.string,
  status: PropTypes.oneOf(["AVAILABLE", "LOANED", "HIDDEN"]).isRequired,
});
