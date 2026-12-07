import React, { createContext, useContext, useState } from "react";

export type ActiveRole = "uiux" | "video";

interface RoleContextValue {
  activeRole: ActiveRole;
  setActiveRole: (role: ActiveRole) => void;
}

const ROLE_STORAGE_KEY = "activeRole";

function getInitialRole(): ActiveRole {
  if (typeof window === "undefined") {
    return "uiux";
  }
  const params = new URLSearchParams(window.location.search);
  const roleParam = params.get("role") ?? params.get("mode");
  if (roleParam === "video" || roleParam === "uiux") {
    return roleParam;
  }
  const stored = window.localStorage.getItem(ROLE_STORAGE_KEY);
  if (stored === "video" || stored === "uiux") {
    return stored;
  }
  return "uiux";
}

const RoleContext = createContext<RoleContextValue>({
  activeRole: "uiux",
  setActiveRole: () => {},
});

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [activeRole, setActiveRoleState] = useState<ActiveRole>(getInitialRole);

  const setActiveRole = (role: ActiveRole) => {
    setActiveRoleState(role);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(ROLE_STORAGE_KEY, role);
    }
  };

  return (
    <RoleContext.Provider value={{ activeRole, setActiveRole }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  return useContext(RoleContext);
}
