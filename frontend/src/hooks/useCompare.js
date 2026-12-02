import { useContext } from "react";
import { CompareContext } from "../context/compareContext";

// { list, count, isFull, isCompared(id), toggleCompare(university),
//   removeFromCompare(id), replaceCompare(items), clearCompare() }
export default function useCompare() {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error("useCompare must be used inside <CompareProvider>");
  }
  return context;
}
