import { useCallback, useMemo, useState } from "react";
import storageService from "../services/storageService";
import { CompareContext, MAX_COMPARE } from "./compareContext";

/*
  The universities picked for comparison, shared by the cards, the details
  page, the bottom bar and the Compare page. Saved on the device, so the
  list survives a reload (guests can use it too).
  list = [{ id, name }]
*/
export default function CompareProvider({ children }) {
  const [list, setList] = useState(() => storageService.getCompareList().slice(0, MAX_COMPARE));

  // Every change goes through here: update state and storage together
  const save = useCallback((updater) => {
    setList((previous) => {
      const next = updater(previous);
      storageService.setCompareList(next);
      return next;
    });
  }, []);

  const isCompared = useCallback((id) => list.some((item) => item.id === id), [list]);

  // Add or remove one university. Returns false when the list is already full.
  const toggleCompare = useCallback(
    (university) => {
      if (list.some((item) => item.id === university.id)) {
        save((previous) => previous.filter((item) => item.id !== university.id));
        return true;
      }
      if (list.length >= MAX_COMPARE) return false;
      save((previous) => [...previous, { id: university.id, name: university.name }]);
      return true;
    },
    [list, save]
  );

  const removeFromCompare = useCallback(
    (id) => save((previous) => previous.filter((item) => item.id !== id)),
    [save]
  );

  // Used by the Compare page when it opens from a shared link (?ids=1,5,9)
  const replaceCompare = useCallback(
    (items) => save(() => items.slice(0, MAX_COMPARE)),
    [save]
  );

  const clearCompare = useCallback(() => save(() => []), [save]);

  const value = useMemo(
    () => ({
      list,
      count: list.length,
      isFull: list.length >= MAX_COMPARE,
      isCompared,
      toggleCompare,
      removeFromCompare,
      replaceCompare,
      clearCompare,
    }),
    [list, isCompared, toggleCompare, removeFromCompare, replaceCompare, clearCompare]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}
