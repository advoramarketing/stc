"use client";
import { useActionState } from "react";
import { login } from "@/app/admin/actions";

export function Login({ klaar }: { klaar: boolean }) {
  const [fout, action, bezig] = useActionState(login, null);
  return (
    <div className="adm adm-login">
      <i className="logo" />
      <h1>Beheer</h1>
      {klaar ? (
        <form className="form" action={action}>
          <div className="field">
            <label htmlFor="a-pw">Wachtwoord</label>
            <input id="a-pw" name="wachtwoord" type="password" autoComplete="current-password" required autoFocus />
          </div>
          {fout && (
            <p className="adm-fout" role="alert">
              {fout}
            </p>
          )}
          <button className="btn" disabled={bezig}>
            {bezig ? "Even geduld" : "Inloggen"}
          </button>
        </form>
      ) : (
        <p className="adm-fout">Er is nog geen wachtwoord ingesteld. Zet ADMIN_PASSWORD (minstens 8 tekens) in de omgevingsvariabelen.</p>
      )}
    </div>
  );
}
