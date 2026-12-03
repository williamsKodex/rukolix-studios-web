import { useMemo } from "react";

export default function useBrandColors() {
  return useMemo(
    () => ({
      primary: "#b40707",
      primaryRed: "#f76c6c",
      success: "#22C55E",
      warning: "#F59E0B",
      danger: "#EF4444",
      white: "#FFFFFF",
      black: "#000000",
      text: "#1F2937",
      background: "#F9FAFB",
    }),
    [],
  );
}
