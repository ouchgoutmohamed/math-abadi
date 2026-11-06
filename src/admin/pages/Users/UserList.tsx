import React from 'react';
import { Mail, Search, ShieldCheck, ShieldOff, Trash2, Users } from 'lucide-react';
import { AdminPageHeader } from '../../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../../components/AdminStates';
import { useAuth } from '../../context/AuthContext';
import { formatDate, parseFirebaseErrorMessage } from '../../lib/utils';
import type { AdminAuthorization, AdminUser, UserRole } from '../../types';
import { userService } from '../../../lib/firestore';

function getRoleBadgeClasses(role: UserRole) {
  return role === 'admin'
    ? 'bg-success-soft text-success'
    : 'bg-surface-strong text-text-secondary';
}

const UserList = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = React.useState<AdminUser[]>([]);
  const [authorizedEmails, setAuthorizedEmails] = React.useState<AdminAuthorization[]>([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [inviteEmail, setInviteEmail] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [pendingUserId, setPendingUserId] = React.useState<string | null>(null);
  const [pendingAuthorizationEmail, setPendingAuthorizationEmail] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState('');

  const fetchUsers = React.useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const [fetchedUsers, fetchedAuthorizations] = await Promise.all([
        userService.getUsers(),
        userService.getAdminAuthorizations(),
      ]);
      setUsers(fetchedUsers);
      setAuthorizedEmails(fetchedAuthorizations);
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les utilisateurs.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (targetUser: AdminUser, nextRole: UserRole) => {
    if (targetUser.id === currentUser?.uid && nextRole !== 'admin') {
      window.alert('Retirez d’abord les droits admin à partir d’un autre compte administrateur.');
      return;
    }

    const label = targetUser.displayName || targetUser.email || targetUser.uid;

    // SECURITE (audit C-01) : sans adresse email, l'autorisation `adminAuthorizations`
    // ne peut pas etre retiree et la revocation serait annulee a la reconnexion suivante.
    if (!targetUser.email) {
      window.alert(
        'Ce compte n’a pas d’adresse email enregistrée : le changement de rôle ne peut pas être appliqué de façon fiable. Retirez l’autorisation correspondante dans la liste « Emails autorisés ».'
      );
      return;
    }

    const actionLabel =
      nextRole === 'admin'
        ? `Accorder les droits admin à "${label}" ?`
        : `Retirer les droits admin à "${label}" ?\n\nL’autorisation de l’adresse ${targetUser.email} sera également supprimée : l’accès est révoqué immédiatement.`;

    if (!window.confirm(actionLabel)) {
      return;
    }

    setPendingUserId(targetUser.id);
    setSuccessMessage('');

    try {
      await userService.updateUserRole(targetUser.id, nextRole, targetUser.email);
      setUsers((current) =>
        current.map((item) =>
          item.id === targetUser.id
            ? {
                ...item,
                role: nextRole,
                updatedAt: new Date().toISOString(),
              }
            : item
        )
      );
      // Garder la liste des emails autorisés cohérente avec l'action effectuée,
      // puisque les deux vues reflètent désormais la même source de vérité.
      const normalizedEmail = targetUser.email?.trim().toLowerCase() || '';
      setAuthorizedEmails((current) => {
        if (!normalizedEmail) {
          return current;
        }

        if (nextRole !== 'admin') {
          return current.filter((item) => item.email !== normalizedEmail);
        }

        return current.some((item) => item.email === normalizedEmail)
          ? current
          : [
              ...current,
              {
                id: normalizedEmail,
                email: normalizedEmail,
                isActive: true,
                createdByUid: currentUser?.uid,
                updatedAt: new Date().toISOString(),
              } as AdminAuthorization,
            ].sort((left, right) => left.email.localeCompare(right.email, 'fr', { sensitivity: 'base' }));
      });

      setSuccessMessage(
        nextRole === 'admin'
          ? 'Le rôle administrateur a été accordé et l’adresse est désormais autorisée.'
          : 'Les droits administrateur ont été révoqués (rôle et autorisation email).'
      );
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La mise à jour du rôle a échoué.');
    } finally {
      setPendingUserId(null);
    }
  };

  const handleAuthorizeEmail = async (event: React.FormEvent) => {
    event.preventDefault();

    const normalizedEmail = inviteEmail.trim().toLowerCase();
    if (!normalizedEmail) {
      window.alert('Saisissez une adresse email Google à autoriser.');
      return;
    }

    setPendingAuthorizationEmail(normalizedEmail);
    setSuccessMessage('');

    try {
      await userService.authorizeAdminEmail(normalizedEmail, currentUser?.uid);
      setAuthorizedEmails((current) => {
        const nextEntry: AdminAuthorization = {
          id: normalizedEmail,
          email: normalizedEmail,
          isActive: true,
          createdByUid: currentUser?.uid,
          updatedAt: new Date().toISOString(),
        };

        return current.some((item) => item.email === normalizedEmail)
          ? current.map((item) => (item.email === normalizedEmail ? { ...item, ...nextEntry } : item))
          : [...current, nextEntry].sort((left, right) => left.email.localeCompare(right.email, 'fr', { sensitivity: 'base' }));
      });
      setInviteEmail('');
      setSuccessMessage(`L’adresse ${normalizedEmail} obtiendra automatiquement les droits admin à la connexion.`);
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'L’autorisation admin a échoué.');
    } finally {
      setPendingAuthorizationEmail(null);
    }
  };

  const handleRevokeAuthorization = async (email: string) => {
    if (
      !window.confirm(
        `Retirer l’autorisation admin pour "${email}" ?\n\nL’accès administrateur est révoqué immédiatement.`
      )
    ) {
      return;
    }

    setPendingAuthorizationEmail(email);
    setSuccessMessage('');

    // SECURITE (audit C-01) : retirer aussi le rôle sur le profil lié, sinon le badge
    // « Administrateur » resterait affiché pour un compte qui n’a plus aucun droit.
    const linkedUser = users.find((item) => (item.email || '').trim().toLowerCase() === email);

    try {
      await userService.revokeAdminEmail(email, linkedUser?.id);
      setAuthorizedEmails((current) => current.filter((item) => item.email !== email));
      if (linkedUser) {
        setUsers((current) =>
          current.map((item) =>
            item.id === linkedUser.id
              ? { ...item, role: 'user' as UserRole, updatedAt: new Date().toISOString() }
              : item
          )
        );
      }
      setSuccessMessage(`L’accès administrateur a été révoqué pour ${email}.`);
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La suppression de l’autorisation a échoué.');
    } finally {
      setPendingAuthorizationEmail(null);
    }
  };

  const filteredUsers = users.filter((item) =>
    [item.displayName, item.email, item.uid, item.role]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Gestion des administrateurs"
        description="Flux pro: autorisez une adresse email Google, puis le compte devient admin automatiquement à la connexion."
      />

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_380px] gap-4">
        <div className="bg-surface p-4 rounded-2xl border border-border shadow-sm">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
            <input
              type="text"
              placeholder="Rechercher un utilisateur..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="bg-surface rounded-2xl border border-border shadow-sm p-5 flex items-start gap-4">
          <div className="w-10 h-10 rounded-2xl bg-surface-strong flex items-center justify-center text-text-secondary">
            <Users className="w-5 h-5" />
          </div>
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-text-primary">Autorisation automatique</h2>
            <p className="text-sm text-text-secondary">
              Autorisez l’adresse Gmail d’un futur admin avant sa première connexion.
            </p>
            <p className="text-xs text-text-tertiary">
              Quand cette personne se connecte, son profil est promu automatiquement sans édition manuelle de Firestore.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_380px] gap-4">
        <div className="bg-surface rounded-2xl border border-border shadow-sm p-5">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-surface-strong flex items-center justify-center text-text-secondary">
              <Mail className="w-5 h-5" />
            </div>
            <div className="space-y-4 flex-1">
              <div>
                <h2 className="text-sm font-bold text-text-primary">Emails autorisés</h2>
                <p className="text-sm text-text-secondary mt-1">
                  Ces adresses reçoivent automatiquement les droits admin dès la connexion Google.
                </p>
              </div>

              <form onSubmit={handleAuthorizeEmail} className="space-y-3">
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(event) => setInviteEmail(event.target.value)}
                  placeholder="admin@example.com"
                  className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  type="submit"
                  disabled={Boolean(pendingAuthorizationEmail)}
                  className="w-full px-4 py-3 bg-primary text-white rounded-xl text-sm font-bold hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Autoriser cet email
                </button>
              </form>

              <div className="space-y-3">
                {authorizedEmails.length === 0 ? (
                  <div className="rounded-xl bg-surface-muted border border-border-light px-4 py-3 text-sm text-text-secondary">
                    Aucune autorisation automatique configurée.
                  </div>
                ) : (
                  authorizedEmails.map((entry) => {
                    const isPending = pendingAuthorizationEmail === entry.email;

                    return (
                      <div
                        key={entry.email}
                        className="flex items-center justify-between gap-3 rounded-xl bg-surface-muted border border-border-light px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-text-primary break-all">{entry.email}</p>
                          <p className="text-xs text-text-secondary mt-1">
                            Autorisation active
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleRevokeAuthorization(entry.email)}
                          disabled={isPending}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold bg-error-soft text-error hover:bg-error/15 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="w-4 h-4" />
                          Retirer
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-surface rounded-2xl border border-border shadow-sm p-5">
          <h2 className="text-sm font-bold text-text-primary">Flux côté utilisateur</h2>
          <div className="mt-3 space-y-3 text-sm text-text-secondary">
            <p>1. Ajoutez l’adresse email Google ici.</p>
            <p>2. L’utilisateur se connecte sur `/admin/login`.</p>
            <p>3. L’application lui attribue automatiquement le rôle admin et synchronise son profil Firestore.</p>
          </div>
        </div>
      </div>

      {error ? <AdminErrorState message={error} onRetry={() => void fetchUsers()} /> : null}
      {successMessage ? (
        <div className="p-4 rounded-2xl bg-success-soft text-success text-sm font-medium">
          {successMessage}
        </div>
      ) : null}

      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
        {isLoading ? <AdminLoadingState message="Chargement des utilisateurs..." /> : null}
        {!isLoading && !error && filteredUsers.length === 0 ? (
          <AdminEmptyState message="Aucun utilisateur trouvé. Les droits admin peuvent maintenant être préparés par email avant la première connexion." />
        ) : null}

        {!isLoading && !error && filteredUsers.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-muted border-b border-border-light">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">
                  Utilisateur
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">
                  Rôle
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">
                  Dernière connexion
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">
                  Maj
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {filteredUsers.map((profile) => {
                const isCurrentUser = profile.id === currentUser?.uid;
                const isPending = pendingUserId === profile.id;
                const nextRole: UserRole = profile.role === 'admin' ? 'user' : 'admin';

                return (
                  <tr key={profile.id} className="hover:bg-surface-muted transition-all">
                    <td className="px-6 py-4">
                      <div className="font-bold text-text-primary">
                        {profile.displayName || profile.email || profile.uid}
                      </div>
                      <p className="text-xs text-text-secondary mt-1">
                        {profile.email || 'Email absent'}
                        {isCurrentUser ? ' · Compte actuel' : ''}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${getRoleBadgeClasses(
                          profile.role
                        )}`}
                      >
                        {profile.role === 'admin' ? 'Administrateur' : 'Utilisateur'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-text-secondary">
                      {formatDate(profile.lastLoginAt, 'Jamais')}
                    </td>
                    <td className="px-6 py-4 text-sm text-text-secondary">
                      {formatDate(profile.updatedAt || profile.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        disabled={isPending || (isCurrentUser && profile.role === 'admin')}
                        onClick={() => void handleRoleChange(profile, nextRole)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                          profile.role === 'admin'
                            ? 'bg-error-soft text-error hover:bg-error/15'
                            : 'bg-primary text-white hover:bg-primary-hover'
                        }`}
                      >
                        {profile.role === 'admin' ? (
                          <>
                            <ShieldOff className="w-4 h-4" />
                            Retirer admin
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-4 h-4" />
                            Promouvoir admin
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : null}
      </div>
    </div>
  );
};

export default UserList;
