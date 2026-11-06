/**
 * OBSOLETE — conserve uniquement pour compatibilite d'import.
 *
 * SECURITE (audit) : ce drapeau accordait le role administrateur a n'importe quel compte
 * authentifie. Il n'est plus lu par aucun code : `AuthContext` s'appuie desormais
 * exclusivement sur `adminAuthorizations/{email}`. Le passer a `true` n'a plus aucun effet.
 *
 * Ce fichier peut etre supprime en meme temps que la fonction `allowAuthenticatedAdminTestAccess()`
 * dans `firestore.rules` et `storage.rules`.
 */
export const ALLOW_AUTHENTICATED_ADMIN_TEST_ACCESS = false;
