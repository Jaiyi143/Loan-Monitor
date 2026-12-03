import { useState, type FormEvent } from "react";
import { Phone } from "lucide-react";
import { normalizePhoneNumber } from "../lib/phoneNumber";
import { supabase } from "../lib/supabase";

export function PhoneSignInForm({ contactPhone, signInPhone, onSaved }: {
  contactPhone: string | null;
  signInPhone: string | null;
  onSaved: () => void;
}) {
  const [phone, setPhone] = useState(signInPhone ?? contactPhone ?? "");
  const [savedPhone, setSavedPhone] = useState(signInPhone);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const number = normalizePhoneNumber(phone);
    if (!number) {
      setError("Enter a valid phone number with its country code, or a Philippine mobile number starting with 09.");
      return;
    }

    setSaving(true);
    const { data, error: saveError } = await supabase.rpc("set_my_sign_in_phone", { p_phone: number });
    if (saveError) setError(saveError.message);
    else if (data) {
      setSavedPhone(data);
      setPhone(data);
      onSaved();
    }
    setSaving(false);
  };

  return (
    <form onSubmit={save} className="ui-card space-y-4 p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <Phone className="h-4 w-4 text-slate-500" aria-hidden="true" />
        <h2 className="text-base font-semibold text-slate-950">Phone number</h2>
      </div>
      <p role="status" className="text-sm text-slate-600">
        {savedPhone
          ? "Your lender sees this number. You can also use it to sign in."
          : "Add a phone number for your lender to contact you and for signing in."}
      </p>
      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}
      <div>
        <label htmlFor="sign-in-phone" className="block text-sm font-medium text-slate-800">
          Phone number
        </label>
        <input
          id="sign-in-phone"
          type="tel"
          autoComplete="tel"
          required
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className="ui-input tabular-nums"
        />
      </div>
      <button type="submit" disabled={saving} aria-busy={saving} className="ui-btn-primary">
        {saving ? "Saving..." : "Save phone number"}
      </button>
    </form>
  );
}
