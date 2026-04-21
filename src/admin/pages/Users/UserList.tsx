import React from 'react';
import { Search, ShieldCheck, ShieldOff, Users } from 'lucide-react';
import { AdminPageHeader } from '../../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../../components/AdminStates';
import { useAuth } from '../../context/AuthContext';
import { formatDate, parseFirebaseErrorMessage } from '../../lib/utils';
import type { AdminUser, UserRole } from '../../types';
import { userService } from '../../../lib/firestore';

function getRoleBadgeClasses(role: UserRole) {
  return role === 'admin'
    ? 'bg-success-soft text-success'
    : 'bg-surface-strong text-text-secondary';
}

const UserList = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = React.useState<AdminUser[]>([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [pendingUserId, setPendingUserId] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState('');

  const fetchUsers = React.useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      setUsers(await userService.getUsers());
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
    const actionLabel =
      nextRole === 'admin'
        ? `Accorder les droits admin à "${label}" ?`
        : `Retirer les droits admin à "${label}" ?`;

    if (!window.confirm(actionLabel)) {
      return;
    }

    setPendingUserId(targetUser.id);
    setSuccessMessage('');

    try {
      await userService.updateUserRole(targetUser.id, nextRole);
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
      setSuccessMessage(
        nextRole === 'admin'
          ? 'Le rôle administrateur a été accordé.'
          : 'Le rôle administrateur a été retiré.'
      );
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La mise à jour du rôle a échoué.');
    } finally {
      setPendingUserId(null);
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
        description="Méthode propre: chaque personne se connecte une première fois, puis un admin lui accorde l’accès ici."
      />

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-4">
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
            <h2 className="text-sm font-bold text-text-primary">Flux recommandé</h2>
            <p className="text-sm text-text-secondary">
              Le futur admin doit se connecter une première fois pour créer son profil dans la collection users.
            </p>
            <p className="text-xs text-text-tertiary">
              Ensuite, promouvez son compte ici. Le bypass temporaire doit rester désactivé en usage normal.
            </p>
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
          <AdminEmptyState message="Aucun utilisateur trouvé. Chaque futur admin doit se connecter une première fois." />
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
