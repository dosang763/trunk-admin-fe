import React from "react";
import { useAuthentication } from "../../hooks/authentication";

export default function Protector({
  children,
}: React.BaseHTMLAttributes<HTMLDivElement>): React.ReactElement {
  const bAuthenticated = useAuthentication();
  return bAuthenticated ? <React.Fragment>{children}</React.Fragment> : <React.Fragment />;
}
