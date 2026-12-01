import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import useAuth from "../hooks/useAuth";
import * as favoriteService from "../services/favoriteService";
import { FavoritesContext } from "./favoritesContext";

/*
  Who owns the list right now:
  - "pending"  the saved session is still being checked
  - "guest"    not signed in: favorites live on this device
  - "user:7"   signed in: favorites live in the database
  When the owner changes (login, logout, signup) we load the right list.
  On login, guest favorites are sent to the account once and then removed.
*/
function getOwnerKey(user, authLoading) {
  if (authLoading) return "pending";
  return user ? `user:${user.id}` : "guest";
}

const NOTICE_MS = 4000;

export default function FavoritesProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const ownerKey = getOwnerKey(user, authLoading);
  const isGuest = ownerKey === "guest";

  const [state, setState] = useState({ ownerKey: null, items: [], loading: true, error: null });
  const [reloadCount, setReloadCount] = useState(0);
  const [pendingIds, setPendingIds] = useState(() => new Set());
  const [notice, setNotice] = useState("");

  // The owner changed: start from the right list (adjusting state during
  // render is React's recommended way to reset state when an input changes)
  if (state.ownerKey !== ownerKey) {
    setState(
      ownerKey === "guest"
        ? { ownerKey, items: favoriteService.getGuestFavorites(), loading: false, error: null }
        : { ownerKey, items: [], loading: true, error: null }
    );
  }

  // Signed in: load from the server (and merge guest favorites first)
  useEffect(() => {
    if (!ownerKey.startsWith("user:")) return;

    const controller = new AbortController();
    const guestIds = favoriteService.getGuestFavorites().map((university) => university.id);

    const load =
      guestIds.length > 0
        ? favoriteService.syncFavorites(guestIds, { signal: controller.signal }).then((items) => {
            favoriteService.clearGuestFavorites(); // merged: never send them twice
            return items;
          })
        : favoriteService.getFavorites({ signal: controller.signal });

    load
      .then((items) => {
        setState((previous) =>
          previous.ownerKey === ownerKey ? { ...previous, items, loading: false, error: null } : previous
        );
      })
      .catch((error) => {
        if (controller.signal.aborted || error.name === "AbortError") return;
        setState((previous) =>
          previous.ownerKey === ownerKey ? { ...previous, loading: false, error } : previous
        );
      });

    return () => controller.abort();
  }, [ownerKey, reloadCount]);

  // Hide the notice after a few seconds
  useEffect(() => {
    if (!notice) return;
    const timerId = setTimeout(() => setNotice(""), NOTICE_MS);
    return () => clearTimeout(timerId);
  }, [notice]);

  const reload = useCallback(() => {
    setState((previous) => ({ ...previous, loading: true, error: null }));
    setReloadCount((count) => count + 1);
  }, []);

  const favoriteIds = useMemo(
    () => new Set(state.items.map((university) => university.id)),
    [state.items]
  );
  const isFavorite = useCallback((id) => favoriteIds.has(id), [favoriteIds]);

  // Keep the newest values for toggleFavorite without re-creating it
  const latest = useRef({ items: state.items, favoriteIds, pendingIds, isGuest });
  useEffect(() => {
    latest.current = { items: state.items, favoriteIds, pendingIds, isGuest };
  });

  const setPending = useCallback((id, on) => {
    setPendingIds((previous) => {
      const next = new Set(previous);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback(
    async (university) => {
      const { items, favoriteIds: ids, pendingIds: pending, isGuest: guest } = latest.current;
      const id = university.id;
      if (pending.has(id)) return; // a click is already being saved

      const wasFavorite = ids.has(id);
      const card = favoriteService.toCardShape(university);
      const add = (list) => (list.some((item) => item.id === id) ? list : [card, ...list]);
      const remove = (list) => list.filter((item) => item.id !== id);

      // Guests: save on this device right away
      if (guest) {
        const next = wasFavorite ? remove(items) : add(items);
        favoriteService.saveGuestFavorites(next);
        setState((previous) => ({ ...previous, items: next }));
        return;
      }

      // Signed in: update the screen first (optimistic), then the server
      setState((previous) => ({
        ...previous,
        items: wasFavorite ? remove(previous.items) : add(previous.items),
      }));
      setPending(id, true);
      try {
        if (wasFavorite) await favoriteService.removeFavorite(id);
        else await favoriteService.addFavorite(id);
      } catch (error) {
        // Already removed on the server: the screen is already correct
        if (!(wasFavorite && error.status === 404)) {
          // Undo only this change, keep any other clicks
          setState((previous) => ({
            ...previous,
            items: wasFavorite ? add(previous.items) : remove(previous.items),
          }));
          setNotice(
            error.status === 0
              ? "You are offline. The favorite was not saved."
              : "Could not update favorites. Please try again."
          );
        }
      } finally {
        setPending(id, false);
      }
    },
    [setPending]
  );

  const value = useMemo(
    () => ({
      favorites: state.items,
      count: state.items.length,
      loading: state.loading,
      error: state.error,
      isGuest,
      isFavorite,
      isPending: (id) => pendingIds.has(id),
      toggleFavorite,
      reload,
      notice,
      clearNotice: () => setNotice(""),
    }),
    [state, isGuest, isFavorite, pendingIds, toggleFavorite, reload, notice]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
